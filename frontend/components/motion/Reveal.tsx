'use client';

import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ensureGsapRegistered, gsap, GSAP_EASE, prefersReducedMotion } from '../../lib/gsapSystem';
import { useAccessibility } from '../../context/AccessibilityContext';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  rotateDeg?: number;
}

/**
 * GSAP + ScrollTrigger entrance reveal.
 * Uses GPU transform + opacity only and leaves content visible when reduced motion is active.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 28,
  rotateDeg = 0,
}) => {
  const elRef = useRef<HTMLDivElement>(null);
  const { settings } = useAccessibility();

  useGSAP(
    () => {
      if (!elRef.current || prefersReducedMotion(settings.reducedMotion)) return;
      ensureGsapRegistered();

      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        gsap.from(elRef.current, {
          y: yOffset,
          rotation: rotateDeg,
          opacity: 0,
          duration: 0.72,
          delay,
          ease: GSAP_EASE.editorial,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: elRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      });

      mm.add('(max-width: 767px)', () => {
        gsap.from(elRef.current, {
          y: Math.min(14, yOffset),
          opacity: 0,
          duration: 0.5,
          delay,
          ease: GSAP_EASE.snappy,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: elRef.current,
            start: 'top 92%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: elRef, dependencies: [settings.reducedMotion, delay, yOffset, rotateDeg] }
  );

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
};

interface CounterNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

export const CounterNumber: React.FC<CounterNumberProps> = ({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const { settings } = useAccessibility();

  useGSAP(
    () => {
      if (!spanRef.current || prefersReducedMotion(settings.reducedMotion)) return;
      ensureGsapRegistered();
      const obj = { val: 0 };
      gsap.to(obj, {
        val: value,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: spanRef.current,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          if (spanRef.current) {
            spanRef.current.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`;
          }
        },
      });
    },
    { scope: spanRef, dependencies: [value, suffix, prefix, decimals, settings.reducedMotion] }
  );

  return (
    <span ref={spanRef}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};
