/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PhotoProject, FeaturedSite } from './types';

import streetNeonTokyo from './assets/images/street_neon_tokyo_1782691330336.jpg';
import minimalArchitecture from './assets/images/minimal_architecture_1782691342971.jpg';
import etherealForest from './assets/images/ethereal_forest_1782691356334.jpg';
import goldenRipples from './assets/images/golden_ripples_1782691369760.jpg';

export const PHOTOGRAPHY_PROJECTS: PhotoProject[] = [
  {
    id: 'tokyo-noir',
    title: 'Neon Chiaroscuro',
    category: 'Street & Portrait',
    imageUrl: streetNeonTokyo,
    year: '2025',
    location: 'Shinjuku, Tokyo',
    camera: 'Sony Alpha 7R V',
    stats: {
      aperture: 'f/1.4',
      iso: '800',
      shutter: '1/160s',
      focalLength: '50mm',
    },
    description: 'An exploration of human isolation amid hyper-luminous urban grids. Captured on a rain-slicked evening in Shinjuku, utilizing neon reflections and shallow depth of field to suspend a solitary moment in cinematic stillness.',
  },
  {
    id: 'brutalist-sky',
    title: 'Geometric Monolith',
    category: 'Architecture',
    imageUrl: minimalArchitecture,
    year: '2026',
    location: 'Berlin, Germany',
    camera: 'Fujifilm GFX 100S',
    stats: {
      aperture: 'f/8.0',
      iso: '100',
      shutter: '1/250s',
      focalLength: '32mm',
    },
    description: 'A study in architectural purism and raw light. This frame documents the confrontation of concrete surfaces, deep shadows, and high-contrast gradients, highlighting structural integrity and mathematical precision.',
  },
  {
    id: 'silent-canopy',
    title: 'Ethereal Sanctuary',
    category: 'Landscape & Fine Art',
    imageUrl: etherealForest,
    year: '2025',
    location: 'Kyoto, Japan',
    camera: 'Hasselblad X2D 100C',
    stats: {
      aperture: 'f/4.0',
      iso: '200',
      shutter: '1/60s',
      focalLength: '80mm',
    },
    description: 'Capturing the sublime quietude of a sub-alpine forest during first light. Sunlight pierces through persistent morning vapor, creating atmospheric volumetric rays that evoke a deep, spiritual sanctuary.',
  },
  {
    id: 'gold-tides',
    title: 'Luminescent Currents',
    category: 'Abstract & Macro',
    imageUrl: goldenRipples,
    year: '2026',
    location: 'Amalfi, Italy',
    camera: 'Sony Alpha 7R V',
    stats: {
      aperture: 'f/2.8',
      iso: '50',
      shutter: '1/1000s',
      focalLength: '90mm Macro',
    },
    description: 'A macro contemplation of fluid light. By freezing the high-velocity ripples of shoreward waves during peak golden hour, light is transuted into shimmering metallic liquid, layered over mineral textures.',
  },
];

export const FEATURED_SITES: FeaturedSite[] = [
  {
    id: 'fitnessx',
    name: 'fitnessx.online',
    url: 'https://fitnessx.online',
    tagline: 'Hyper-personalized Fitness Architecture',
    description: 'A high-performance workout ecosystem designed to optimize physical training through smart tracking, dynamic routine generators, and rich telemetry metrics. Features a tactical dashboard interface with a focus on dark mode aesthetic efficiency.',
    features: [
      'Interactive custom workout routine creator',
      'Live metric tracking with visual charts & statistics',
      'Responsive drag-and-drop exercise scheduler',
      'Real-time nutritional tracking and macronutrient logs'
    ],
    techStack: ['React', 'TailwindCSS', 'Recharts', 'TypeScript', 'Motion'],
    color: 'emerald',
    secondaryColor: '#10b981'
  },
  {
    id: 'noteify',
    name: 'Mrnoteify.online',
    url: 'https://Mrnoteify.online',
    tagline: 'Minimalist Keyboard-First Second Brain',
    description: 'An advanced cloud workspace for thought architectural logging. It provides fluid markdown editing, frictionless drag cards, keyboard shortcut bindings, and nested structural folders to support non-linear notes construction.',
    features: [
      'Zen focus mode with responsive typography scaling',
      'Rich Markdown compiling with instant previewer',
      'Flexible Kanban layout boards and digital index cards',
      'Full offline-first local cache synchronization'
    ],
    techStack: ['React', 'TailwindCSS', 'Framer Motion', 'Markdown', 'TypeScript'],
    color: 'cyan',
    secondaryColor: '#06b6d4'
  }
];
