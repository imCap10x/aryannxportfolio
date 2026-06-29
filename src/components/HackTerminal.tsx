/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ShieldAlert, Cpu } from 'lucide-react';
import { audio } from '../utils/audio';

interface TerminalLine {
  text: string;
  type: 'info' | 'error' | 'success' | 'command';
}

export default function HackTerminal() {
  const [input, setInput] = useState<string>('');
  const [history, setHistory] = useState<TerminalLine[]>([
    { text: 'SYSTEM INTERFACE READY. PROMPT OVERRIDE DECK v9.01', type: 'info' },
    { text: 'ESTABLISHING PORT 3000 ENCRYPTED TUNNEL...', type: 'info' },
    { text: 'TYPE ANY DIRECTIVE AND HIT ENTER TO BREACH MAINLINK.', type: 'info' },
  ]);
  const consoleBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Scroll terminal logs to bottom automatically
    consoleBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim();
    setInput('');

    // Append user command
    const newHistory: TerminalLine[] = [
      ...history,
      { text: `root@mrnoteify.online:~# ${cmd}`, type: 'command' }
    ];

    setHistory(newHistory);

    audio.init();
    audio.playError(); // play error buzzer sound

    // Delayed system reply lines
    setTimeout(() => {
      setHistory(prev => [
        ...prev,
        { text: '>> DETECTING MALWARE INTRUSION PROTOCOLS...', type: 'info' }
      ]);
    }, 200);

    setTimeout(() => {
      setHistory(prev => [
        ...prev,
        { text: '>> INTRUDER ENCRYPTION SHIELD DETECTED!', type: 'error' }
      ]);
    }, 550);

    setTimeout(() => {
      setHistory(prev => [
        ...prev,
        { text: '>> COGNITIVE BLOCK DEPLOYED. AUDIO INJECTING...', type: 'success' },
        { text: '>> SYSTEM VOICE: "LEAVE IT, LOSER!"', type: 'error' }
      ]);
      // Triggers voice readout
      audio.speak("Leave it, loser!");
    }, 900);
  };

  return (
    <div className="bg-[#050505] border border-red-500/10 p-4 rounded-xl font-mono text-[11px] leading-relaxed relative overflow-hidden shadow-xl shadow-red-950/5 flex flex-col h-[300px]">
      
      {/* Top Warning Strip */}
      <div className="flex items-center justify-between border-b border-red-500/15 pb-2 mb-3">
        <div className="flex items-center gap-1.5 text-red-500 font-bold tracking-widest text-[9px] uppercase animate-pulse">
          <ShieldAlert className="w-4 h-4 text-red-500" />
          Core Gateway Override Panel
        </div>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
          <span className="text-[8px] text-neutral-500 uppercase">Active Root Sandbox</span>
        </div>
      </div>

      {/* Terminal Lines History Container */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar text-neutral-400">
        {history.map((line, idx) => {
          let color = 'text-neutral-400';
          if (line.type === 'error') color = 'text-red-500 font-bold';
          if (line.type === 'success') color = 'text-emerald-400 font-bold';
          if (line.type === 'command') color = 'text-white';

          return (
            <div key={idx} className="flex gap-1.5 items-start">
              <span className="text-neutral-600 shrink-0 select-none">›</span>
              <p className={`${color} break-all font-mono`}>{line.text}</p>
            </div>
          );
        })}
        <div ref={consoleBottomRef} />
      </div>

      {/* Terminal Input Form */}
      <form onSubmit={handleCommandSubmit} className="mt-3 border-t border-neutral-900 pt-3 flex items-center gap-2">
        <span className="text-red-500 font-bold select-none shrink-0 font-mono">root@override:~#</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="input security key..."
          className="flex-1 bg-transparent border-0 outline-none focus:outline-none p-0 text-white font-mono placeholder-neutral-700 selection:bg-red-500/30"
          autoComplete="off"
          spellCheck="false"
        />
        <button
          type="submit"
          className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-1 text-[9px] font-bold text-red-500 rounded cursor-pointer transition-all uppercase"
        >
          EXEC
        </button>
      </form>
    </div>
  );
}
