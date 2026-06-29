/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Dumbbell, Calendar, Flame, Trash2, TrendingUp, CheckCircle } from 'lucide-react';
import { audio } from '../utils/audio';

interface SetLog {
  id: string;
  exercise: string;
  weight: number;
  reps: number;
  timestamp: string;
}

const PRESET_EXERCISES = ['Barbell Bench Press', 'Barbell Deadlift', 'Barbell Back Squat', 'Overhead Press', 'Weighted Pull-ups'];

export default function FitnessWidget() {
  const [logs, setLogs] = useState<SetLog[]>([
    { id: '1', exercise: 'Barbell Bench Press', weight: 100, reps: 8, timestamp: '10 mins ago' },
    { id: '2', exercise: 'Barbell Deadlift', weight: 140, reps: 5, timestamp: '5 mins ago' },
  ]);
  const [selectedExercise, setSelectedExercise] = useState(PRESET_EXERCISES[0]);
  const [weight, setWeight] = useState<number>(80);
  const [reps, setReps] = useState<number>(10);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (weight <= 0 || reps <= 0) {
      audio.init();
      audio.playError();
      return;
    }

    const newLog: SetLog = {
      id: Date.now().toString(),
      exercise: selectedExercise,
      weight,
      reps,
      timestamp: 'Just now',
    };

    setLogs([newLog, ...logs]);
    audio.init();
    audio.playSuccess();
    
    // Highlight trigger
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
  };

  const handleDeleteLog = (id: string) => {
    setLogs(logs.filter((log) => log.id !== id));
    audio.init();
    audio.playError();
  };

  // Calculate some simple metrics based on logs
  const totalVolume = logs.reduce((sum, log) => sum + log.weight * log.reps, 0);
  const topSet = logs.reduce((max, log) => (log.weight > max ? log.weight : max), 0);

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl relative">
      {/* Glow highlight */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-emerald-500/20" />

      {/* Widget Header */}
      <div className="p-4 bg-neutral-950/60 border-b border-neutral-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 rounded-md text-emerald-400">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-mono text-sm font-semibold text-neutral-200">fitnessx.online</h4>
            <p className="text-[10px] text-neutral-500 font-mono">LIVE PERFORMANCE TRACKER PLAYGROUND</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono font-medium text-emerald-400 uppercase">ACTIVE LAB</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="md:col-span-5 space-y-4">
          <h5 className="font-sans text-xs uppercase tracking-wider text-neutral-400 font-medium flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-emerald-400" /> Log Training Performance
          </h5>

          <form onSubmit={handleAddLog} className="space-y-4 bg-neutral-950/40 p-4 rounded-lg border border-neutral-800/40">
            <div>
              <label className="block text-[11px] font-mono text-neutral-400 mb-1">EXERCISE</label>
              <select
                value={selectedExercise}
                onChange={(e) => setSelectedExercise(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 font-mono transition-colors"
              >
                {PRESET_EXERCISES.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">WEIGHT (KG)</label>
                <div className="flex">
                  <input
                    type="number"
                    value={weight || ''}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">REPS</label>
                <input
                  type="number"
                  value={reps || ''}
                  onChange={(e) => setReps(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-neutral-950 font-mono font-bold text-xs py-2 px-4 rounded transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Log Active Set
            </button>
          </form>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-neutral-950/40 p-3 rounded-lg border border-neutral-800/40">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Total Volume</span>
              <span className="text-lg font-bold font-mono text-emerald-400">{totalVolume} <span className="text-[10px] text-neutral-400 font-normal">kg</span></span>
            </div>
            <div className="bg-neutral-950/40 p-3 rounded-lg border border-neutral-800/40">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Max Load</span>
              <span className="text-lg font-bold font-mono text-emerald-400">{topSet} <span className="text-[10px] text-neutral-400 font-normal">kg</span></span>
            </div>
          </div>
        </div>

        {/* Logs List & Live Graph */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="font-sans text-xs uppercase tracking-wider text-neutral-400 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Active Session Registry
              </h5>
              <span className="text-[10px] font-mono text-neutral-500">{logs.length} logged sets</span>
            </div>

            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-600 font-mono border border-dashed border-neutral-800 rounded-lg">
                  No logged sets in this training loop.
                </div>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-2.5 bg-neutral-950/40 hover:bg-neutral-950/80 rounded border border-neutral-800/60 hover:border-neutral-700/60 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <div>
                        <p className="text-xs font-semibold text-neutral-200">{log.exercise}</p>
                        <p className="text-[9px] text-neutral-500 font-mono">{log.timestamp}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono text-xs">
                        <span className="text-neutral-200 font-bold">{log.weight}kg</span>
                        <span className="text-neutral-500 mx-1">×</span>
                        <span className="text-emerald-400 font-bold">{log.reps} reps</span>
                      </div>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-neutral-600 hover:text-red-400 transition-colors p-1 rounded hover:bg-neutral-900 opacity-0 group-hover:opacity-100"
                        title="Delete log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SVG Micro Telemetry Graph */}
          <div className="bg-neutral-950/60 border border-neutral-800/80 rounded-lg p-3 relative">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" /> STRENGTH VELOCITY PROGRESSION
              </span>
              <span className="text-[9px] font-mono text-neutral-500">ESTIMATED 1RM TREND</span>
            </div>

            <div className="h-16 w-full flex items-end justify-center relative">
              {logs.length < 2 ? (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-neutral-600 font-mono">
                  Log at least 2 sets to project strength progression.
                </div>
              ) : (
                <>
                  {/* Draw a gorgeous SVG Line Graph representing estimated 1RM over entries */}
                  <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {(() => {
                      // Est 1RM = weight * (1 + reps/30)
                      const points = [...logs].reverse().map((log) => log.weight * (1 + log.reps / 30));
                      const minVal = Math.min(...points) * 0.95;
                      const maxVal = Math.max(...points) * 1.05;
                      const range = maxVal - minVal || 10;

                      // Map points to SVG coordinates
                      const coords = points.map((val, idx) => {
                        const x = (idx / (points.length - 1)) * 96 + 2;
                        const y = 38 - ((val - minVal) / range) * 34;
                        return { x, y, val };
                      });

                      // Construct SVG path
                      const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
                      const areaPath = `${linePath} L ${coords[coords.length - 1].x} 40 L ${coords[0].x} 40 Z`;

                      return (
                        <>
                          {/* Grid Lines */}
                          <line x1="0" y1="10" x2="100" y2="10" stroke="#262626" strokeWidth="0.5" strokeDasharray="2 2" />
                          <line x1="0" y1="25" x2="100" y2="25" stroke="#262626" strokeWidth="0.5" strokeDasharray="2 2" />

                          {/* Gradient Shading */}
                          <path d={areaPath} fill="url(#chartGlow)" />

                          {/* Glow Line */}
                          <path d={linePath} fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

                          {/* Coordinate Points */}
                          {coords.map((c, i) => (
                            <g key={i} className="group/dot">
                              <circle cx={c.x} cy={c.y} r="2" fill="#10b981" stroke="#0a0a0a" strokeWidth="0.75" />
                              <circle cx={c.x} cy={c.y} r="4" fill="#10b981" className="opacity-0 group-hover/dot:opacity-20 transition-opacity animate-ping" />
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Success notification banner */}
      {showConfetti && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-emerald-500 text-neutral-950 px-3 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 shadow-lg shadow-emerald-500/20 animate-bounce">
          <CheckCircle className="w-3 h-3" /> SET REGISTERED SUCCESSFULLY
        </div>
      )}
    </div>
  );
}
