/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { audio } from '../utils/audio';
import { QrCode, CupSoda, Volume2, Sparkles, Check, Flame } from 'lucide-react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
}

export default function MonsterCan() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [showQR, setShowQR] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  // Trigger custom fizzy hiss sound when opening the can
  const playCanCrackSound = () => {
    if (!audio) return;
    audio.init();
    
    // Play error sound as a punchy transient and synthesized noise for the "psshhh"
    audio.playBoot();
    
    // Create custom noise blast using Web Audio API for a realistic can pop hiss
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 0.8; // 0.8 second hiss
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 3500;
      filter.Q.value = 2.0;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start();
    } catch (err) {
      console.warn("Advanced synth pop blocked by browser context.");
    }
  };

  const handleOpenCan = () => {
    if (isOpen) {
      // Re-trigger spray animation on click
      createSprayParticles();
      playCanCrackSound();
      return;
    }

    setIsOpen(true);
    playCanCrackSound();
    createSprayParticles();
    
    // Speak a fun voice notification
    if (audio) {
      audio.speak("Monster Energy Overdrive activated. Fueling developer matrix.");
    }
  };

  const createSprayParticles = () => {
    const newParticles: Particle[] = [];
    const colors = ['#10B981', '#34D399', '#ffffff', '#A7F3D0', '#6EE7B7'];
    
    // Spray hundreds of bubbles upwards!
    for (let i = 0; i < 180; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.6; // focused upwards
      const speed = 3 + Math.random() * 8;
      newParticles.push({
        x: 150, // Center of 300px canvas
        y: 80,  // Near top of can
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 1.0
      });
    }

    // Fizz lingering particles
    for (let i = 0; i < 60; i++) {
      newParticles.push({
        x: 130 + Math.random() * 40,
        y: 65 + Math.random() * 15,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -0.5 - Math.random() * 1.5,
        radius: 1 + Math.random() * 2.5,
        color: '#10B981',
        alpha: 0.8,
        life: 0.6
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // Speaks the hilarious sarcastic prompt when "Buy me a Monster" QR is clicked
  const handleBuyMonsterQR = () => {
    audio.init();
    audio.playSuccess();
    setShowQR(true);

    const speakHindiSarcastic = () => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      
      // Full prompt: "Udhari ke wifi use krne wale log ab hume monster dilayenge?"
      const text = "उधारी के वाईफाई यूज़ करने वाले लोग अब हमें मॉन्स्टर दिलाएंगे?";
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      
      const hiVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.includes('IN'));
      if (hiVoice) {
        utterance.voice = hiVoice;
        utterance.lang = 'hi-IN';
        utterance.rate = 0.9; // Sarcastic tempo
        utterance.pitch = 1.05;
      } else {
        // Phonetic backup for non-Hindi systems
        utterance.lang = 'en-US';
        utterance.text = "Ood-haa-ree ke wifi use karne waale log ub hume monster deela-yenge?";
        utterance.rate = 0.88;
        utterance.pitch = 1.12;
      }
      window.speechSynthesis.speak(utterance);
    };

    speakHindiSarcastic();
  };

  // Continuous loop to render 3D rotating look can + spray physics on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Slow rotation when idle
    let localRotation = rotation;
    const interval = setInterval(() => {
      if (!isHovered) {
        localRotation += 0.015;
        setRotation(localRotation);
      }
    }, 24);

    const draw = () => {
      ctx.clearRect(0, 0, 300, 350);

      const canWidth = 84;
      const canHeight = 175;
      const x = 150 - canWidth / 2;
      const y = 100;

      // 1. Draw Shadow under the can
      ctx.beginPath();
      ctx.ellipse(150, y + canHeight + 10, 42, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fill();

      // 2. Can metallic top bevel (Silver Rim)
      ctx.beginPath();
      ctx.ellipse(150, y, canWidth / 2, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b0b0b0';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Core tab opening hole
      if (isOpen) {
        ctx.beginPath();
        ctx.ellipse(150, y + 2, 12, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#10B981'; // Green core rush glowing out of open hole
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(150, y + 2, 8, 4, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#050505';
        ctx.fill();
      } else {
        // Unopened pop-tab
        ctx.beginPath();
        ctx.rect(146, y - 4, 8, 12);
        ctx.fillStyle = '#7a7a7a';
        ctx.fill();
        ctx.strokeStyle = '#3a3a3a';
        ctx.strokeRect(146, y - 4, 8, 12);
      }

      // 3. Can Main Body Cylinder (White + Green design)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + canHeight);
      ctx.quadraticCurveTo(150, y + canHeight + 16, x + canWidth, y + canHeight);
      ctx.lineTo(x + canWidth, y);
      ctx.quadraticCurveTo(150, y + 16, x, y);
      ctx.closePath();
      ctx.clip(); // Clip to main cylinder body for smooth graphics edge rendering

      // Fill Background: Crisp White lacquer
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 10, y - 10, canWidth + 20, canHeight + 30);

      // Matte steel gray grid textures on white background
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      for (let offset = -50; offset < canHeight + 50; offset += 16) {
        ctx.beginPath();
        ctx.moveTo(x - 10, y + offset);
        ctx.lineTo(x + canWidth + 10, y + offset - 25);
        ctx.stroke();
      }

      // Draw iconic "M" Claw claws based on the rotation parameter for 3D sweep illusion!
      const driftX = Math.sin(localRotation) * 16;
      const scaleDrift = Math.cos(localRotation);

      if (scaleDrift > -0.2) { // Render on the front side of the can
        ctx.save();
        ctx.translate(150 + driftX, y + 60);
        ctx.scale(scaleDrift, 1);

        // Toxic Green Glowing Claw slashes "MONSTERX"
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#10B981';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Claw 1
        ctx.beginPath();
        ctx.moveTo(-16, -20);
        ctx.lineTo(-20, 10);
        ctx.lineTo(-14, 30);
        ctx.stroke();

        // Claw 2 (longer middle)
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(-2, 14);
        ctx.lineTo(4, 34);
        ctx.stroke();

        // Claw 3
        ctx.beginPath();
        ctx.moveTo(16, -22);
        ctx.lineTo(12, 8);
        ctx.lineTo(18, 28);
        ctx.stroke();

        // White glowing highlights inside claws
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-16, -20); ctx.lineTo(-20, 10); ctx.lineTo(-14, 30);
        ctx.moveTo(0, -28); ctx.lineTo(-2, 14); ctx.lineTo(4, 34);
        ctx.moveTo(16, -22); ctx.lineTo(12, 8); ctx.lineTo(18, 28);
        ctx.stroke();

        // Branding text
        ctx.fillStyle = '#0c0a09';
        ctx.font = 'bold 10px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MONSTER X', 0, 52);

        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 6px "JetBrains Mono", monospace';
        ctx.fillText('ZERO SUGAR // ULTRA FUEL', 0, 60);

        ctx.restore();
      }

      // Draw metallic side shadows/glint to give realistic 3D volume
      const gradientGlint = ctx.createLinearGradient(x, y, x + canWidth, y);
      gradientGlint.addColorStop(0, 'rgba(0,0,0,0.4)');
      gradientGlint.addColorStop(0.12, 'rgba(0,0,0,0.15)');
      gradientGlint.addColorStop(0.3, 'rgba(255,255,255,0.45)');
      gradientGlint.addColorStop(0.5, 'rgba(255,255,255,0)');
      gradientGlint.addColorStop(0.82, 'rgba(0,0,0,0.15)');
      gradientGlint.addColorStop(1, 'rgba(0,0,0,0.45)');
      
      ctx.fillStyle = gradientGlint;
      ctx.fillRect(x, y, canWidth, canHeight);

      ctx.restore(); // end of main body clipping

      // 4. Can bottom rim
      ctx.beginPath();
      ctx.ellipse(150, y + canHeight, canWidth / 2, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9e9e9e';
      ctx.fill();
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 5. Physics: Render Spray particles & fountain liquid
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        // Render particle
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Update physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // gravity pulls particles downwards
        p.vx *= 0.98; // atmospheric drag
        
        // Decay
        p.life -= 0.016;
        p.alpha = Math.max(p.life, 0);

        // Remove dead particles
        if (p.life <= 0 || p.y > y + canHeight + 10) {
          particles.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1.0; // Reset canvas alpha state

      // Recursive frame update
      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animationRef.current);
    };
  }, [rotation, isHovered, isOpen]);

  return (
    <div className="flex flex-col xl:flex-row gap-6 bg-[#0c0a0f] border border-white/5 p-5 rounded-2xl relative overflow-hidden shadow-xl shadow-neutral-950">
      
      {/* Decorative Matrix Lines */}
      <div className="absolute top-0 right-0 p-1 bg-emerald-500/10 text-[7px] font-mono text-emerald-400 rounded-bl border-l border-b border-white/5">
        CHEM.X v3.0 // ACTIVE RUSH
      </div>

      {/* Visual Canvas Model */}
      <div className="flex-1 flex flex-col items-center justify-center relative bg-black/40 border border-neutral-900 rounded-xl p-4 min-h-[300px]">
        <h4 className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest absolute top-3 left-4">
          Tactile 3D can simulator
        </h4>

        <div
          onClick={handleOpenCan}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative cursor-pointer group"
          title="Click to pop open and release energy rush!"
        >
          {/* Pulsing Backlit Glow */}
          <div className={`absolute inset-0 m-auto w-40 h-52 bg-emerald-500/10 blur-3xl rounded-full transition-all duration-700 ${
            isOpen ? 'bg-emerald-400/20 scale-125' : 'group-hover:bg-emerald-500/15'
          }`} />

          <canvas
            ref={canvasRef}
            width={300}
            height={340}
            className="w-[240px] h-[272px] relative z-10 transition-transform duration-300 group-hover:scale-105"
          />

          {!isOpen && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity rounded-xl pointer-events-none z-20">
              <span className="font-mono text-[9px] font-bold text-emerald-400 border border-emerald-400/30 px-3 py-1.5 rounded-md bg-neutral-950/90 tracking-widest uppercase animate-bounce">
                TAP TO POP OPEN
              </span>
            </div>
          )}
        </div>

        {isOpen && (
          <button
            onClick={handleOpenCan}
            className="mt-2 text-emerald-400 font-mono text-[9px] border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 rounded-md px-3 py-1 transition-all flex items-center gap-1 cursor-pointer z-10"
          >
            <Flame className="w-3 h-3 text-emerald-400 animate-pulse" />
            TRIGGER NITRO RUSH
          </button>
        )}
      </div>

      {/* Support Buy Desk */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="space-y-3.5">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <CupSoda className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="font-display font-bold text-sm text-neutral-100 uppercase tracking-wide">
              Aryann's Fuel Synthesizer
            </h3>
          </div>

          <p className="text-[10px] text-neutral-400 leading-relaxed font-sans">
            Every master portfolio requires a continuous stream of chemical carbonated compounds. Buy Aryann a white Monster to keep the system rooted at maximum performance.
          </p>

          <div className="bg-neutral-950/70 border border-neutral-900 rounded-lg p-3 relative">
            <p className="text-[11px] font-mono text-neutral-300 italic mb-1 flex items-start gap-1">
              <span className="text-emerald-500 font-bold">"</span>
              Sone jata hu to subha hojati hai...
              <span className="text-emerald-500 font-bold">"</span>
            </p>
            <p className="text-[8px] font-mono text-neutral-600 text-right uppercase">
              — Night shift coding reality
            </p>
          </div>

          <div className="border border-white/5 bg-[#050505] p-3 rounded-xl flex items-center justify-between gap-3 relative overflow-hidden group">
            <div className="flex-1">
              <span className="text-[8px] font-mono text-emerald-500 block uppercase font-bold mb-0.5 animate-pulse">
                Support Protocol
              </span>
              <p className="text-[11px] font-bold text-neutral-200">
                Buy me a Monster, click to get QR
              </p>
              <p className="text-[8px] text-neutral-500 font-mono mt-0.5">
                Scan via UPI to broadcast energy packets.
              </p>
            </div>

            <button
              onClick={handleBuyMonsterQR}
              className="bg-emerald-500 hover:bg-emerald-400 text-neutral-950 p-2.5 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-950/20 cursor-pointer transition-all active:scale-95"
              title="Show QR Code and voice announcement"
            >
              <QrCode className="w-5 h-5 text-neutral-950" />
            </button>
          </div>
        </div>

        {/* Dynamic Interactive QR Display Area */}
        {showQR && (
          <div className="mt-4 border border-emerald-500/10 bg-emerald-500/5 p-3 rounded-xl flex flex-col sm:flex-row items-center gap-3 animate-fadeIn">
            {/* Visual Futuristic QR Vector Grid */}
            <div className="relative w-24 h-24 bg-white p-1 rounded-md shrink-0 shadow-lg shadow-black/80 flex items-center justify-center overflow-hidden">
              {/* QR Pattern Representation */}
              <div className="w-full h-full bg-neutral-950 border-4 border-white flex flex-wrap p-1 gap-0.5 relative">
                {/* Simulated QR block anchors */}
                <div className="absolute top-1 left-1 w-5 h-5 border-2 border-emerald-500 bg-neutral-950" />
                <div className="absolute top-1 right-1 w-5 h-5 border-2 border-emerald-500 bg-neutral-950" />
                <div className="absolute bottom-1 left-1 w-5 h-5 border-2 border-emerald-500 bg-neutral-950" />
                <div className="absolute inset-0 m-auto w-4 h-4 bg-emerald-500 animate-pulse rounded-sm" />
                
                {/* Random background matrix pixels */}
                <div className="w-full h-full opacity-60 flex flex-wrap gap-0.5 justify-center items-center font-mono text-[5px] text-white">
                  101100101110010101011
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-1 text-center sm:text-left w-full">
              <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
                UPI MAINNET ROUTE
              </span>
              <p className="text-[10px] font-mono text-neutral-200 font-bold truncate select-all">
                mishra243@superyes
              </p>
              <p className="text-[9px] text-neutral-400 font-sans leading-tight">
                Transfer completed via quantum interface. Tap UPI ID below to copy.
              </p>
              
              <div className="flex items-center gap-1.5 pt-1.5 justify-center sm:justify-start">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText('mishra243@superyes');
                    setCopiedAddress(true);
                    setTimeout(() => setCopiedAddress(false), 2500);
                  }}
                  className="text-[8px] font-mono bg-neutral-950 hover:bg-neutral-900 border border-white/5 text-neutral-300 py-1 px-2 rounded flex items-center gap-1 cursor-pointer transition-all"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                      COPIED ID
                    </>
                  ) : (
                    "COPY ID"
                  )}
                </button>

                <button
                  onClick={handleBuyMonsterQR}
                  className="text-[8px] font-mono bg-neutral-950 hover:bg-neutral-900 border border-white/5 text-neutral-300 py-1 px-2 rounded flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Volume2 className="w-2.5 h-2.5 text-emerald-400" />
                  REPLAY AUDIO
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
