'use client';

import React, { useEffect, useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  Sliders,
  Volume2,
  Type,
  Eye,
  Sparkles,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Sun,
  Moon,
  Check,
} from 'lucide-react';

export const AccessibilityToolbar: React.FC = () => {
  const { settings, updateSettings, resetSettings, syncStatus } = useAccessibility();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Dyslexia and Reading Accessibility Controls"
          className="mb-3 w-80 sm:w-96 max-h-[82vh] overflow-y-auto bg-ivory-50 dark:bg-navy-900 rounded-3xl shadow-2xl border border-ivory-300 dark:border-navy-700 p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-ivory-300 dark:border-navy-700 pb-3">
            <div>
              <h3 className="text-sm font-bold text-navy-900 dark:text-ivory-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-600" />
                Reading Comfort Studio
              </h3>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                {syncStatus === 'saving' && 'Syncing to profile...'}
                {syncStatus === 'saved' && (
                  <>
                    <Check className="w-3 h-3 text-sageProgress-500" /> Synced to MongoDB profile
                  </>
                )}
                {(syncStatus === 'local' || syncStatus === 'idle') && 'Saved to browser preferences'}
              </span>
            </div>
            <button
              type="button"
              onClick={resetSettings}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-600 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Font Family */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navy-800 dark:text-ivory-200 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-brand-600" />
              Reading Typeface
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Lexend', 'OpenDyslexic', 'Inter', 'System'] as const).map((font) => (
                <button
                  type="button"
                  key={font}
                  onClick={() => updateSettings({ fontFamily: font })}
                  className={`px-3 py-1.5 text-xs rounded-xl border transition-all ${
                    settings.fontFamily === font
                      ? 'bg-brand-600 border-brand-600 text-white font-bold shadow-xs'
                      : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {font}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navy-800 dark:text-ivory-200">Text Size</label>
            <div className="grid grid-cols-4 gap-1 text-center">
              {(['small', 'medium', 'large', 'extra-large'] as const).map((sz) => (
                <button
                  type="button"
                  key={sz}
                  onClick={() => updateSettings({ fontSize: sz })}
                  className={`py-1.5 text-xs rounded-lg border capitalize ${
                    settings.fontSize === sz
                      ? 'bg-brand-600 text-white font-bold border-brand-600'
                      : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {sz === 'extra-large' ? 'XL' : sz}
                </button>
              ))}
            </div>
          </div>

          {/* Letter & Word Spacing */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-navy-800 dark:text-ivory-200">Letter Spacing</label>
              <div className="grid grid-cols-3 gap-1">
                {(['normal', 'wide', 'extra-wide'] as const).map((sp) => (
                  <button
                    type="button"
                    key={sp}
                    onClick={() => updateSettings({ letterSpacing: sp })}
                    className={`py-1 text-[10px] rounded-md border capitalize ${
                      settings.letterSpacing === sp
                        ? 'bg-cyanInsight-600 text-white font-bold border-cyanInsight-600'
                        : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sp === 'extra-wide' ? 'Max' : sp}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-navy-800 dark:text-ivory-200">Word Spacing</label>
              <div className="grid grid-cols-3 gap-1">
                {(['normal', 'wide', 'extra-wide'] as const).map((ws) => (
                  <button
                    type="button"
                    key={ws}
                    onClick={() => updateSettings({ wordSpacing: ws })}
                    className={`py-1 text-[10px] rounded-md border capitalize ${
                      settings.wordSpacing === ws
                        ? 'bg-cyanInsight-600 text-white font-bold border-cyanInsight-600'
                        : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ws === 'extra-wide' ? 'Max' : ws}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Line Height & Reading Width */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-navy-800 dark:text-ivory-200">Line Spacing</label>
              <div className="grid grid-cols-3 gap-1">
                {(['normal', 'comfortable', 'large'] as const).map((lh) => (
                  <button
                    type="button"
                    key={lh}
                    onClick={() => updateSettings({ lineSpacing: lh })}
                    className={`py-1 text-[10px] rounded-md border capitalize ${
                      settings.lineSpacing === lh
                        ? 'bg-sageProgress-600 text-white font-bold border-sageProgress-600'
                        : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lh === 'comfortable' ? 'Comfy' : lh}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-navy-800 dark:text-ivory-200">Column Width</label>
              <div className="grid grid-cols-3 gap-1">
                {(['narrow', 'comfortable', 'wide'] as const).map((rw) => (
                  <button
                    type="button"
                    key={rw}
                    onClick={() => updateSettings({ readingWidth: rw })}
                    className={`py-1 text-[10px] rounded-md border capitalize ${
                      settings.readingWidth === rw
                        ? 'bg-sageProgress-600 text-white font-bold border-sageProgress-600'
                        : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {rw === 'comfortable' ? 'Mid' : rw}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Speed */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navy-800 dark:text-ivory-200 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 text-brand-600" />
              Speech Pace ({settings.readingSpeed}x)
            </label>
            <div className="grid grid-cols-5 gap-1">
              {[0.5, 0.75, 1.0, 1.25, 1.5].map((spd) => (
                <button
                  type="button"
                  key={spd}
                  onClick={() => updateSettings({ readingSpeed: spd })}
                  className={`py-1 text-xs rounded-md border ${
                    settings.readingSpeed === spd
                      ? 'bg-brand-600 text-white font-bold border-brand-600'
                      : 'bg-white dark:bg-navy-800 border-ivory-300 dark:border-navy-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Theme & Accessibility Toggles */}
          <div className="pt-2 border-t border-ivory-300 dark:border-navy-700 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-navy-800 dark:text-ivory-200 flex items-center gap-1.5">
                {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-cyanInsight-400" /> : <Sun className="w-3.5 h-3.5 text-amberAccent-500" />}
                Theme Mode
              </span>
              <button
                type="button"
                onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
                className="px-3 py-1 rounded-lg bg-white dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-bold"
              >
                {settings.theme === 'dark' ? 'Dark' : 'Light'}
              </button>
            </div>

            <label className="flex items-center justify-between font-semibold text-navy-800 dark:text-ivory-200 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-brand-600" /> High Contrast (WCAG AAA)
              </span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(e) => updateSettings({ highContrast: e.target.checked })}
                className="w-4 h-4 rounded accent-brand-600"
              />
            </label>

            <label className="flex items-center justify-between font-semibold text-navy-800 dark:text-ivory-200 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amberAccent-500" /> Word Highlighting
              </span>
              <input
                type="checkbox"
                checked={settings.highlightReading}
                onChange={(e) => updateSettings({ highlightReading: e.target.checked })}
                className="w-4 h-4 rounded accent-brand-600"
              />
            </label>

            <label className="flex items-center justify-between font-semibold text-navy-800 dark:text-ivory-200 cursor-pointer">
              <span>Reduced Motion (No 3D/Parallax)</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="w-4 h-4 rounded accent-brand-600"
              />
            </label>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Open reading comfort and accessibility controls"
        className="pl-3.5 pr-2 py-2 rounded-full bg-[#17233D] hover:bg-[#10182C] dark:bg-[#FFFDF8] dark:text-[#17233D] text-[#FFFDF8] font-bold text-xs shadow-note flex items-center gap-2 transition-transform hover:scale-105 border border-[#17233D]/20"
      >
        <span className="hidden sm:inline pl-1">Accessibility</span>
        <span className="w-7 h-7 rounded-full bg-[#E7CB62] text-[#17233D] flex items-center justify-center">
          <Sliders className="w-3.5 h-3.5" />
        </span>
        {isOpen ? <ChevronDown className="w-3.5 h-3.5 hidden sm:inline mr-1" /> : <ChevronUp className="w-3.5 h-3.5 hidden sm:inline mr-1" />}
      </button>
    </div>
  );
};
