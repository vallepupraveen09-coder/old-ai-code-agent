'use strict';
/**
 * buildServer.cjs — Production Build Server for AI Code Generator
 *
 * ROOT CAUSE FIXES:
 * 1. EPERM on rmSync: kill Vite process BEFORE deleting workspace dir.
 *    Add retry with delay for Windows file lock release.
 * 2. SSE log conflict: { type:'log', ...entry } overwrites 'log' with 'info'.
 *    Use explicit field names: { event:'log', level:'info', message:'...' }
 * 3. Workspace reuse: use timestamp suffix so each build gets a unique dir.
 *
 * Flow: POST /build/:id
 *   → kill previous workspace process
 *   → safe-delete old dir (retry on EPERM)
 *   → write files
 *   → npm install
 *   → npm run build (tsc + vite build)
 *   → if fail: repair + retry ×3
 *   → npm run dev --host
 *   → parse stdout for "Local: http://localhost:PORT"
 *   → waitForUrl (poll until reachable)
 *   → SSE { event:'ready', previewUrl:'http://localhost:PORT' }
 */

const http  = require('http');
const path  = require('path');
const fs    = require('fs');
const os    = require('os');
const { spawn } = require('child_process');

const BUILD_PORT       = 3002;
const WORKSPACES_ROOT  = path.join(os.tmpdir(), 'ai-gen-ws');
const MAX_RETRIES      = 3;
const IS_WINDOWS       = process.platform === 'win32';

fs.mkdirSync(WORKSPACES_ROOT, { recursive: true });

// projectId → { dir, previewUrl, devProcess, logs }
const workspaces = new Map();

// ── Utilities ──────────────────────────────────────────────────────────────

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function sendJSON(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...corsHeaders() });
  res.end(JSON.stringify(body));
}

// SSE: use 'event' field so it never conflicts with log level
function sseEvent(res, eventName, data) {
  res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', c => (s += c));
    req.on('end', () => { try { resolve(JSON.parse(s)); } catch(e) { reject(e); } });
    req.on('error', reject);
  });
}

function writeFiles(dir, files) {
  for (const f of files) {
    const fp = path.join(dir, f.path);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, f.content ?? '', 'utf8');
  }
}

// Windows-safe rmSync: kill process first, then retry with delay
async function safeRmDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (let i = 0; i < 5; i++) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      return; // success
    } catch (e) {
      if (e.code === 'EPERM' || e.code === 'EBUSY') {
        // On Windows, try using rd /s /q as fallback
        if (IS_WINDOWS && i === 2) {
          try {
            require('child_process').execSync(`rd /s /q "${dir}"`, { timeout: 10000 });
            return;
          } catch { /**/ }
        }
        await new Promise(r => setTimeout(r, 500 * (i + 1)));
      } else {
        break; // other error, stop retrying
      }
    }
  }
  // If all retries fail, log but continue — use a new subdir
  console.warn(`[BuildServer] Could not delete ${dir}, will use a new workspace`);
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Process runner ──────────────────────────────────────────────────────────

function run(cmd, args, cwd, timeoutMs) {
  return new Promise(resolve => {
    const t0 = Date.now();
    let stdout = '', stderr = '';
    const proc = spawn(cmd, args, {
      cwd, shell: true,
      env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1', CI: 'true' },
    });
    proc.stdout.on('data', d => { stdout += d; });
    proc.stderr.on('data', d => { stderr += d; });
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      resolve({ code: 1, stdout, stderr: stderr + '\n[TIMEOUT]', ms: Date.now() - t0 });
    }, timeoutMs);
    proc.on('close', code => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr, ms: Date.now() - t0 });
    });
    proc.on('error', e => {
      clearTimeout(timer);
      resolve({ code: 1, stdout, stderr: e.message, ms: Date.now() - t0 });
    });
  });
}

// ── Vite URL extractor ──────────────────────────────────────────────────────

function extractViteUrl(text) {
  // Match: "Local:   http://localhost:5173/"
  const patterns = [
    /Local:\s+(https?:\/\/localhost:\d+\/?)/i,
    /➜\s+Local:\s+(https?:\/\/localhost:\d+\/?)/,
    /(https?:\/\/localhost:\d+)/,
  ];
  for (const p of patterns) {
    const m = p.exec(text);
    if (m) return m[1].replace(/\/$/, '');
  }
  return null;
}

// ── URL reachability check ──────────────────────────────────────────────────

function waitForUrl(url, timeoutMs) {
  return new Promise(resolve => {
    const deadline = Date.now() + timeoutMs;
    let parsed;
    try { parsed = new URL(url); } catch { resolve(false); return; }
    const port = parseInt(parsed.port) || 80;

    const attempt = () => {
      if (Date.now() > deadline) { resolve(false); return; }
      const req = http.request(
        { hostname: '127.0.0.1', port, path: '/', method: 'GET', timeout: 2000 },
        res => { res.resume(); resolve(true); }
      );
      req.on('error', () => setTimeout(attempt, 600));
      req.on('timeout', () => { req.destroy(); setTimeout(attempt, 600); });
      req.end();
    };
    attempt();
  });
}

// ── Compiler error parser ───────────────────────────────────────────────────

function parseErrors(stderr, stdout) {
  const txt = stderr + '\n' + stdout;
  const errors = [];
  // TypeScript: file(line,col): error TSxxxx: msg
  const tsRx = /([^\s(]+)\((\d+),(\d+)\):\s*error\s+(TS\d+):\s*(.+)/g;
  let m;
  while ((m = tsRx.exec(txt)) !== null)
    errors.push({ file: m[1], line: +m[2], col: +m[3], severity: 'error', code: m[4], message: m[5].trim() });

  if (errors.length === 0) {
    for (const l of txt.split('\n')) {
      if (/^(error|Error)\b/.test(l.trim()))
        errors.push({ file: 'build', line: 0, col: 0, severity: 'error', code: 'BUILD', message: l.trim() });
    }
  }
  return errors;
}

// ── Auto-repair ─────────────────────────────────────────────────────────────

function repairFiles(files, errors, logFn) {
  const out = files.map(f => ({ ...f }));
  for (const e of errors) {
    const f = out.find(x => x.path === e.file || x.path.endsWith(e.file) || x.name === e.file);
    if (!f) continue;
    if (e.message.includes("'}' expected") || e.message.includes('unbalanced')) {
      const open  = (f.content.match(/\{/g) || []).length;
      const close = (f.content.match(/\}/g) || []).length;
      if (open > close) {
        f.content += '\n' + '}'.repeat(open - close);
        logFn('info', `Repaired ${f.path}: closed ${open - close} brace(s)`);
      }
    }
    if (e.message.includes("';' expected")) {
      const lines = f.content.split('\n');
      const idx = e.line - 1;
      if (idx >= 0 && idx < lines.length) {
        lines[idx] = lines[idx].trimEnd() + ';';
        f.content = lines.join('\n');
        logFn('info', `Repaired ${f.path}:${e.line}: added semicolon`);
      }
    }
  }
  return out;
}

// ── Kill workspace safely ───────────────────────────────────────────────────

async function killWorkspace(projectId) {
  const ws = workspaces.get(projectId);
  if (!ws) return;

  // Kill Vite dev process first — MUST happen before deleting dir on Windows
  if (ws.devProcess) {
    try {
      ws.devProcess.kill('SIGKILL');
      // On Windows, also kill by PID tree
      if (IS_WINDOWS && ws.devProcess.pid) {
        try { require('child_process').execSync(`taskkill /PID ${ws.devProcess.pid} /T /F`, { timeout: 5000 }); }
        catch { /**/ }
      }
    } catch { /**/ }
    ws.devProcess = null;
    // Give OS time to release file handles
    await delay(800);
  }

  if (ws.dir) await safeRmDir(ws.dir);
  workspaces.delete(projectId);
}

// ── Core build pipeline ─────────────────────────────────────────────────────

async function buildProject(wsDir, files, logFn) {
  // wsDir is already created and clean — don't rm here
  logFn('info', `Writing ${files.length} files to ${wsDir}`);
  writeFiles(wsDir, files);
  logFn('success', 'Files written to disk');

  // Verify key files exist
  const pkg = path.join(wsDir, 'package.json');
  const idx = path.join(wsDir, 'index.html');
  if (!fs.existsSync(pkg)) {
    return { success: false, errors: [{ file: 'package.json', line: 0, col: 0, severity: 'error', code: 'MISSING', message: 'package.json not found in generated files' }] };
  }
  if (!fs.existsSync(idx)) {
    return { success: false, errors: [{ file: 'index.html', line: 0, col: 0, severity: 'error', code: 'MISSING', message: 'index.html not found in generated files' }] };
  }
  logFn('info', 'Key files verified: package.json ✓  index.html ✓');

  // npm install
  logFn('info', 'Running npm install...');
  const install = await run('npm', ['install', '--prefer-offline', '--no-audit', '--no-fund', '--loglevel=error'], wsDir, 120000);
  if (install.code !== 0) {
    const errMsg = (install.stderr || install.stdout).slice(0, 1500);
    logFn('error', 'npm install failed:\n' + errMsg);
    return { success: false, errors: [{ file: 'package.json', line: 0, col: 0, severity: 'error', code: 'NPM_INSTALL', message: 'npm install failed: ' + errMsg.slice(0, 200) }] };
  }
  logFn('success', `npm install completed in ${install.ms}ms`);

  // npm run build (tsc -b + vite build)
  logFn('info', 'Running npm run build (tsc + vite build)...');
  const build = await run('npm', ['run', 'build'], wsDir, 120000);
  if (build.code !== 0) {
    const errors = parseErrors(build.stderr, build.stdout);
    logFn('error', 'Build failed');
    const preview = (build.stderr || build.stdout).slice(0, 2000);
    logFn('error', preview);
    errors.slice(0, 8).forEach(e => logFn('error', `${e.file}:${e.line}:${e.col} — ${e.code}: ${e.message}`));
    return { success: false, errors };
  }
  logFn('success', `Build completed in ${build.ms}ms`);
  return { success: true, errors: [] };
}

// ── Start Vite dev server ────────────────────────────────────────────────────

function startDevServer(wsDir, logFn) {
  return new Promise(resolve => {
    logFn('info', 'Starting Vite dev server (npm run dev)...');

    const proc = spawn('npm', ['run', 'dev', '--', '--host', '0.0.0.0'], {
      cwd: wsDir,
      shell: true,
      env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
    });

    let detectedUrl = null;
    let settled = false;

    const settle = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };

    const timeout = setTimeout(() => {
      logFn('error', 'Vite dev server startup timed out after 45s');
      settle({ success: false, url: null, process: proc });
    }, 45000);

    const onData = data => {
      const text = data.toString();
      text.split('\n').filter(l => l.trim()).forEach(l => logFn('info', l.trim()));

      if (!detectedUrl) {
        const url = extractViteUrl(text);
        if (url) {
          detectedUrl = url;
          logFn('info', `Vite URL detected: ${url} — waiting for server to respond...`);
          waitForUrl(url, 20000).then(reachable => {
            if (reachable) {
              logFn('success', `Dev server is responding at ${url}`);
            } else {
              logFn('warning', `Dev server URL detected but not yet responding — sending anyway`);
            }
            settle({ success: true, url, process: proc });
          });
        }
      }
    };

    proc.stdout.on('data', onData);
    proc.stderr.on('data', d => {
      const t = d.toString().trim();
      if (!t) return;
      // Vite sometimes writes URL to stderr too
      if (!detectedUrl) { const u = extractViteUrl(t); if (u) onData(d); }
      logFn('warning', t);
    });

    proc.on('error', e => {
      logFn('error', 'Dev server spawn error: ' + e.message);
      settle({ success: false, url: null, process: null });
    });

    proc.on('close', code => {
      if (!settled) {
        logFn('error', `Dev server exited with code ${code}`);
        settle({ success: false, url: null, process: null });
      }
    });
  });
}

// ── Static file server ──────────────────────────────────────────────────────

function serveStatic(res, distDir, reqPath) {
  const MIME = {
    '.html':'text/html', '.js':'application/javascript', '.mjs':'application/javascript',
    '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png',
    '.ico':'image/x-icon', '.json':'application/json',
    '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf',
  };
  let fp = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath.slice(1));
  if (!fs.existsSync(fp)) fp = path.join(distDir, 'index.html');
  if (!fs.existsSync(fp)) {
    res.writeHead(404, { 'Content-Type': 'text/html', ...corsHeaders() });
    res.end('<h1>404 — dist not found</h1>');
    return;
  }
  const ext = path.extname(fp).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'X-Frame-Options': 'ALLOWALL', ...corsHeaders() });
  res.end(fs.readFileSync(fp));
}

// ── Proxy to Vite dev server ────────────────────────────────────────────────

function proxyToVite(req, res, targetUrl) {
  let parsed;
  try { parsed = new URL(targetUrl); } catch {
    res.writeHead(502, corsHeaders()); res.end('Bad gateway'); return;
  }
  const port = parseInt(parsed.port) || 80;
  const opts = {
    hostname: '127.0.0.1', port,
    path: req.url || '/',
    method: req.method,
    headers: { ...req.headers, host: `localhost:${port}` },
  };
  const pr = http.request(opts, upstream => {
    const h = { ...upstream.headers, ...corsHeaders(), 'x-frame-options': 'ALLOWALL' };
    res.writeHead(upstream.statusCode || 200, h);
    upstream.pipe(res, { end: true });
  });
  pr.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'text/html', ...corsHeaders() });
    res.end('<p>Dev server not yet ready — please reload in a moment.</p>');
  });
  req.pipe(pr, { end: true });
}

// ── Request handler ─────────────────────────────────────────────────────────

async function handle(req, res) {
  const url = new URL(req.url, `http://localhost:${BUILD_PORT}`);
  const p = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders()); res.end(); return;
  }

  // POST /build/:id ──────────────────────────────────────────────────────────
  if (req.method === 'POST' && /^\/build\/[^/]+$/.test(p)) {
    const projectId = decodeURIComponent(p.slice(7));

    // Kill previous workspace for this project ID
    await killWorkspace(projectId);

    let body;
    try { body = await readBody(req); }
    catch(e) { sendJSON(res, 400, { error: 'Bad JSON: ' + e.message }); return; }

    const { files } = body;
    if (!Array.isArray(files) || files.length === 0) {
      sendJSON(res, 400, { error: 'files[] required' }); return;
    }

    // Use unique dir per build: projectId + timestamp to avoid Windows lock collisions
    const wsDir = path.join(WORKSPACES_ROOT, `${projectId}_${Date.now()}`);
    fs.mkdirSync(wsDir, { recursive: true });

    // SSE response
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      ...corsHeaders(),
    });

    const allLogs = [];

    // FIX: use named SSE events so type never conflicts with log level
    const emit = (eventName, data) => {
      sseEvent(res, eventName, data);
    };

    const logFn = (level, message) => {
      const entry = { level, message, timestamp: new Date().toISOString() };
      allLogs.push(entry);
      emit('log', entry);  // event:log  data:{level,message,timestamp}
    };

    emit('connected', { message: 'Build server connected', projectId });
    emit('stage', { stage: 'writing', progress: 5, message: 'Writing project files...' });

    let currentFiles = [...files];
    let buildResult  = null;

    // Retry loop
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      const pct = 10 + attempt * 15;
      const msg = attempt === 1 ? 'Building project...' : `Repairing & rebuilding (attempt ${attempt}/${MAX_RETRIES})...`;
      emit('stage', { stage: 'building', progress: pct, message: msg });

      buildResult = await buildProject(wsDir, currentFiles, logFn);
      if (buildResult.success) break;

      if (attempt < MAX_RETRIES && buildResult.errors.length > 0) {
        emit('stage', { stage: 'repairing', progress: 55, message: `Fixing ${buildResult.errors.length} error(s)...` });
        currentFiles = repairFiles(currentFiles, buildResult.errors, logFn);
        writeFiles(wsDir, currentFiles); // overwrite repaired files
      }
    }

    if (!buildResult || !buildResult.success) {
      emit('error', {
        stage: 'error', progress: 100,
        message: `Build failed after ${MAX_RETRIES} attempts`,
        errors: buildResult?.errors ?? [],
        logs: allLogs,
      });
      res.end();
      return;
    }

    // Start dev server
    emit('stage', { stage: 'starting', progress: 75, message: 'Starting Vite dev server...' });
    const dev = await startDevServer(wsDir, logFn);

    workspaces.set(projectId, {
      dir: wsDir,
      previewUrl: dev.url,
      devProcess: dev.process,
      logs: allLogs,
    });

    if (dev.success && dev.url) {
      logFn('success', `Preview URL: ${dev.url}`);
      emit('preview', { previewUrl: dev.url }); // dedicated 'preview' event
      emit('ready', {
        stage: 'ready', progress: 100,
        message: `Preview ready at ${dev.url}`,
        previewUrl: dev.url,
        logs: allLogs,
      });
    } else {
      // Fallback: serve static dist via our proxy
      const fallback = `http://localhost:${BUILD_PORT}/preview/${encodeURIComponent(projectId)}/`;
      logFn('warning', `Dev server failed to start — using static fallback: ${fallback}`);
      workspaces.get(projectId).previewUrl = fallback;
      emit('preview', { previewUrl: fallback });
      emit('ready', {
        stage: 'ready', progress: 100,
        message: 'Preview ready (static)',
        previewUrl: fallback,
        logs: allLogs,
      });
    }

    res.end();
    return;
  }

  // PATCH /workspace/:id/file ────────────────────────────────────────────────
  if (req.method === 'PATCH' && /^\/workspace\/[^/]+\/file$/.test(p)) {
    const projectId = decodeURIComponent(p.split('/')[2]);
    const ws = workspaces.get(projectId);
    if (!ws) { sendJSON(res, 404, { error: 'Workspace not found' }); return; }

    let body;
    try { body = await readBody(req); }
    catch(e) { sendJSON(res, 400, { error: e.message }); return; }

    const { path: filePath, content } = body;
    if (!filePath || content === undefined) { sendJSON(res, 400, { error: 'path and content required' }); return; }

    const full = path.join(ws.dir, filePath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');

    sendJSON(res, 200, {
      message: ws.devProcess ? 'File updated — Vite hot reload' : 'File updated',
      hotReload: !!ws.devProcess,
    });
    return;
  }

  // GET /workspace/:id/url ───────────────────────────────────────────────────
  if (req.method === 'GET' && /^\/workspace\/[^/]+\/url$/.test(p)) {
    const projectId = decodeURIComponent(p.split('/')[2]);
    const ws = workspaces.get(projectId);
    sendJSON(res, ws ? 200 : 404, ws ? { previewUrl: ws.previewUrl, active: !!ws.devProcess } : { error: 'Not found' });
    return;
  }

  // DELETE /workspace/:id ────────────────────────────────────────────────────
  if (req.method === 'DELETE' && /^\/workspace\/[^/]+$/.test(p)) {
    const projectId = decodeURIComponent(p.split('/')[2]);
    await killWorkspace(projectId);
    sendJSON(res, 200, { message: 'Workspace stopped' });
    return;
  }

  // GET /preview/:id/* — proxy to Vite or serve static dist ──────────────────
  if (req.method === 'GET' && p.startsWith('/preview/')) {
    const parts = p.split('/');
    const projectId = decodeURIComponent(parts[2] || '');
    const ws = workspaces.get(projectId);
    if (!ws) {
      res.writeHead(404, { 'Content-Type': 'text/html', ...corsHeaders() });
      res.end('<h1>Workspace not found</h1>');
      return;
    }
    if (ws.devProcess && ws.previewUrl) {
      proxyToVite(req, res, ws.previewUrl);
    } else {
      const subPath = '/' + parts.slice(3).join('/') || '/';
      serveStatic(res, path.join(ws.dir, 'dist'), subPath);
    }
    return;
  }

  // GET /health ──────────────────────────────────────────────────────────────
  if (p === '/health') {
    sendJSON(res, 200, { status: 'ok', workspaces: workspaces.size, port: BUILD_PORT });
    return;
  }

  sendJSON(res, 404, { error: 'Not found: ' + p });
}

// ── Start server ────────────────────────────────────────────────────────────

const server = http.createServer((req, res) => {
  handle(req, res).catch(err => {
    console.error('[BuildServer] Unhandled error:', err.message);
    try {
      res.writeHead(500, { 'Content-Type': 'application/json', ...corsHeaders() });
      res.end(JSON.stringify({ error: err.message }));
    } catch { /**/ }
  });
});

['SIGTERM', 'SIGINT'].forEach(sig =>
  process.on(sig, async () => {
    console.log('[BuildServer] Shutting down...');
    for (const [id] of workspaces) await killWorkspace(id);
    server.close(() => process.exit(0));
  })
);

server.listen(BUILD_PORT, '127.0.0.1', () => {
  console.log(`[BuildServer] Listening on http://127.0.0.1:${BUILD_PORT}`);
  console.log(`[BuildServer] Workspaces: ${WORKSPACES_ROOT}`);
});
