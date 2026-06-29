/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { audio } from '../utils/audio';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export default function ThreeDModel() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [angleX, setAngleX] = useState<number>(0.3);
  const [angleY, setAngleY] = useState<number>(0.5);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const lastAngle = useRef({ x: 0.3, y: 0.5 });

  // Vertices of a double nesting nested hyperhedron (tesseract-like core)
  // Inner cube + outer cube vertices
  const vertices: Point3D[] = [
    // Outer Cube
    { x: -1, y: -1, z: -1 },
    { x: 1, y: -1, z: -1 },
    { x: 1, y: 1, z: -1 },
    { x: -1, y: 1, z: -1 },
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 },
    { x: -1, y: 1, z: 1 },
    // Inner Cube (smaller scaled)
    { x: -0.4, y: -0.4, z: -0.4 },
    { x: 0.4, y: -0.4, z: -0.4 },
    { x: 0.4, y: 0.4, z: -0.4 },
    { x: -0.4, y: 0.4, z: -0.4 },
    { x: -0.4, y: -0.4, z: 0.4 },
    { x: 0.4, y: -0.4, z: 0.4 },
    { x: 0.4, y: 0.4, z: 0.4 },
    { x: -0.4, y: 0.4, z: 0.4 },
  ];

  // Connecting edges by vertex indexes
  const edges: [number, number][] = [
    // Outer cube edges
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
    // Inner cube edges
    [8, 9], [9, 10], [10, 11], [11, 8],
    [12, 13], [13, 14], [14, 15], [15, 12],
    [8, 12], [9, 13], [10, 14], [11, 15],
    // Inter-cube hyper-links
    [0, 8], [1, 9], [2, 10], [3, 11],
    [4, 12], [5, 13], [6, 14], [7, 15],
  ];

  // Slow continuous automatic rotation when not dragging
  useEffect(() => {
    if (isDragging) return;

    const interval = setInterval(() => {
      setAngleX((prev) => (prev + 0.003) % (Math.PI * 2));
      setAngleY((prev) => (prev + 0.005) % (Math.PI * 2));
    }, 16);

    return () => clearInterval(interval);
  }, [isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    lastAngle.current = { x: angleX, y: angleY };
    audio.init();
    audio.playClick();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    
    // Convert drag pixel offsets to radians
    setAngleY(lastAngle.current.y + dx * 0.015);
    setAngleX(lastAngle.current.x + dy * 0.015);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch triggers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    setIsDragging(true);
    dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    lastAngle.current = { x: angleX, y: angleY };
    audio.init();
    audio.playClick();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - dragStart.current.x;
    const dy = e.touches[0].clientY - dragStart.current.y;
    
    setAngleY(lastAngle.current.y + dx * 0.015);
    setAngleX(lastAngle.current.x + dy * 0.015);
  };

  // Math projection: 3D -> 2D
  const scale = 120; // visual size multiplier
  const distance = 3.5; // virtual focal distance

  const projectedPoints = vertices.map((vertex) => {
    // 1. Rotate Y
    let x1 = vertex.x * Math.cos(angleY) - vertex.z * Math.sin(angleY);
    let z1 = vertex.x * Math.sin(angleY) + vertex.z * Math.cos(angleY);

    // 2. Rotate X
    let y2 = vertex.y * Math.cos(angleX) - z1 * Math.sin(angleX);
    let z2 = vertex.y * Math.sin(angleX) + z1 * Math.cos(angleX);

    // 3. Perspective Projection
    const fov = 1 / (distance - z2);
    const px = x1 * fov * scale + 150; // Centered on a 300x300 viewBox
    const py = y2 * fov * scale + 150;

    return { x: px, y: py, z: z2 };
  });

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-neutral-900/40 border border-white/5 rounded-xl backdrop-blur-sm relative overflow-hidden group">
      <div className="absolute top-2 left-2 text-[8px] font-mono text-neutral-500 uppercase tracking-widest">
        Quantum Mesh Decryptor
      </div>
      
      <div className="absolute top-2 right-2 text-[8px] font-mono text-brand-violet font-bold uppercase tracking-widest animate-pulse">
        {isDragging ? "INTERACTIVE ROTATION" : "AUTO-SPIN"}
      </div>

      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        className="w-[280px] h-[280px] cursor-grab active:cursor-grabbing flex items-center justify-center relative touch-none"
      >
        <svg viewBox="0 0 300 300" className="w-full h-full select-none">
          <defs>
            <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7000FF" stopOpacity="1" />
              <stop offset="100%" stopColor="#7000FF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7000FF" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#D946EF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Render connecting edges */}
          {edges.map(([p1Idx, p2Idx], idx) => {
            const p1 = projectedPoints[p1Idx];
            const p2 = projectedPoints[p2Idx];
            // Compute average depth for a basic z-index styling representation
            const avgDepth = (p1.z + p2.z) / 2;
            const opacity = Math.min(Math.max((avgDepth + 1.5) / 3, 0.15), 0.95);
            
            return (
              <line
                key={`edge-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="url(#edgeGradient)"
                strokeWidth={avgDepth > 0 ? 1.8 : 0.9}
                strokeOpacity={opacity}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Render glowing vertex nodes */}
          {projectedPoints.map((point, idx) => {
            const radius = Math.min(Math.max((point.z + 1.5) * 3.5, 2.5), 7);
            const opacity = Math.min(Math.max((point.z + 1.5) / 3, 0.25), 1.0);
            
            return (
              <g key={`vertex-${idx}`} className="transition-all duration-150">
                {/* Outward bloom glow */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={radius * 2}
                  fill="url(#nodeGlow)"
                  opacity={opacity * 0.4}
                />
                {/* Core node */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={idx < 8 ? radius : radius * 0.75} // Inner vertices slightly smaller
                  fill={idx < 8 ? "#C084FC" : "#22D3EE"}
                  stroke="#ffffff"
                  strokeWidth="0.5"
                  opacity={opacity}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-[10px] text-neutral-400 font-mono text-center tracking-wider max-w-[240px]">
        Drag mesh to rotate vector coordinates in realtime.
      </p>
    </div>
  );
}
