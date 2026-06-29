/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Instagram, 
  ExternalLink, 
  Camera, 
  Clock, 
  MapPin, 
  Layers, 
  Send, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  X, 
  Heart, 
  ShieldAlert, 
  Cpu, 
  Compass, 
  Terminal,
  Check,
  CheckCircle,
  Sparkles,
  ChevronDown,
  Volume2,
  VolumeX,
  Music,
  Radio
} from 'lucide-react';
import { PHOTOGRAPHY_PROJECTS, FEATURED_SITES } from './data';
import { PhotoProject, ClientInquiry } from './types';
import FitnessWidget from './components/FitnessWidget';
import NoteifyWidget from './components/NoteifyWidget';
import BinaryBackground from './components/BinaryBackground';
import ThreeDModel from './components/ThreeDModel';
import HackTerminal from './components/HackTerminal';
import MonsterCan from './components/MonsterCan';
import { audio } from './utils/audio';

export default function App() {
  // Navigation & Time
  const [currentTime, setCurrentTime] = useState<string>('');

  // Audio Engine States
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(0.5);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);

  // Color Themes: Violet, Emerald, Amber, Cyan, Crimson
  const [activeTheme, setActiveTheme] = useState<string>('violet');

  // Trigger changing theme color CSS variable on load and change
  useEffect(() => {
    const themeColors: Record<string, string> = {
      violet: '#7000FF',
      emerald: '#10B981',
      amber: '#F59E0B',
      cyan: '#06B6D4',
      crimson: '#EF4444'
    };
    const hex = themeColors[activeTheme] || '#7000FF';
    document.documentElement.style.setProperty('--color-primary', hex);
  }, [activeTheme]);
  
  // Helper to trigger voice readouts if enabled
  const systemSpeak = (message: string) => {
    if (voiceEnabled) {
      audio.speak(message);
    }
  };

  const handleToggleMusic = () => {
    audio.init();
    const playing = audio.toggleMusic();
    setIsMusicPlaying(playing);
    if (playing) {
      audio.playBoot();
      systemSpeak("Atmospheric audio synthesizer online.");
    } else {
      audio.playClick();
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setMusicVolume(vol);
    audio.setMusicVolume(vol);
  };

  const handleToggleVoice = () => {
    audio.init();
    audio.playClick();
    const nextVoice = !voiceEnabled;
    setVoiceEnabled(nextVoice);
    if (nextVoice) {
      audio.speak("Terminal speech output active.");
    }
  };
  
  // 3D Carousel States
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStartX, setDragStartX] = useState<number>(0);
  const [prevRotation, setPrevRotation] = useState<number>(0);
  
  // Selected Photo Lightbox
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoProject | null>(null);
  const [copiedStats, setCopiedStats] = useState(false);

  // Reset copied stats when modal closes or changes
  useEffect(() => {
    setCopiedStats(false);
  }, [selectedPhoto]);

  // Active Project Website Tab
  const [activeSiteTab, setActiveSiteTab] = useState<'fitnessx' | 'noteify'>('fitnessx');

  // Contact Form & Inquiries Console
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formProjectType, setFormProjectType] = useState('Full Stack Website');
  const [formBudget, setFormBudget] = useState('$1,000 - $3,000');
  const [formMessage, setFormMessage] = useState('');
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [showAdminConsole, setShowAdminConsole] = useState(false);

  // Load and tick local time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'short',
      };
      setCurrentTime(now.toLocaleTimeString('en-US', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load client inquiries from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('aryann_portfolio_inquiries');
    if (saved) {
      try {
        setInquiries(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing inquiries', e);
      }
    }
  }, []);

  // Carousel mathematics
  const totalCards = PHOTOGRAPHY_PROJECTS.length;
  const angleStep = 360 / totalCards;
  const radius = 240; // Cylindrical radius for 3D layout (pixels)

  const handleNextCard = () => {
    const nextIdx = (activeIndex + 1) % totalCards;
    setActiveIndex(nextIdx);
    setRotationAngle((prev) => prev - angleStep);
  };

  const handlePrevCard = () => {
    const prevIdx = (activeIndex - 1 + totalCards) % totalCards;
    setActiveIndex(prevIdx);
    setRotationAngle((prev) => prev + angleStep);
  };

  const handleIndicatorClick = (idx: number) => {
    // Determine shortest path rotation
    let diff = idx - activeIndex;
    if (diff > totalCards / 2) diff -= totalCards;
    if (diff < -totalCards / 2) diff += totalCards;
    
    setRotationAngle((prev) => prev - diff * angleStep);
    setActiveIndex(idx);
  };

  // Drag-to-spin Event Handlers for 3D Carousel
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsDragging(true);
    setDragStartX(clientX);
    setPrevRotation(rotationAngle);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const deltaX = clientX - dragStartX;
    
    // Convert horizontal pixels delta to angular shift (sensitivity factor = 0.55)
    const angularShift = deltaX * 0.55;
    setRotationAngle(prevRotation + angularShift);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // Snap to nearest card step
    const rawIndex = -Math.round(rotationAngle / angleStep);
    let snappedIndex = rawIndex % totalCards;
    if (snappedIndex < 0) snappedIndex += totalCards;

    // Reset rotation exactly to snapped angle to maintain clean geometric alignment
    const targetAngle = -rawIndex * angleStep;
    setRotationAngle(targetAngle);
    setActiveIndex(snappedIndex);
  };

  // Inquiry Submission
  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    audio.init();
    
    if (!formName.trim() || !formEmail.trim() || !formMessage.trim()) {
      audio.playError();
      systemSpeak("Inquiry validation error. All system fields are required.");
      return;
    }

    audio.playClick();
    setFormStatus('submitting');

    setTimeout(() => {
      const newInquiry: ClientInquiry = {
        id: Date.now().toString(),
        name: formName,
        email: formEmail,
        projectType: formProjectType,
        budget: formBudget,
        message: formMessage,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        status: 'pending'
      };

      const updated = [newInquiry, ...inquiries];
      setInquiries(updated);
      localStorage.setItem('aryann_portfolio_inquiries', JSON.stringify(updated));

      // Clear Form
      setFormName('');
      setFormEmail('');
      setFormMessage('');
      setFormStatus('success');

      // Play success feedback
      audio.playSuccess();
      systemSpeak("Creative briefing received. Gateway transmission secure.");

      // Reset status back to idle after delay
      setTimeout(() => setFormStatus('idle'), 4000);
    }, 800);
  };

  const handleUpdateInquiryStatus = (id: string, status: 'reviewed' | 'accepted') => {
    audio.init();
    audio.playSuccess();
    systemSpeak(`Inquiry status updated to ${status}.`);
    const updated = inquiries.map(inq => inq.id === id ? { ...inq, status } : inq);
    setInquiries(updated);
    localStorage.setItem('aryann_portfolio_inquiries', JSON.stringify(updated));
  };

  const handleDeleteInquiry = (id: string) => {
    audio.init();
    audio.playError();
    systemSpeak("Inquiry record purged from cache.");
    const updated = inquiries.filter(inq => inq.id !== id);
    setInquiries(updated);
    localStorage.setItem('aryann_portfolio_inquiries', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-sleek-bg text-sleek-text font-sans selection:bg-brand-violet/30 selection:text-white relative overflow-x-hidden">
      
      {/* Falling Binary Matrix Code Background */}
      <BinaryBackground />

      {/* Background Decorative Gradients & Grid Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1e1e_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[1px] h-full bg-white/5 pointer-events-none hidden md:block" />
      <div className="absolute top-0 right-1/4 w-[1px] h-full bg-white/5 pointer-events-none hidden md:block" />

      {/* Ambient Moving Glows (Sleek Violet Theme) */}
      <div className="absolute top-40 left-10 w-[350px] h-[350px] bg-brand-violet/10 rounded-full blur-[100px] pointer-events-none animate-ambient" />
      <div className="absolute top-[800px] right-10 w-[450px] h-[450px] bg-brand-violet/5 rounded-full blur-[120px] pointer-events-none animate-ambient" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-40 left-1/3 w-[400px] h-[400px] bg-brand-violet/5 rounded-full blur-[120px] pointer-events-none animate-ambient" style={{ animationDelay: '4s' }} />

      {/* --- STICKY NAVIGATION BAR --- */}
      <header className="sticky top-0 z-40 bg-sleek-bg/80 backdrop-blur-md border-b border-white/10 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold tracking-widest text-lg bg-clip-text text-transparent bg-gradient-to-r from-neutral-100 to-neutral-400">
                ARYANN
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-brand-violet/15 text-brand-violet rounded border border-brand-violet/20 font-bold">
                AX.V2
              </span>
            </div>

            {/* Custom Designed Brahman Trishul Crest */}
            <div className="flex items-center gap-1.5 bg-neutral-950 border border-amber-500/25 px-2.5 py-1 rounded-md text-amber-500 shadow-md shadow-amber-950/20">
              <svg className="w-3.5 h-3.5 text-amber-500 animate-pulse" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Left prong */}
                <path d="M18 24C18 34 26 36 28 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M18 24L15 28M18 24L21 28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                {/* Right prong */}
                <path d="M46 24C46 34 38 36 36 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M46 24L43 28M46 24L49 28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                {/* Center prong */}
                <path d="M32 14V38" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M32 14L28 19M32 14L36 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                {/* Damru center tie point / decorative cross bar */}
                <path d="M26 36H38" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                {/* Staff */}
                <path d="M32 36V54" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <span className="font-devanagari text-[12px] tracking-widest leading-none font-bold">ब्राह्मण</span>
            </div>
          </div>

          {/* Quick Stats Grid for Headers */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] font-mono text-neutral-400">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span className="text-amber-500/90 font-bold">DELHI / JABALPUR / INDORE</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-neutral-600" />
              <span>4 ACTIVE GALLERIES</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-neutral-600" />
              <span>FULL-STACK DESIGNER</span>
            </div>
          </nav>

          {/* Time & Social Buttons */}
          <div className="flex items-center gap-3">
            {/* Color Theme Selector Panel */}
            <div className="flex items-center gap-1.5 bg-neutral-900/60 border border-white/5 rounded px-2 py-1">
              <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-wider hidden md:inline">Theme:</span>
              <div className="flex items-center gap-1">
                {[
                  { name: 'violet', color: 'bg-[#7000FF]', title: 'Cyberpunk Violet' },
                  { name: 'emerald', color: 'bg-[#10B981]', title: 'Matrix Emerald' },
                  { name: 'amber', color: 'bg-[#F59E0B]', title: 'Tactical Amber' },
                  { name: 'cyan', color: 'bg-[#06B6D4]', title: 'Quantum Cyan' },
                  { name: 'crimson', color: 'bg-[#EF4444]', title: 'Crimson Overdrive' }
                ].map((th) => (
                  <button
                    key={th.name}
                    onClick={() => {
                      setActiveTheme(th.name);
                      audio.init();
                      audio.playClick();
                      systemSpeak(`${th.title} activated.`);
                    }}
                    className={`w-3 h-3 rounded-full ${th.color} cursor-pointer transition-all hover:scale-125 border ${
                      activeTheme === th.name ? 'border-white scale-110 ring-2 ring-white/10' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    title={th.title}
                  />
                ))}
              </div>
            </div>

            {/* Cyberpunk Audio Module HUD */}
            <div className="flex items-center gap-1.5 bg-neutral-900/60 border border-white/5 rounded px-2 py-1 text-[11px] font-mono">
              {/* Music Play/Pause */}
              <button
                onClick={handleToggleMusic}
                className={`p-1 rounded cursor-pointer transition-colors flex items-center gap-1 ${
                  isMusicPlaying 
                    ? 'text-brand-violet bg-brand-violet/10 border border-brand-violet/20' 
                    : 'text-neutral-500 hover:text-neutral-300 border border-transparent'
                }`}
                title={isMusicPlaying ? "Pause Ambient Synth" : "Play Ambient Synth"}
              >
                <Music className={`w-3.5 h-3.5 ${isMusicPlaying ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline text-[9px] uppercase font-bold">
                  {isMusicPlaying ? 'SYNTH ON' : 'SYNTH OFF'}
                </span>
              </button>

              {/* Volume Slider */}
              {isMusicPlaying && (
                <div className="flex items-center gap-1.5 px-1">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={musicVolume}
                    onChange={handleVolumeChange}
                    className="w-10 md:w-14 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-brand-violet"
                    title="Synth Volume"
                  />
                </div>
              )}

              <span className="text-neutral-800">|</span>

              {/* Voice Readout Toggle */}
              <button
                onClick={handleToggleVoice}
                className={`p-1 rounded cursor-pointer transition-colors flex items-center gap-1 ${
                  voiceEnabled 
                    ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' 
                    : 'text-neutral-500 hover:text-neutral-300 border border-transparent'
                }`}
                title={voiceEnabled ? "Mute Speech Readout" : "Enable Speech Readout"}
              >
                {voiceEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 animate-bounce" style={{ animationDuration: '3s' }} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline text-[9px] uppercase font-bold">
                  {voiceEnabled ? 'VOICE ON' : 'VOICE MUTED'}
                </span>
              </button>
            </div>

            {/* Clock */}
            <div className="hidden sm:flex items-center gap-2 bg-neutral-900/60 border border-neutral-800/80 rounded px-2.5 py-1 text-[11px] font-mono text-neutral-300">
              <Clock className="w-3.5 h-3.5 text-brand-violet" />
              <span>{currentTime || '12:00:00 AM UTC'}</span>
            </div>

            {/* Insta URL */}
            <a 
              href="https://instagram.com/aryann.ax" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 bg-neutral-100 text-neutral-950 hover:bg-neutral-300 font-mono text-[11px] font-bold px-3 py-1.5 rounded transition-all shadow-md cursor-pointer"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>@aryann.ax</span>
            </a>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 relative pb-24">

        {/* --- SECTION 1: CINEMATIC HERO --- */}
        <section id="hero" className="py-16 md:py-24 flex flex-col items-center text-center relative">
          
          {/* Main Website Branding */}
          <div className="mb-3 text-lg md:text-xl font-display font-black tracking-widest uppercase">
            ARYANN<span className="text-red-500 font-bold">.LIVE</span>
          </div>

          {/* Subtle Aesthetic Tagline */}
          <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 bg-neutral-900/60 border border-neutral-800/80 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-violet animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">
              CREATIVE DIRECTION & CODE ARCHITECTURE
            </span>
          </div>

          {/* Huge typography name */}
          <div className="relative py-2 select-none">
            <h1 className="font-display text-[15vw] md:text-[10vw] font-black tracking-tighter text-white uppercase leading-none select-none filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)]">
              ARYANN<span className="text-brand-violet">.</span>
            </h1>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[130%] h-12 bg-gradient-to-r from-brand-violet/0 via-brand-violet/10 to-brand-violet/0 blur-xl pointer-events-none" />
          </div>

          {/* Hero Bio */}
          <p className="max-w-xl text-sm md:text-base text-neutral-400 font-sans tracking-wide leading-relaxed mt-2">
            A visual director, full stack product developer, and architectural photographer. I construct tactile digital spaces that combine <span className="text-white font-semibold">hyper-functional backend systems</span> with <span className="text-white font-semibold">cinematic visual artistry</span>.
          </p>

          {/* Micro Stat Dashboard Blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 w-full max-w-3xl font-mono text-left">
            
            <div className="bg-neutral-900/40 p-4 rounded-lg border border-neutral-900/80 flex flex-col justify-between hover:border-neutral-800 transition-all">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2">Core Products</span>
              <span className="text-sm font-bold text-neutral-200">2 Live Portals</span>
              <div className="mt-1.5 flex flex-col gap-1 text-[9px] text-neutral-400">
                <span className="underline">fitnessx.online</span>
                <span className="underline text-brand-violet font-bold">Mrnoteify.online</span>
              </div>
            </div>

            <div className="bg-neutral-900/40 p-4 rounded-lg border border-neutral-900/80 flex flex-col justify-between hover:border-neutral-800 transition-all">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2">3D Capture Device</span>
              <span className="text-sm font-bold text-neutral-200">Medium Format</span>
              <span className="text-[9px] text-neutral-400 mt-1">Sony 7RV + Hasselblad</span>
            </div>

            <div className="bg-neutral-900/40 p-4 rounded-lg border border-neutral-900/80 flex flex-col justify-between hover:border-neutral-800 transition-all">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2">Location Coordinates</span>
              <span className="text-xs font-bold text-amber-500">Delhi / Jabalpur / Indore</span>
              <span className="text-[9px] text-neutral-400 mt-1">Available for Travel</span>
            </div>

            <div className="bg-neutral-900/40 p-4 rounded-lg border border-neutral-900/80 flex flex-col justify-between hover:border-neutral-800 transition-all">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-2">Creative Focus</span>
              <span className="text-sm font-bold text-neutral-200">Editorial Symmetry</span>
              <span className="text-[9px] text-neutral-400 mt-1">Light and Monoliths</span>
            </div>

          </div>

          {/* Prompting arrow */}
          <div className="mt-12 flex flex-col items-center gap-1.5 text-[10px] font-mono text-neutral-500 tracking-widest">
            <span>SCROLL OR SPIN TO DISCOVER</span>
            <div className="w-[1px] h-10 bg-gradient-to-b from-neutral-700 to-transparent" />
          </div>

        </section>


        {/* --- SECTION 2: INTERACTIVE 3D PHOTOGRAPHY GALLERY --- */}
        <section id="photography" className="py-16 border-t border-neutral-900">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-500 tracking-widest uppercase mb-1">
                <Camera className="w-3.5 h-3.5 text-neutral-400" /> Photogrammetry Artifacts
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
                Interactive 3D Lens Gallery
              </h2>
            </div>
            <p className="max-w-md text-xs text-neutral-400 font-sans leading-relaxed">
              Drag horizontally anywhere inside the stage to manually spin the 3D projection cylinder. Click the focus icon to inspect camera sensor stats, ISO data, and inspiration.
            </p>
          </div>

          {/* 3D Space Containment Stage */}
          <div className="relative py-16 flex flex-col items-center justify-center overflow-hidden bg-neutral-900/10 rounded-2xl border border-white/5 select-none">
            
            {/* Visual Indicator of drag space */}
            <div className="absolute top-4 left-6 flex items-center gap-2 font-mono text-[9px] text-neutral-500">
              <Compass className="w-3 h-3 text-brand-violet" />
              <span>3D COORDINATE SYSTEM ACTIVE</span>
            </div>
            <div className="absolute top-4 right-6 text-[9px] font-mono text-neutral-500 uppercase">
              ACTIVE ROTATION: <span className="text-neutral-200 font-bold">{Math.round(rotationAngle)}°</span>
            </div>

            {/* 3D Scene Wrapper */}
            <div 
              className="scene-3d w-full max-w-[500px] h-[360px] flex items-center justify-center cursor-grab active:cursor-grabbing"
              onMouseDown={handleDragStart}
              onMouseMove={handleDragMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
              onTouchStart={handleDragStart}
              onTouchMove={handleDragMove}
              onTouchEnd={handleDragEnd}
            >
              {/* Rotating 3D Carousel Cylinder Track */}
              <div 
                className="carousel-3d w-[220px] h-[300px] relative transition-transform duration-700 ease-out"
                style={{
                  transform: `rotateY(${rotationAngle}deg)`,
                }}
              >
                {PHOTOGRAPHY_PROJECTS.map((proj, idx) => {
                  const cardAngle = idx * angleStep;
                  
                  // Calculate opacity and scaling based on dynamic angle proximity
                  // Snapping indexes helper to highlight active card
                  const cardRotatedAngle = (cardAngle + rotationAngle) % 360;
                  // Map angle range -180 to 180
                  let normalizedAngle = cardRotatedAngle;
                  if (normalizedAngle > 180) normalizedAngle -= 360;
                  if (normalizedAngle < -180) normalizedAngle += 360;

                  // High visibility if card is close to the front (0 degrees face)
                  const isFront = Math.abs(normalizedAngle) < 45;

                  return (
                    <div
                      key={proj.id}
                      className={`absolute inset-0 bg-neutral-950/90 backdrop-blur-md rounded-xl border p-2 transition-all duration-300 select-none flex flex-col justify-between overflow-hidden shadow-2xl backface-hidden ${
                        isFront 
                          ? 'border-brand-violet/60 shadow-[0_0_20px_rgba(112,0,255,0.15)] scale-100' 
                          : 'border-white/5 opacity-40 grayscale pointer-events-none scale-95'
                      }`}
                      style={{
                        transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                        transformOrigin: '50% 50%',
                        WebkitBackfaceVisibility: 'hidden',
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      {/* Image Frame */}
                      <div className="relative w-full h-[180px] rounded-lg overflow-hidden bg-neutral-950 flex items-center justify-center">
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          className="w-full h-full object-cover select-none pointer-events-none hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        {/* Interactive overlay tag */}
                        <div className="absolute top-2 left-2 bg-neutral-950/80 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[8px] font-mono uppercase text-neutral-300">
                          {proj.category}
                        </div>
                      </div>

                      {/* Info & Stats */}
                      <div className="p-1 flex-1 flex flex-col justify-between mt-2.5">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-neutral-500">{proj.year} // {proj.location}</span>
                          </div>
                          <h3 className="font-display text-sm font-bold text-neutral-100 tracking-tight mt-0.5">{proj.title}</h3>
                        </div>

                        {/* Card Bottom HUD Control */}
                        <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-2">
                          <span className="text-[9px] font-mono text-neutral-400">{proj.camera.split(' ')[0]} GFX</span>
                          <button
                            onClick={() => setSelectedPhoto(proj)}
                            className="bg-brand-violet hover:bg-violet-600 text-white p-1 rounded-md transition-all flex items-center justify-center cursor-pointer shadow-sm shadow-brand-violet/30"
                            title="Inspect metadata details"
                          >
                            <Maximize2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Carousel Control HUD Bar */}
            <div className="flex items-center gap-6 mt-4 z-10">
              <button 
                onClick={handlePrevCard}
                className="p-2 rounded-full border border-white/5 bg-neutral-900/40 text-neutral-400 hover:text-white hover:border-white/10 transition-colors cursor-pointer"
                title="Previous capture"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Indicator dots */}
              <div className="flex gap-2">
                {PHOTOGRAPHY_PROJECTS.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleIndicatorClick(idx)}
                    className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                      activeIndex === idx ? 'bg-brand-violet w-5 shadow-[0_0_8px_#7000FF]' : 'bg-neutral-700 hover:bg-neutral-500'
                    }`}
                    title={`Go to photo ${idx + 1}`}
                  />
                ))}
              </div>

              <button 
                onClick={handleNextCard}
                className="p-2 rounded-full border border-white/5 bg-neutral-900/40 text-neutral-400 hover:text-white hover:border-white/10 transition-colors cursor-pointer"
                title="Next capture"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[10px] text-neutral-500 font-mono mt-4">
              [ DRAG MOUSE TO SWIPE INFINTELY OR TAP INDICATORS ]
            </p>

          </div>

        </section>


        {/* --- SECTION 3: CORE WEBSITE CASE STUDIES & MINI-APP PLAYGROUNDS --- */}
        <section id="applications" className="py-16 border-t border-neutral-900">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500 tracking-widest uppercase mb-1">
                <Cpu className="w-3.5 h-3.5 text-neutral-400" /> Digital Artifacts Ecosystem
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
                Live Interactive Architecture
              </h2>
            </div>
            
            {/* Tab switchers */}
            <div className="flex bg-neutral-900/60 p-1.5 rounded-lg border border-neutral-800">
              <button
                onClick={() => setActiveSiteTab('fitnessx')}
                className={`px-4 py-1.5 rounded font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSiteTab === 'fitnessx'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${activeSiteTab === 'fitnessx' ? 'bg-emerald-400' : 'bg-neutral-600'}`} />
                fitnessx.online
              </button>
              <button
                onClick={() => setActiveSiteTab('noteify')}
                className={`px-4 py-1.5 rounded font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSiteTab === 'noteify'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${activeSiteTab === 'noteify' ? 'bg-cyan-400' : 'bg-neutral-600'}`} />
                Mrnoteify.online
              </button>
            </div>
          </div>

          {/* Selected Website Showcase */}
          {(() => {
            const siteData = FEATURED_SITES.find(s => s.id === activeSiteTab)!;
            const isFitness = activeSiteTab === 'fitnessx';

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* Tech Specs & Features Copy */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Status Indicator Badges */}
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-neutral-900 text-neutral-400 rounded border border-neutral-800/80">
                      STATUS: PRODUCTION ACTIVE
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      isFitness 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                    }`}>
                      {siteData.url}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold text-white mb-2">{siteData.name}</h3>
                    <p className="font-mono text-xs text-neutral-400 font-medium tracking-wide uppercase italic">
                      "{siteData.tagline}"
                    </p>
                  </div>

                  <p className="text-sm text-neutral-400 leading-relaxed font-sans">
                    {siteData.description}
                  </p>

                  {/* Bullet features list */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-widest">
                      KEY ARCHITECTURAL FEATURES
                    </h4>
                    <ul className="space-y-1.5 text-xs text-neutral-400 pl-1">
                      {siteData.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${isFitness ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech stack badges */}
                  <div className="space-y-2.5 border-t border-neutral-900 pt-5">
                    <h4 className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-widest">
                      SYSTEM ARCHITECTURE STACK
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {siteData.techStack.map((tech, i) => (
                        <span key={i} className="text-[10px] font-mono px-2.5 py-1 bg-neutral-900 text-neutral-300 rounded border border-neutral-800">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Visit External Site Button */}
                  <div className="pt-3">
                    <a 
                      href={siteData.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono font-bold text-xs cursor-pointer transition-all ${
                        isFitness 
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/5' 
                          : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 shadow-lg shadow-cyan-500/5'
                      }`}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>VISIT LIVE WEBSPOT</span>
                    </a>
                  </div>

                </div>

                {/* Embedded operational sandbox widget */}
                <div className="lg:col-span-7">
                  {isFitness ? <FitnessWidget /> : <NoteifyWidget />}
                </div>

              </div>
            );
          })()}

        </section>


        {/* --- SECTION 3.5: QUANTUM DECRYPTION & CYBER COMMAND SHELL --- */}
        <section id="quantum-override" className="py-16 border-t border-white/5">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500 tracking-widest uppercase mb-1">
                <Cpu className="w-3.5 h-3.5 text-neutral-400" /> Multi-Thread Core Modules
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
                Quantum Decryptor & Overrides
              </h2>
            </div>
            <p className="max-w-md text-xs text-neutral-400 font-sans leading-relaxed">
              Synthesize 3D spatial grids dynamically and access deep-level system functions via secure command injection kernels.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
            {/* Interactive 3D Hyperhedron Wireframe Grid */}
            <ThreeDModel />

            {/* Simulated hacker command terminal with voice readout */}
            <HackTerminal />

            {/* Interactive MonsterX Can & UPI Support Deck */}
            <MonsterCan />
          </div>
        </section>


        {/* --- SECTION 4: CREATIVE CLIENT HUB & PERSISTED INQUIRY INBOX --- */}
        <section id="contact" className="py-16 border-t border-white/5">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Form Info Panel */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-500 tracking-widest uppercase mb-1">
                <Layers className="w-3.5 h-3.5 text-neutral-400" /> Co-Creation Lab
              </div>
              
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white leading-tight">
                Secure Creative Ingestion Desk
              </h2>

              <p className="text-sm text-neutral-400 leading-relaxed">
                Whether you need a high-end cinematic editorial photo series, an architectural design system, or a high-performance custom full stack web application, let's collaborate to construct beautiful systems.
              </p>

              {/* Minimalist Contact Card details */}
              <div className="space-y-4 bg-neutral-900/10 border border-white/5 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-neutral-900 flex items-center justify-center text-neutral-400">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase block font-mono">Instagram Direct</span>
                    <a href="https://instagram.com/aryann.ax" target="_blank" rel="noreferrer" className="text-xs text-neutral-200 hover:text-brand-violet underline font-mono">aryann.ax</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-neutral-900 flex items-center justify-center text-neutral-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase block font-mono">Primary Studio</span>
                    <span className="text-xs text-neutral-200 font-mono">New Delhi, IN // Digital Node</span>
                  </div>
                </div>
              </div>

              {/* Tactical Cybernetic Override Panel */}
              <div className="space-y-4 bg-neutral-900/10 border border-white/5 p-4 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 bg-brand-violet/15 text-[8px] font-mono text-brand-violet rounded-bl border-l border-b border-white/5">
                  SYS.EXE v2.9
                </div>
                
                <h4 className="text-[10px] font-mono font-bold text-neutral-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-brand-violet animate-pulse" />
                  Terminal Voice Command Matrix
                </h4>
                
                <p className="text-[10px] text-neutral-500 font-sans leading-relaxed">
                  Execute direct mainframe operations to trigger high-fidelity voice readouts and custom audio synthesis sweeps.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      audio.init();
                      audio.playBoot();
                      systemSpeak("System rooted. Administrator access granted. All protocols initialized.");
                    }}
                    className="bg-brand-violet/10 hover:bg-brand-violet/20 border border-brand-violet/20 hover:border-brand-violet/40 text-neutral-200 hover:text-white rounded py-2 px-3 text-[9px] font-mono font-bold transition-all flex flex-col justify-between text-left group cursor-pointer"
                  >
                    <span className="text-neutral-500 text-[8px] uppercase group-hover:text-brand-violet transition-colors">OP: 01</span>
                    <span className="font-bold tracking-tight">ROOT SYSTEM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audio.init();
                      audio.playError();
                      systemSpeak("Command denied. Quantum firewall security protocol active. Access blocked.");
                    }}
                    className="bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/30 text-neutral-300 hover:text-white rounded py-2 px-3 text-[9px] font-mono font-bold transition-all flex flex-col justify-between text-left group cursor-pointer"
                  >
                    <span className="text-neutral-500 text-[8px] uppercase group-hover:text-red-400 transition-colors">OP: 02</span>
                    <span className="font-bold tracking-tight">ACCESS DENIED</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audio.init();
                      audio.playSuccess();
                      systemSpeak("Initiating secure satellite transmission. Creativity data packets successfully broadcasted.");
                    }}
                    className="bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/30 text-neutral-300 hover:text-white rounded py-2 px-3 text-[9px] font-mono font-bold transition-all flex flex-col justify-between text-left group cursor-pointer"
                  >
                    <span className="text-neutral-500 text-[8px] uppercase group-hover:text-emerald-400 transition-colors">OP: 03</span>
                    <span className="font-bold tracking-tight">BROADCAST SECURE</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audio.init();
                      audio.playBoot();
                      systemSpeak("Quantum clock synchronization locked. Atomic drift normalized at zero point zero.");
                    }}
                    className="bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/10 hover:border-blue-500/30 text-neutral-300 hover:text-white rounded py-2 px-3 text-[9px] font-mono font-bold transition-all flex flex-col justify-between text-left group cursor-pointer"
                  >
                    <span className="text-neutral-500 text-[8px] uppercase group-hover:text-blue-400 transition-colors">OP: 04</span>
                    <span className="font-bold tracking-tight">SYNC CLOCK</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Interactive Client Form */}
            <div className="lg:col-span-7 space-y-6">
              
              <form onSubmit={handleSubmitInquiry} className="bg-neutral-900/10 p-6 rounded-2xl border border-white/5 space-y-4 relative">
                
                <div className="absolute top-4 right-6 flex items-center gap-1.5 px-2 py-0.5 bg-neutral-950 text-[9px] text-neutral-500 font-mono rounded border border-white/5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-violet shadow-[0_0_8px_#7000FF]" />
                  <span>SECURE GATEWAY ENCRYPTED</span>
                </div>

                <h3 className="font-display text-sm font-bold text-neutral-200 uppercase tracking-widest mb-2">
                  Launch Creative Inquiry
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">CLIENT NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-brand-violet font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">EMAIL NODE</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. client@agency.com"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-brand-violet font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">PROJECT ARCHITECTURE</label>
                    <select
                      value={formProjectType}
                      onChange={(e) => setFormProjectType(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-brand-violet font-mono"
                    >
                      <option>Full Stack Website</option>
                      <option>Photography Editorial Series</option>
                      <option>Visual Creative Direction</option>
                      <option>Mobile App Ecosystem</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1">BUDGET SCALE</label>
                    <select
                      value={formBudget}
                      onChange={(e) => setFormBudget(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-brand-violet font-mono"
                    >
                      <option>$1,000 - $3,000</option>
                      <option>$3,000 - $7,000</option>
                      <option>$7,000 - $15,000+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 mb-1">CREATIVE BRIEF BRIEFING</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Briefly describe the vision, parameters, and deliverables you require..."
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-brand-violet font-sans resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formStatus === 'submitting'}
                  className="w-full bg-gradient-to-r from-brand-violet to-violet-600 hover:from-violet-500 hover:to-brand-violet disabled:from-neutral-800 disabled:to-neutral-900 text-white font-mono font-bold text-xs py-2.5 px-4 rounded-lg transition-all shadow-lg shadow-brand-violet/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{formStatus === 'submitting' ? 'INGESTING SYSTEM...' : 'TRANSMIT BRIEF'}</span>
                </button>

                {/* Submit Feedback Banner */}
                {formStatus === 'success' && (
                  <div className="p-3 bg-brand-violet/10 border border-brand-violet/20 text-brand-violet rounded-lg text-xs font-mono flex items-center gap-2 animate-pulse">
                    <Check className="w-4 h-4 text-brand-violet" />
                    <span>TRANSMISSION COMPLETE. BRIEF RECORDED TO LOCAL DEVICE CONSOLE.</span>
                  </div>
                )}
              </form>

              {/* COLLAPSIBLE ADMIN CONSOLE TERMINAL (SHOWS LOCALSTORAGE LOGGED INQUIRIES) */}
              <div className="bg-neutral-900/10 rounded-xl border border-white/5 overflow-hidden">
                <button
                  onClick={() => setShowAdminConsole(!showAdminConsole)}
                  className="w-full p-4 flex items-center justify-between text-left text-xs font-mono text-neutral-400 hover:text-neutral-200 transition-colors bg-neutral-950/40 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-brand-violet" />
                    SYSTEM TERMINAL: <span className="text-neutral-200 font-bold">{inquiries.length} SUBMITTED INQUIRIES</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-neutral-600 font-mono">LOCALPERSIST v1.0</span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showAdminConsole ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {showAdminConsole && (
                  <div className="p-4 bg-neutral-950/80 border-t border-white/5 space-y-4 max-h-[300px] overflow-y-auto">
                    {inquiries.length === 0 ? (
                      <div className="text-center py-6 text-neutral-600 text-xs font-mono">
                        Console ready. No local creative inquiries recorded. Use the form above to add a transmission!
                      </div>
                    ) : (
                      inquiries.map((inq) => (
                        <div key={inq.id} className="p-3 bg-neutral-900/40 rounded border border-neutral-800 space-y-2 text-xs font-mono relative">
                          <div className="flex items-center justify-between border-b border-neutral-800/60 pb-1.5">
                            <span className="text-[10px] text-neutral-400 font-bold">{inq.name} // {inq.email}</span>
                            <span className="text-[9px] text-neutral-500">{inq.date}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div>
                              <span className="text-neutral-500">TYPE:</span> <span className="text-brand-violet">{inq.projectType}</span>
                            </div>
                            <div>
                              <span className="text-neutral-500">BUDGET:</span> <span className="text-emerald-400">{inq.budget}</span>
                            </div>
                          </div>

                          <p className="text-[11px] text-neutral-300 leading-relaxed font-sans bg-neutral-950/60 p-2 rounded">
                            {inq.message}
                          </p>

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] text-neutral-500">STATUS:</span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                inq.status === 'pending' ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'
                              }`}>
                                {inq.status.toUpperCase()}
                              </span>
                            </div>

                            <div className="flex gap-2">
                              {inq.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateInquiryStatus(inq.id, 'reviewed')}
                                  className="text-[9px] bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-2 py-0.5 rounded cursor-pointer"
                                >
                                  Mark as Reviewed
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="text-[9px] text-red-500 hover:text-red-400 font-bold hover:underline cursor-pointer"
                              >
                                Delete Log
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

            </div>

          </div>

        </section>


        {/* --- SECTION 5: INSTAGRAM RETINAL GRID --- */}
        <section id="instagram-feed" className="py-16 border-t border-white/5">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-500 tracking-widest uppercase mb-1">
                <Sparkles className="w-3.5 h-3.5 text-neutral-400" /> Digital Retinal Stream
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
                Instagram Creative Logbook
              </h2>
            </div>
            <a 
              href="https://instagram.com/aryann.ax"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-brand-violet hover:text-violet-400 underline flex items-center gap-1 cursor-pointer"
            >
              Follow the journey @aryann.ax <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Insta visual grid of 4 elegant frames */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PHOTOGRAPHY_PROJECTS.map((proj, i) => (
              <div key={i} className="group relative aspect-square rounded-xl overflow-hidden bg-neutral-900 border border-white/5 hover:border-brand-violet/40 transition-all">
                <img 
                  src={proj.imageUrl} 
                  alt={`Insta mock ${i}`} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-100 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Micro hover card */}
                <div className="absolute inset-0 bg-neutral-950/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 font-mono text-[10px]">
                  <div className="flex justify-between text-neutral-400">
                    <span>@aryann.ax</span>
                    <span>{proj.year}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-neutral-100 font-sans font-bold leading-tight line-clamp-2">{proj.title}</p>
                    <div className="flex items-center gap-1.5 text-rose-400">
                      <Heart className="w-3.5 h-3.5 fill-rose-400" />
                      <span>Cinematic Frame</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </section>

      </main>

      {/* --- PHOTO LIGHTBOX OVERLAY MODAL --- */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 bg-sleek-bg/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          
          <div className="relative w-full max-w-4xl bg-neutral-950 rounded-2xl border border-white/5 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] md:max-h-none overflow-y-auto animate-fade-in">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-neutral-950/60 border border-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer animate-pulse"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Photo Section */}
            <div className="md:col-span-7 bg-neutral-950 h-[300px] md:h-[500px] flex items-center justify-center relative">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.title}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-4 left-4 bg-neutral-950/60 backdrop-blur-md px-2 py-1 rounded border border-white/10 font-mono text-[10px] text-neutral-300">
                {selectedPhoto.location}
              </div>
            </div>

            {/* Stats, Description Section */}
            <div className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-neutral-900 text-neutral-400 rounded border border-white/10">
                    EXPOSURE HUD v2.1
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">{selectedPhoto.year} Capture</span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-brand-violet uppercase tracking-widest block mb-0.5">{selectedPhoto.category}</span>
                  <h3 className="font-display text-xl md:text-2xl font-bold text-white leading-tight">{selectedPhoto.title}</h3>
                </div>

                <p className="text-xs md:text-sm text-neutral-400 leading-relaxed font-sans">
                  {selectedPhoto.description}
                </p>
              </div>

              {/* Camera metadata table (HUD Style) */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                
                <div className="flex items-center gap-2 mb-2">
                  <Camera className="w-4 h-4 text-brand-violet" />
                  <span className="text-[10px] font-mono text-neutral-300 uppercase font-bold">Metadata Exif Data</span>
                </div>

                <div className="grid grid-cols-2 gap-3 font-mono text-[11px] bg-neutral-900/40 p-4 rounded-lg border border-white/5">
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">SENSOR BODY</span>
                    <span className="text-neutral-200 font-bold">{selectedPhoto.camera}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">FOCAL LENGTH</span>
                    <span className="text-neutral-200 font-bold">{selectedPhoto.stats.focalLength}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">APERTURE</span>
                    <span className="text-neutral-200 font-bold">{selectedPhoto.stats.aperture}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">SHUTTER VELOCITY</span>
                    <span className="text-neutral-200 font-bold">{selectedPhoto.stats.shutter}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">ISO SPEED</span>
                    <span className="text-neutral-200 font-bold">{selectedPhoto.stats.iso}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px] uppercase">PERSPECTIVE RING</span>
                    <span className="text-neutral-200 font-bold">CYLINDRICAL 3D</span>
                  </div>
                </div>

              </div>

              {/* Action Button */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`Photo: ${selectedPhoto.title} | Camera: ${selectedPhoto.camera} | Stats: ${selectedPhoto.stats.aperture}, ISO ${selectedPhoto.stats.iso}, ${selectedPhoto.stats.shutter}`);
                    setCopiedStats(true);
                    audio.init();
                    audio.playSuccess();
                    systemSpeak("Camera metadata loaded to clipboard successfully.");
                    setTimeout(() => setCopiedStats(false), 3000);
                  }}
                  className="w-full bg-brand-violet hover:bg-violet-600 text-white font-mono text-[10px] font-bold py-2 rounded transition-all shadow-md shadow-brand-violet/10 flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedStats ? 'EXIF Copied Securely!' : 'Copy EXIF Specifications'}
                </button>
                {copiedStats && (
                  <p className="text-[9px] font-mono text-center text-brand-violet animate-pulse">
                    Transmission copied to system dashboard pastebin.
                  </p>
                )}
              </div>

            </div>

          </div>

        </div>
      )}


      {/* --- FOOTER SECTION --- */}
      <footer className="border-t border-white/5 bg-sleek-bg/80 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left">
          
          <div className="space-y-2">
            <h4 className="font-display font-bold text-white tracking-widest text-base">ARYANN<span className="text-brand-violet">.</span></h4>
            <p className="text-[11px] font-mono text-neutral-500 uppercase">
              CREATIVE DIRECTION & CODE ARCHITECTURE // 2026 EDITION
            </p>
          </div>

          <div className="flex flex-col items-center gap-1 font-mono text-[11px] text-neutral-400">
            <div className="flex gap-4">
              <a href="https://fitnessx.online" target="_blank" rel="noreferrer" className="hover:text-brand-violet underline">fitnessx.online</a>
              <span className="text-neutral-700">|</span>
              <a href="https://Mrnoteify.online" target="_blank" rel="noreferrer" className="hover:text-brand-violet underline">Mrnoteify.online</a>
            </div>
            <p className="text-[10px] text-neutral-500">PROUDLY BUILT & HOSTED ON CLOUD RUN</p>
          </div>

          <div className="md:text-right space-y-2 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} Aryann. All rights reserved.</p>
            <p className="text-[10px] font-mono">
              Designed with Inter, Space Grotesk, and JetBrains Mono.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
