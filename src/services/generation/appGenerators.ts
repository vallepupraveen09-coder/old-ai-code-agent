/**
 * appGenerators.ts
 * Additional app generators for all intents not covered by the original codeGen.ts.
 * Each function returns GeneratedFile[] containing only App.tsx (and optional helpers).
 */

import type { GeneratedFile } from '../../types';
import { generateId } from '../../lib/utils';

function f(name: string, path: string, lang: string, content: string, type: GeneratedFile['type'] = 'component'): GeneratedFile {
  return { id: generateId(), name, path, language: lang, content: content.trim() + '\n', size: content.length, type };
}

// ── Tic-Tac-Toe ───────────────────────────────────────────────────────────────

export function genTicTacToe(): GeneratedFile[] {
  return [f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';

type Player = 'X' | 'O';
type Square = Player | null;

const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function calcWinner(squares: Square[]): Player | 'Draw' | null {
  for (const [a,b,c] of LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a] as Player;
  }
  if (squares.every(s => s !== null)) return 'Draw';
  return null;
}

export default function App() {
  const [squares, setSquares] = useState<Square[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, Draw: 0 });

  const winner = calcWinner(squares);
  const current: Player = xIsNext ? 'X' : 'O';

  const handleClick = (i: number) => {
    if (squares[i] || winner) return;
    const next = squares.slice();
    next[i] = current;
    setSquares(next);
    const result = calcWinner(next);
    if (result) {
      setScores(prev => ({ ...prev, [result]: prev[result as keyof typeof prev] + 1 }));
    }
    setXIsNext(x => !x);
  };

  const reset = () => { setSquares(Array(9).fill(null)); setXIsNext(true); };

  const status = winner === 'Draw' ? "It's a Draw!" :
    winner ? \`🎉 Player \${winner} Wins!\` :
    \`Player \${current}'s Turn\`;

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#667eea,#764ba2)',fontFamily:'system-ui,sans-serif'}}>
      <div style={{background:'white',borderRadius:24,padding:32,boxShadow:'0 20px 60px rgba(0,0,0,0.3)',width:340,textAlign:'center'}}>
        <h1 style={{fontSize:28,fontWeight:'bold',color:'#1a1a2e',marginBottom:8}}>Tic-Tac-Toe</h1>

        {/* Scoreboard */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:20}}>
          {(['X','Draw','O'] as const).map(p => (
            <div key={p} style={{background: p==='X'?'#fee2e2':p==='O'?'#dbeafe':'#f3f4f6',borderRadius:12,padding:'8px 4px'}}>
              <div style={{fontSize:18,fontWeight:'bold',color: p==='X'?'#ef4444':p==='O'?'#3b82f6':'#6b7280'}}>{p}</div>
              <div style={{fontSize:24,fontWeight:'bold',color:'#111'}}>{scores[p]}</div>
            </div>
          ))}
        </div>

        {/* Status */}
        <div style={{fontSize:16,fontWeight:'600',color:'#374151',marginBottom:20,padding:'10px 16px',background:'#f9fafb',borderRadius:12}}>
          {status}
        </div>

        {/* Board */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:20}}>
          {squares.map((sq, i) => (
            <button key={i} onClick={() => handleClick(i)}
              style={{
                aspectRatio:'1',fontSize:36,fontWeight:'bold',borderRadius:12,border:'2px solid',
                borderColor: sq==='X'?'#fecaca':sq==='O'?'#bfdbfe':'#e5e7eb',
                background: sq==='X'?'#fef2f2':sq==='O'?'#eff6ff':'#f9fafb',
                color: sq==='X'?'#ef4444':'#3b82f6',
                cursor: sq || winner ? 'default' : 'pointer',
                transition:'all 0.15s',
                transform: sq ? 'scale(0.95)' : 'scale(1)',
              }}>
              {sq}
            </button>
          ))}
        </div>

        <button onClick={reset}
          style={{width:'100%',padding:'12px',background:'linear-gradient(135deg,#667eea,#764ba2)',color:'white',border:'none',borderRadius:12,fontSize:16,fontWeight:'600',cursor:'pointer'}}>
          New Game
        </button>
      </div>
    </div>
  );
}`)];
}

// ── Notes App ─────────────────────────────────────────────────────────────────

export function genNotes(): GeneratedFile[] {
  return [f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState, useEffect } from 'react';

interface Note { id: string; title: string; content: string; color: string; updatedAt: string; }

const COLORS = ['#fef9c3','#dcfce7','#dbeafe','#fce7f3','#ede9fe','#ffedd5'];

const initialNotes: Note[] = [
  { id:'1', title:'Welcome to Notes', content:'Click any note to edit. Press New Note to create one.', color:'#fef9c3', updatedAt: new Date().toISOString() },
  { id:'2', title:'Shopping List', content:'• Milk\\n• Eggs\\n• Bread\\n• Coffee', color:'#dcfce7', updatedAt: new Date().toISOString() },
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    try { return JSON.parse(localStorage.getItem('notes') ?? 'null') ?? initialNotes; } catch { return initialNotes; }
  });
  const [active, setActive] = useState<Note | null>(notes[0] ?? null);
  const [search, setSearch] = useState('');

  useEffect(() => { localStorage.setItem('notes', JSON.stringify(notes)); }, [notes]);

  const newNote = () => {
    const n: Note = { id: Date.now().toString(), title: 'New Note', content: '', color: COLORS[notes.length % COLORS.length], updatedAt: new Date().toISOString() };
    setNotes(p => [n, ...p]); setActive(n);
  };

  const update = (field: keyof Note, value: string) => {
    if (!active) return;
    const updated = { ...active, [field]: value, updatedAt: new Date().toISOString() };
    setActive(updated);
    setNotes(p => p.map(n => n.id === updated.id ? updated : n));
  };

  const del = (id: string) => {
    setNotes(p => p.filter(n => n.id !== id));
    if (active?.id === id) setActive(notes.find(n => n.id !== id) ?? null);
  };

  const filtered = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{display:'flex',height:'100vh',fontFamily:'system-ui,sans-serif',background:'#f8fafc'}}>
      {/* Sidebar */}
      <div style={{width:260,background:'#1e1e2e',display:'flex',flexDirection:'column',borderRight:'1px solid #333'}}>
        <div style={{padding:16,borderBottom:'1px solid #333'}}>
          <h1 style={{color:'white',fontSize:18,fontWeight:'bold',margin:'0 0 12px'}}>📝 Notes</h1>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..."
            style={{width:'100%',padding:'8px 12px',borderRadius:8,border:'1px solid #444',background:'#2d2d3d',color:'white',outline:'none',boxSizing:'border-box'}} />
        </div>
        <div style={{flex:1,overflowY:'auto',padding:8}}>
          {filtered.map(n => (
            <div key={n.id} onClick={()=>setActive(n)}
              style={{padding:'10px 12px',borderRadius:10,marginBottom:6,cursor:'pointer',background: active?.id===n.id?'#3d3d5c':n.color+'22',border: active?.id===n.id?'1px solid #5a5a8f':'1px solid transparent',position:'relative'}}>
              <div style={{fontWeight:'600',color:'white',fontSize:13,marginBottom:3,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{n.title||'Untitled'}</div>
              <div style={{fontSize:11,color:'#aaa',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{n.content.split('\\n')[0]||'No content'}</div>
              <button onClick={e=>{e.stopPropagation();del(n.id);}}
                style={{position:'absolute',top:6,right:6,background:'none',border:'none',color:'#ef4444',cursor:'pointer',fontSize:14,opacity:0.7,padding:2}}>✕</button>
            </div>
          ))}
        </div>
        <div style={{padding:12,borderTop:'1px solid #333'}}>
          <button onClick={newNote}
            style={{width:'100%',padding:'10px',background:'#5a5a8f',color:'white',border:'none',borderRadius:10,cursor:'pointer',fontWeight:'600',fontSize:14}}>
            + New Note
          </button>
        </div>
      </div>
      {/* Editor */}
      {active ? (
        <div style={{flex:1,display:'flex',flexDirection:'column',background:active.color}}>
          <div style={{padding:'16px 20px',borderBottom:'1px solid rgba(0,0,0,0.08)',display:'flex',alignItems:'center',gap:8}}>
            <input value={active.title} onChange={e=>update('title',e.target.value)}
              style={{flex:1,fontSize:22,fontWeight:'bold',border:'none',background:'transparent',outline:'none',color:'#1a1a2e'}} placeholder="Note title..." />
            <div style={{fontSize:11,color:'#666'}}>{new Date(active.updatedAt).toLocaleString()}</div>
          </div>
          <textarea value={active.content} onChange={e=>update('content',e.target.value)}
            style={{flex:1,padding:20,fontSize:15,border:'none',background:'transparent',resize:'none',outline:'none',color:'#374151',lineHeight:1.7}}
            placeholder="Start writing..." />
          <div style={{padding:'8px 20px',borderTop:'1px solid rgba(0,0,0,0.08)',display:'flex',gap:8}}>
            {COLORS.map(c => (
              <button key={c} onClick={()=>update('color',c)}
                style={{width:20,height:20,borderRadius:'50%',background:c,border: active.color===c?'2px solid #374151':'1px solid #ccc',cursor:'pointer'}} />
            ))}
          </div>
        </div>
      ) : (
        <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8',flexDirection:'column',gap:12}}>
          <div style={{fontSize:48}}>📝</div>
          <div style={{fontSize:18}}>Select a note or create a new one</div>
          <button onClick={newNote} style={{padding:'10px 24px',background:'#5a5a8f',color:'white',border:'none',borderRadius:10,cursor:'pointer',fontWeight:'600'}}>New Note</button>
        </div>
      )}
    </div>
  );
}`)];
}

// ── Pomodoro / Timer ──────────────────────────────────────────────────────────

export function genTimer(): GeneratedFile[] {
  return [f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState, useEffect, useRef } from 'react';

type Mode = 'work' | 'short' | 'long';
const DURATIONS: Record<Mode, number> = { work: 25 * 60, short: 5 * 60, long: 15 * 60 };
const LABELS: Record<Mode, string> = { work: 'Focus Time', short: 'Short Break', long: 'Long Break' };

export default function App() {
  const [mode, setMode] = useState<Mode>('work');
  const [remaining, setRemaining] = useState(DURATIONS.work);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = (m: Mode) => { setMode(m); setRemaining(DURATIONS[m]); setRunning(false); };

  useEffect(() => {
    if (running) {
      interval.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            setRunning(false);
            if (mode === 'work') setSessions(s => s + 1);
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    } else {
      if (interval.current) clearInterval(interval.current);
    }
    return () => { if (interval.current) clearInterval(interval.current); };
  }, [running, mode]);

  const m = String(Math.floor(remaining / 60)).padStart(2,'0');
  const s = String(remaining % 60).padStart(2,'0');
  const progress = 1 - remaining / DURATIONS[mode];
  const circumference = 2 * Math.PI * 110;

  const BG: Record<Mode, string> = { work:'#ef4444', short:'#22c55e', long:'#3b82f6' };

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background: mode==='work'?'#1a1a2e':mode==='short'?'#0a2a0a':'#0a1a2e',fontFamily:'system-ui,sans-serif',transition:'background 0.5s'}}>
      <div style={{textAlign:'center',color:'white'}}>
        <h1 style={{fontSize:32,fontWeight:'bold',marginBottom:8}}>🍅 Pomodoro Timer</h1>
        <p style={{color:'rgba(255,255,255,0.6)',marginBottom:24}}>Sessions completed: {sessions}</p>

        {/* Mode selector */}
        <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:32}}>
          {(['work','short','long'] as Mode[]).map(m => (
            <button key={m} onClick={() => reset(m)}
              style={{padding:'8px 20px',borderRadius:999,border:'none',cursor:'pointer',fontWeight:'600',fontSize:14,
                background: mode===m ? BG[m] : 'rgba(255,255,255,0.1)',
                color: 'white', transition:'all 0.2s'}}>
              {m==='work'?'Focus':m==='short'?'Short Break':'Long Break'}
            </button>
          ))}
        </div>

        {/* Circle timer */}
        <div style={{position:'relative',width:280,height:280,margin:'0 auto 32px'}}>
          <svg width="280" height="280" style={{transform:'rotate(-90deg)'}}>
            <circle cx="140" cy="140" r="110" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
            <circle cx="140" cy="140" r="110" fill="none" stroke={BG[mode]} strokeWidth="8"
              strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
              strokeLinecap="round" style={{transition:'stroke-dashoffset 1s linear'}} />
          </svg>
          <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',textAlign:'center'}}>
            <div style={{fontSize:56,fontWeight:'bold',letterSpacing:2}}>{m}:{s}</div>
            <div style={{fontSize:14,color:'rgba(255,255,255,0.7)',marginTop:4}}>{LABELS[mode]}</div>
          </div>
        </div>

        {/* Controls */}
        <div style={{display:'flex',gap:16,justifyContent:'center'}}>
          <button onClick={() => setRunning(r => !r)}
            style={{padding:'16px 48px',fontSize:18,fontWeight:'bold',borderRadius:16,border:'none',cursor:'pointer',
              background: running ? 'rgba(255,255,255,0.2)' : BG[mode], color:'white', minWidth:160}}>
            {running ? '⏸ Pause' : '▶ Start'}
          </button>
          <button onClick={() => reset(mode)}
            style={{padding:'16px 24px',fontSize:18,borderRadius:16,border:'1px solid rgba(255,255,255,0.2)',background:'transparent',color:'white',cursor:'pointer'}}>
            ↺ Reset
          </button>
        </div>
      </div>
    </div>
  );
}`)];
}
