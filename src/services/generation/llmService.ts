/**
 * llmService.ts
 *
 * Calls a real LLM API (OpenAI-compatible) to generate React+TypeScript projects.
 * API key is read from import.meta.env.VITE_AI_API_KEY or VITE_OPENAI_API_KEY.
 *
 * The LLM receives a structured prompt and returns JSON with all project files.
 * If no API key is configured, isAvailable() returns false and the caller
 * falls back to the local template generator.
 */

import type { GeneratedFile } from '../../types';
import { generateId } from '../../lib/utils';

const API_BASE = import.meta.env.VITE_AI_API_BASE ?? 'https://api.openai.com/v1';
const API_KEY = import.meta.env.VITE_AI_API_KEY ?? import.meta.env.VITE_OPENAI_API_KEY ?? '';
const MODEL = import.meta.env.VITE_AI_MODEL ?? 'gpt-4o-mini';

export function isLLMAvailable(): boolean {
  return API_KEY.length > 8;
}

export interface LLMGenerationResult {
  success: boolean;
  files: GeneratedFile[];
  title: string;
  description: string;
  error?: string;
  rawResponse?: string;
}

const SYSTEM_PROMPT = `You are an expert React developer. When given a prompt, generate a complete, runnable React + TypeScript + Vite project.

RULES:
1. Return ONLY a valid JSON object — no markdown, no backticks, no explanation.
2. The JSON must have this exact structure:
{
  "title": "App Title",
  "description": "One sentence description",
  "files": [
    { "path": "src/App.tsx", "content": "..." },
    { "path": "src/main.tsx", "content": "..." },
    { "path": "src/index.css", "content": "..." }
  ]
}
3. REQUIRED files: src/App.tsx, src/main.tsx, src/index.css
4. src/main.tsx must import App and mount it to #root using createRoot
5. Use React 18 + inline styles or Tailwind CSS (via CDN in index.css is NOT needed — use inline styles)
6. Do NOT include package.json, tsconfig, vite.config — those are handled separately
7. Generate COMPLETE, WORKING code — no TODOs, no placeholders, no "// implement later"
8. Every component must be fully implemented with real logic
9. Use useState, useEffect, useRef as needed
10. The app must be interactive and functional`;

export async function generateWithLLM(
  prompt: string,
  onLog?: (msg: string) => void
): Promise<LLMGenerationResult> {
  onLog?.(`[LLM] Sending prompt to ${MODEL}: "${prompt.slice(0, 80)}..."`);

  const userPrompt = `Build this application: ${prompt}

Requirements:
- Generate a complete, production-ready React application
- Include all necessary components with full implementation
- Use modern UI with inline styles (no external CSS libraries needed)
- All state management must work correctly
- No placeholder text, no TODOs
- Return the JSON format specified in system instructions`;

  let rawResponse = '';

  try {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 8000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => response.statusText);
      onLog?.(`[LLM] API error ${response.status}: ${errText.slice(0, 200)}`);
      return {
        success: false, files: [], title: '', description: '',
        error: `LLM API error ${response.status}: ${errText.slice(0, 100)}`,
      };
    }

    const json = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (json.error) {
      onLog?.(`[LLM] API returned error: ${json.error.message}`);
      return { success: false, files: [], title: '', description: '', error: json.error.message };
    }

    rawResponse = json.choices?.[0]?.message?.content ?? '';
    onLog?.(`[LLM] Response received (${rawResponse.length} chars)`);

    if (!rawResponse) {
      return { success: false, files: [], title: '', description: '', error: 'Empty LLM response' };
    }

    return parseLLMResponse(rawResponse, onLog);

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    onLog?.(`[LLM] Request failed: ${msg}`);
    return { success: false, files: [], title: '', description: '', error: msg, rawResponse };
  }
}

function parseLLMResponse(raw: string, onLog?: (msg: string) => void): LLMGenerationResult {
  onLog?.('[LLM] Parsing response...');

  // Strip markdown code fences if present
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');

  let parsed: {
    title?: string;
    description?: string;
    files?: Array<{ path: string; content: string }>;
  };

  try {
    parsed = JSON.parse(cleaned) as typeof parsed;
  } catch (e) {
    // Try to extract JSON from the response
    const jsonMatch = cleaned.match(/\{[\s\S]+\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]) as typeof parsed;
      } catch {
        onLog?.('[LLM] Failed to parse JSON response');
        return { success: false, files: [], title: '', description: '', error: 'Invalid JSON in LLM response', rawResponse: raw };
      }
    } else {
      onLog?.('[LLM] No JSON found in response');
      return { success: false, files: [], title: '', description: '', error: 'No JSON found in LLM response', rawResponse: raw };
    }
  }

  if (!parsed.files || !Array.isArray(parsed.files) || parsed.files.length === 0) {
    onLog?.('[LLM] Response has no files array');
    return { success: false, files: [], title: '', description: '', error: 'LLM response has no files', rawResponse: raw };
  }

  const title = parsed.title ?? 'Generated App';
  const description = parsed.description ?? 'AI-generated application';

  const files: GeneratedFile[] = parsed.files
    .filter(f => f.path && f.content && f.content.trim().length > 0)
    .map(f => ({
      id: generateId(),
      name: f.path.split('/').pop() ?? f.path,
      path: f.path,
      language: detectLanguage(f.path),
      content: f.content,
      size: f.content.length,
      type: detectFileType(f.path),
    }));

  onLog?.(`[LLM] Parsed ${files.length} files: ${files.map(f => f.path).join(', ')}`);

  if (files.length === 0) {
    return { success: false, files: [], title, description, error: 'No valid files in LLM response', rawResponse: raw };
  }

  // Ensure we have App.tsx
  const hasApp = files.some(f => f.path.includes('App.'));
  const hasMain = files.some(f => f.path.includes('main.'));
  if (!hasApp || !hasMain) {
    onLog?.(`[LLM] Warning: missing ${!hasApp ? 'App.tsx' : ''} ${!hasMain ? 'main.tsx' : ''}`);
  }

  return { success: true, files, title, description, rawResponse: raw };
}

function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    tsx: 'typescriptreact', ts: 'typescript',
    jsx: 'javascriptreact', js: 'javascript',
    css: 'css', html: 'html', json: 'json', md: 'markdown',
  };
  return map[ext ?? ''] ?? 'text';
}

function detectFileType(filePath: string): GeneratedFile['type'] {
  if (filePath.includes('component') || filePath.endsWith('.tsx') || filePath.endsWith('.jsx')) return 'component';
  if (filePath.endsWith('.css') || filePath.endsWith('.scss')) return 'stylesheet';
  if (filePath.endsWith('.json')) return 'config';
  if (filePath.endsWith('.md')) return 'documentation';
  if (filePath.includes('service') || filePath.includes('api')) return 'api';
  if (filePath.includes('util') || filePath.includes('helper')) return 'utility';
  if (filePath.includes('type') || filePath.includes('interface')) return 'utility';
  return 'other';
}
