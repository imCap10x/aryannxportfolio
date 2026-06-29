/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Edit3, Kanban, Code, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { audio } from '../utils/audio';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  category: 'inbox' | 'organizing' | 'archived';
  tags: string[];
}

export default function NoteifyWidget() {
  const [activeTab, setActiveTab] = useState<'editor' | 'kanban'>('editor');
  
  // State for editor
  const [markdownInput, setMarkdownInput] = useState<string>(
    `# Project Vision: Obsidian\n\n- [x] Integrate 3D camera metrics\n- [ ] Deploy server routing\n- [ ] Design portfolio typography\n\n### Mind Map\nExplore the intersection of **brutalist minimalism** and **kinetic 3D grids**. The aesthetic must reflect *high contrast editorial design* combined with smooth, responsive transitions.`
  );

  // State for Kanban board
  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: 'n1',
      title: 'Cinematic Concept Ideas',
      body: 'Utilize 3D cylindrical transform coordinates in CSS to create a truly physics-driven infinite carousel of photography projects.',
      category: 'inbox',
      tags: ['Aesthetic', 'UI'],
    },
    {
      id: 'n2',
      title: 'FitnessX Integration',
      body: 'Implement dynamic local state-based database with automatic math projection for tracking strength curves without loading heavy charts.',
      category: 'organizing',
      tags: ['Development'],
    },
    {
      id: 'n3',
      title: 'Portfolio Typography Selection',
      body: 'Standardize on Inter, Space Grotesk display headings, and JetBrains Mono for system metrics and telemetry values.',
      category: 'inbox',
      tags: ['Design'],
    },
  ]);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newTag, setNewTag] = useState('Design');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      audio.init();
      audio.playError();
      return;
    }

    const newNote: NoteItem = {
      id: Date.now().toString(),
      title: newTitle,
      body: newBody || 'No description provided.',
      category: 'inbox',
      tags: [newTag],
    };

    setNotes([...notes, newNote]);
    setNewTitle('');
    setNewBody('');
    audio.init();
    audio.playSuccess();
  };

  const handleMoveNote = (id: string, newCategory: 'inbox' | 'organizing' | 'archived') => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, category: newCategory } : n)));
    audio.init();
    audio.playClick();
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    audio.init();
    audio.playError();
  };

  // Convert custom simple markdown shortcuts into HTML elements safely
  const parseSimpleMarkdown = (md: string) => {
    const lines = md.split('\n');
    return lines.map((line, index) => {
      // Headers
      if (line.startsWith('# ')) {
        return <h3 key={index} className="text-sm font-bold text-neutral-100 font-sans tracking-tight mb-2 mt-3">{line.slice(2)}</h3>;
      }
      if (line.startsWith('### ')) {
        return <h4 key={index} className="text-xs font-bold text-neutral-300 font-sans tracking-tight mb-1 mt-2">{line.slice(4)}</h4>;
      }
      // Checkboxes checked
      if (line.startsWith('- [x] ')) {
        return (
          <div key={index} className="flex items-center gap-2 text-xs text-neutral-400 font-sans pl-1">
            <input type="checkbox" checked readOnly className="rounded accent-cyan-500 w-3 h-3 cursor-not-allowed" />
            <span className="line-through">{line.slice(6)}</span>
          </div>
        );
      }
      // Checkboxes unchecked
      if (line.startsWith('- [ ] ')) {
        return (
          <div key={index} className="flex items-center gap-2 text-xs text-neutral-300 font-sans pl-1">
            <input type="checkbox" checked={false} readOnly className="rounded accent-cyan-500 w-3 h-3 cursor-not-allowed" />
            <span>{line.slice(6)}</span>
          </div>
        );
      }
      // Bullets
      if (line.startsWith('- ')) {
        return (
          <li key={index} className="text-xs text-neutral-300 list-disc list-inside ml-2 font-sans">
            {line.slice(2)}
          </li>
        );
      }
      // Empty line
      if (line.trim() === '') {
        return <div key={index} className="h-2" />;
      }

      // Bold formatting helper: replace **word** with bold span
      let formattedLine: React.ReactNode = line;
      if (line.includes('**')) {
        const parts = line.split('**');
        formattedLine = parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-cyan-400 font-semibold">{part}</strong> : part);
      }
      // Italic formatting helper: replace *word* with italic span
      if (line.includes('*') && !line.includes('**')) {
        const parts = line.split('*');
        formattedLine = parts.map((part, i) => i % 2 === 1 ? <em key={i} className="text-neutral-400 italic">{part}</em> : part);
      }

      return <p key={index} className="text-xs text-neutral-400 leading-relaxed font-sans">{formattedLine}</p>;
    });
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl relative flex flex-col h-[400px]">
      {/* Glow highlight */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500/20 via-cyan-400 to-cyan-500/20" />

      {/* Widget Header */}
      <div className="p-4 bg-neutral-950/60 border-b border-neutral-800/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-500/10 rounded-md text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-mono text-sm font-semibold text-neutral-200">mrnoteify.online</h4>
            <p className="text-[10px] text-neutral-500 font-mono">WORKSPACE SANDBOX & KANBAN DESK</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-neutral-950 p-1 rounded-lg border border-neutral-800">
          <button
            onClick={() => {
              setActiveTab('editor');
              audio.init();
              audio.playClick();
            }}
            className={`px-3 py-1 rounded font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
              activeTab === 'editor'
                ? 'bg-cyan-500 text-neutral-950 shadow-md'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Edit3 className="w-3 h-3" /> WYSIWYG Scratchpad
          </button>
          <button
            onClick={() => {
              setActiveTab('kanban');
              audio.init();
              audio.playClick();
            }}
            className={`px-3 py-1 rounded font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
              activeTab === 'kanban'
                ? 'bg-cyan-500 text-neutral-950 shadow-md'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Kanban className="w-3 h-3" /> Ideas Board
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden p-5 flex flex-col">
        {activeTab === 'editor' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full overflow-hidden">
            {/* Editor Pane */}
            <div className="flex flex-col h-full overflow-hidden">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Code className="w-3 h-3 text-cyan-400" /> RAW MARKDOWN EDITOR
              </span>
              <textarea
                value={markdownInput}
                onChange={(e) => setMarkdownInput(e.target.value)}
                className="w-full flex-1 bg-neutral-950/50 border border-neutral-800 rounded-lg p-3 text-xs text-neutral-300 font-mono resize-none focus:outline-none focus:border-cyan-500 leading-relaxed overflow-y-auto"
                placeholder="Type # for Heading, - [ ] for tasks, **word** for bold..."
              />
            </div>

            {/* Compiled Preview Pane */}
            <div className="flex flex-col h-full overflow-hidden">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-cyan-400" /> LIVE COMPILED OUTPUT
              </span>
              <div className="w-full flex-1 bg-neutral-950/20 border border-neutral-800/60 rounded-lg p-4 overflow-y-auto space-y-2.5 scrollbar-thin select-text">
                {parseSimpleMarkdown(markdownInput)}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full overflow-hidden">
            {/* Quick Add Form */}
            <div className="md:col-span-4 flex flex-col justify-start space-y-3">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider block">Add Idea Note</span>
              <form onSubmit={handleAddNote} className="bg-neutral-950/40 p-3 rounded-lg border border-neutral-800/40 space-y-2.5">
                <input
                  type="text"
                  placeholder="Note Title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.2 text-xs text-neutral-200 focus:outline-none focus:border-cyan-500 font-sans"
                />
                <textarea
                  placeholder="Note body details..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  rows={2}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.2 text-xs text-neutral-300 focus:outline-none focus:border-cyan-500 font-sans resize-none"
                />
                <div className="flex gap-1.5">
                  {['Design', 'Aesthetic', 'Development', 'Concept'].map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => setNewTag(tg)}
                      className={`px-2 py-0.5 rounded text-[9px] font-mono transition-all border ${
                        newTag === tg
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-400'
                      }`}
                    >
                      {tg}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-neutral-950 font-mono font-bold text-[11px] py-1.5 rounded transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Append Card
                </button>
              </form>
            </div>

            {/* Columns list */}
            <div className="md:col-span-8 grid grid-cols-2 gap-3 h-full overflow-hidden">
              {/* Inbox Stack */}
              <div className="flex flex-col h-full overflow-hidden">
                <div className="flex items-center justify-between mb-1.5 shrink-0">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">📥 INBOX</span>
                  <span className="text-[9px] font-mono text-neutral-600">
                    {notes.filter((n) => n.category === 'inbox').length} cards
                  </span>
                </div>
                <div className="flex-1 bg-neutral-950/30 border border-neutral-800/50 rounded-lg p-2 overflow-y-auto space-y-2">
                  {notes.filter((n) => n.category === 'inbox').map((note) => (
                    <div key={note.id} className="bg-neutral-900 border border-neutral-800/80 rounded p-2.5 relative group hover:border-neutral-700 transition-all">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[9px] font-mono text-neutral-500 bg-neutral-950 px-1 py-0.5 rounded">{note.tags[0]}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveNote(note.id, 'organizing')}
                            className="text-neutral-500 hover:text-cyan-400 text-[9px] font-mono px-1 rounded hover:bg-neutral-950"
                            title="Move to Outline"
                          >
                            → Organize
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-neutral-600 hover:text-red-400 transition-colors p-0.5 opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <h6 className="text-[11px] font-bold text-neutral-200 mb-0.5 font-sans leading-tight">{note.title}</h6>
                      <p className="text-[10px] text-neutral-400 line-clamp-2 leading-snug">{note.body}</p>
                    </div>
                  ))}
                  {notes.filter((n) => n.category === 'inbox').length === 0 && (
                    <div className="h-full flex items-center justify-center text-[10px] font-mono text-neutral-700 py-10">Inbox is empty</div>
                  )}
                </div>
              </div>

              {/* Organizing Stack */}
              <div className="flex flex-col h-full overflow-hidden">
                <div className="flex items-center justify-between mb-1.5 shrink-0">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">📁 ORGANIZING</span>
                  <span className="text-[9px] font-mono text-neutral-600">
                    {notes.filter((n) => n.category === 'organizing').length} cards
                  </span>
                </div>
                <div className="flex-1 bg-neutral-950/30 border border-neutral-800/50 rounded-lg p-2 overflow-y-auto space-y-2">
                  {notes.filter((n) => n.category === 'organizing').map((note) => (
                    <div key={note.id} className="bg-neutral-900 border border-neutral-800/80 rounded p-2.5 relative group hover:border-neutral-700 transition-all">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[9px] font-mono text-neutral-500 bg-neutral-950 px-1 py-0.5 rounded">{note.tags[0]}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveNote(note.id, 'inbox')}
                            className="text-neutral-500 hover:text-cyan-400 text-[9px] font-mono px-1 rounded hover:bg-neutral-950"
                            title="Move to Inbox"
                          >
                            ← Inbox
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-neutral-600 hover:text-red-400 transition-colors p-0.5 opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <h6 className="text-[11px] font-bold text-neutral-200 mb-0.5 font-sans leading-tight">{note.title}</h6>
                      <p className="text-[10px] text-neutral-400 line-clamp-2 leading-snug">{note.body}</p>
                    </div>
                  ))}
                  {notes.filter((n) => n.category === 'organizing').length === 0 && (
                    <div className="h-full flex items-center justify-center text-[10px] font-mono text-neutral-700 py-10">No active card designs</div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
