/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CameraStats {
  aperture: string;
  iso: string;
  shutter: string;
  focalLength: string;
}

export interface PhotoProject {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  year: string;
  location: string;
  camera: string;
  stats: CameraStats;
  description: string;
}

export interface FeaturedSite {
  id: string;
  name: string;
  url: string;
  tagline: string;
  description: string;
  features: string[];
  techStack: string[];
  color: string;
  secondaryColor: string;
}

export interface ClientInquiry {
  id: string;
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  date: string;
  status: 'pending' | 'reviewed' | 'accepted';
}
