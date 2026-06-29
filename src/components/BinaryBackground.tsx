/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

export default function BinaryBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Grid columns
    const fontSize = 14;
    const columns = Math.floor(width / fontSize);

    // Keep track of drop states (Y positions)
    const yPositions = Array(columns).fill(0).map(() => Math.random() * -100);

    // Keep track of random binary speeds
    const speeds = Array(columns).fill(0).map(() => 0.5 + Math.random() * 0.8);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      // Semi-transparent black block to create a gorgeous trailing fade effect
      ctx.fillStyle = 'rgba(5, 5, 5, 0.08)';
      ctx.fillRect(0, 0, width, height);

      // Low-opacity glowing white for high-tech cyberpunk text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < yPositions.length; i++) {
        // Randomly pick '0' or '1'
        const binaryDigit = Math.random() > 0.5 ? '1' : '0';
        const x = i * fontSize;
        const y = yPositions[i] * fontSize;

        // Draw character
        ctx.fillText(binaryDigit, x, y);

        // Advance drop
        yPositions[i] += speeds[i];

        // Reset if it goes off bottom with a random restart delay
        if (y * fontSize > height && Math.random() > 0.98) {
          yPositions[i] = Math.random() * -10;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
