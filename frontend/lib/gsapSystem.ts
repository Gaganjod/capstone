'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export function prefersReducedMotion(appReducedMotion = false): boolean {
  if (appReducedMotion) return true;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  ensureGsapRegistered();
  ScrollTrigger.refresh();
}

export const GSAP_EASE = {
  editorial: 'power3.out',
  snappy: 'power2.out',
  paperSettled: 'back.out(1.2)',
};

export { gsap, ScrollTrigger };
