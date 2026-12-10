'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../lib/apiClient';
import { useAuth } from './AuthContext';

export interface AccessibilityState {
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  fontFamily: 'OpenDyslexic' | 'Lexend' | 'Inter' | 'System';
  letterSpacing: 'normal' | 'wide' | 'extra-wide';
  wordSpacing: 'normal' | 'wide' | 'extra-wide';
  lineSpacing: 'normal' | 'comfortable' | 'large';
  readingWidth: 'narrow' | 'comfortable' | 'wide';
  pageTint: 'default' | 'cream' | 'sage' | 'blue' | 'night';
  readingSpeed: number;
  audioAutoPlay: boolean;
  highlightReading: boolean;
  highContrast: boolean;
  focusOverlay: boolean;
  lineFocus: boolean;
  paragraphFocus: boolean;
  reducedMotion: boolean;
  theme: 'light' | 'dark';
}

interface AccessibilityContextType {
  settings: AccessibilityState;
  updateSettings: (newSettings: Partial<AccessibilityState>) => void;
  resetSettings: () => void;
  syncStatus: 'idle' | 'saving' | 'saved' | 'local';
}

const STORAGE_KEY = 'adaptlearn_accessibility_v2';

const defaultSettings: AccessibilityState = {
  fontSize: 'medium',
  fontFamily: 'Lexend',
  letterSpacing: 'wide',
  wordSpacing: 'wide',
  lineSpacing: 'comfortable',
  readingWidth: 'comfortable',
  pageTint: 'cream',
  readingSpeed: 1.0,
  audioAutoPlay: true,
  highlightReading: true,
  highContrast: false,
  focusOverlay: false,
  lineFocus: false,
  paragraphFocus: false,
  reducedMotion: false,
  theme: 'light',
};

const AccessibilityContext = createContext<AccessibilityContextType>({
  settings: defaultSettings,
  updateSettings: () => {},
  resetSettings: () => {},
  syncStatus: 'idle',
});

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AccessibilityState>(defaultSettings);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle');

  // Hydrate from localStorage + system reduced motion preference on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSettings((prev) => ({ ...prev, ...JSON.parse(saved) }));
      } else if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setSettings((prev) => ({ ...prev, reducedMotion: true }));
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  // Load persisted MongoDB accessibility profile when student signs in
  useEffect(() => {
    if (!user?.studentId) return;
    apiClient
      .getAccessibility(user.studentId)
      .then((remote) => {
        if (remote && remote.fontFamily) {
          setSettings((prev) => {
            const merged = {
              ...prev,
              fontSize: remote.fontSize ?? prev.fontSize,
              fontFamily: remote.fontFamily ?? prev.fontFamily,
              letterSpacing: remote.letterSpacing ?? prev.letterSpacing,
              wordSpacing: remote.wordSpacing ?? prev.wordSpacing,
              lineSpacing: remote.lineSpacing ?? prev.lineSpacing,
              readingWidth: remote.readingWidth ?? prev.readingWidth,
              pageTint: remote.pageTint ?? prev.pageTint,
              readingSpeed: remote.readingSpeed ?? prev.readingSpeed,
              audioAutoPlay: remote.audioAutoPlay ?? prev.audioAutoPlay,
              highlightReading: remote.highlightReading ?? prev.highlightReading,
              highContrast: remote.highContrast ?? prev.highContrast,
              focusOverlay: remote.focusOverlay ?? prev.focusOverlay,
              lineFocus: remote.lineFocus ?? prev.lineFocus,
              paragraphFocus: remote.paragraphFocus ?? prev.paragraphFocus,
              reducedMotion: remote.reducedMotion ?? prev.reducedMotion,
              theme: remote.theme ?? prev.theme,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [user?.studentId]);

  const persistRemote = useCallback(
    async (nextState: AccessibilityState) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage quota errors
      }
      if (!user?.studentId) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('saving');
      try {
        await apiClient.updateAccessibility(user.studentId, nextState as unknown as Record<string, unknown>);
        setSyncStatus('saved');
      } catch {
        setSyncStatus('local');
      }
    },
    [user?.studentId]
  );

  const updateSettings = (newSettings: Partial<AccessibilityState>) => {
    setSettings((prev) => {
      const next = { ...prev, ...newSettings };
      void persistRemote(next);
      return next;
    });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    void persistRemote(defaultSettings);
  };

  // Apply Tailwind dark class on html element cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const fontClass =
    settings.fontFamily === 'OpenDyslexic'
      ? 'font-opendyslexic'
      : settings.fontFamily === 'Lexend'
      ? 'font-lexend'
      : 'font-sans';

  const letterClass =
    settings.letterSpacing === 'extra-wide'
      ? 'letter-spacing-extra-wide'
      : settings.letterSpacing === 'wide'
      ? 'letter-spacing-wide'
      : '';

  const wordClass =
    settings.wordSpacing === 'extra-wide'
      ? 'word-spacing-extra-wide'
      : settings.wordSpacing === 'wide'
      ? 'word-spacing-wide'
      : '';

  const lineClass =
    settings.lineSpacing === 'large'
      ? 'line-spacing-large'
      : settings.lineSpacing === 'comfortable'
      ? 'line-spacing-comfortable'
      : '';

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings, syncStatus }}>
      <div
        className={`min-h-screen transition-colors duration-300 ${fontClass} ${letterClass} ${wordClass} ${lineClass} ${
          settings.highContrast ? 'high-contrast-mode' : ''
        } ${settings.reducedMotion ? 'reduced-motion' : ''}`}
      >
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => useContext(AccessibilityContext);
