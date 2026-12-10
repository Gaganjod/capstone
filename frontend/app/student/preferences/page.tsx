'use client';

import React from 'react';
import { Volume2, Eye, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../../../components/navigation/Navbar';
import { Footer } from '../../../components/navigation/Footer';
import { AccessibilityToolbar } from '../../../components/AccessibilityToolbar';
import { useAccessibility } from '../../../context/AccessibilityContext';
import { SectionBadge } from '../../../components/ui/SectionBadge';
import { EditorialButton, EditorialButtonLink, MessageSlip, PaperCard } from '../../../components/ui/FootingPrimitives';

export default function StudentPreferencesPage() {
  const { settings, updateSettings, resetSettings, syncStatus } = useAccessibility();

  const tintPreview: Record<string, string> = {
    default: 'bg-[#F7F3E9] text-[#17233D] border-[#DDD4BF]',
    cream: 'bg-[#FFFDF8] text-[#17233D] border-[#DDD4BF]',
    sage: 'bg-[#EEF6F0] text-[#162C20] border-[#B6CFBB]',
    blue: 'bg-[#EAF1FA] text-[#17233D] border-[#BACCE6]',
    night: 'bg-[#10182C] text-[#FFFDF8] border-[#2C3D63]',
  };

  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-3">
            <SectionBadge index="06" label="Reading Comfort & Sensory Settings" variant="light" />
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight">
              Personalize Your Desk &amp; Typography
            </h1>
            <p className="text-sm text-[#495674] dark:text-[#C2CDE0] max-w-2xl">
              Changes sync automatically to MongoDB accessibility preferences for signed-in students and save locally on this device.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-full bg-[#FFFDF8] dark:bg-[#17233D] border border-[#DDD4BF] dark:border-[#2C3D63] text-xs font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34785B]" />
              Status: {syncStatus === 'saved' ? 'Synced to MongoDB' : syncStatus === 'saving' ? 'Saving...' : 'Saved Locally'}
            </span>
            <EditorialButton variant="outline" size="sm" onClick={resetSettings}>
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </EditorialButton>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7 space-y-5">
            <PaperCard ruledHeader="Typography & Spacing Tokens" className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold block mb-2">Reading Font Family</label>
                  <select
                    value={settings.fontFamily}
                    onChange={(e) => updateSettings({ fontFamily: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-semibold"
                  >
                    <option value="Lexend">Lexend (Clean Dyslexia-Friendly Sans)</option>
                    <option value="OpenDyslexic">OpenDyslexic (Weighted Bottoms)</option>
                    <option value="Inter">Gabarito / Editorial UI</option>
                    <option value="System">System Sans</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-2">Font Size</label>
                  <select
                    value={settings.fontSize}
                    onChange={(e) => updateSettings({ fontSize: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-semibold"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                    <option value="extra-large">Extra Large</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-2">Letter Spacing</label>
                  <select
                    value={settings.letterSpacing}
                    onChange={(e) => updateSettings({ letterSpacing: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-semibold"
                  >
                    <option value="normal">Normal</option>
                    <option value="wide">Wide (+0.06em)</option>
                    <option value="extra-wide">Extra Wide (+0.13em)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-2">Line Spacing</label>
                  <select
                    value={settings.lineSpacing}
                    onChange={(e) => updateSettings({ lineSpacing: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-semibold"
                  >
                    <option value="normal">Standard</option>
                    <option value="comfortable">Comfortable (1.85)</option>
                    <option value="large">Spacious (2.30)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold block">Reading Paper Tint</label>
                <div className="flex flex-wrap gap-2">
                  {(['cream', 'sage', 'blue', 'night', 'default'] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => updateSettings({ pageTint: t })}
                      className={`px-4 py-2 rounded-full border font-bold capitalize ${
                        settings.pageTint === t
                          ? 'bg-[#17233D] text-[#FFFDF8] border-[#17233D] dark:bg-[#FFFDF8] dark:text-[#17233D]'
                          : 'bg-[#F7F3E9] dark:bg-[#10182C] border-[#DDD4BF] dark:border-[#2C3D63]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                {[
                  { key: 'highlightReading', label: 'Word-Level Narration Sync', icon: Volume2 },
                  { key: 'lineFocus', label: 'Line Focus Guide', icon: Eye },
                  { key: 'paragraphFocus', label: 'Paragraph Focus Spotlight', icon: Eye },
                  { key: 'reducedMotion', label: 'Reduced Motion Across UI', icon: Eye },
                ].map((toggle) => {
                  const Icon = toggle.icon;
                  const val = Boolean((settings as any)[toggle.key]);
                  return (
                    <button
                      type="button"
                      key={toggle.key}
                      onClick={() => updateSettings({ [toggle.key]: !val })}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between font-bold ${
                        val
                          ? 'bg-[#DDE7F5] dark:bg-[#202F4F] border-[#536FD9] text-[#17233D] dark:text-[#FFFDF8]'
                          : 'bg-[#F7F3E9] dark:bg-[#10182C] border-[#DDD4BF] dark:border-[#2C3D63]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-[#536FD9]" />
                        {toggle.label}
                      </span>
                      <span>{val ? 'ON' : 'OFF'}</span>
                    </button>
                  );
                })}
              </div>
            </PaperCard>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className={`rounded-3xl border p-7 space-y-4 ${tintPreview[settings.pageTint] || tintPreview.cream}`}>
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-75 block">
                Live Passage Specimen
              </span>
              <p className="leading-[1.9]">
                Comfortable paper contrast and generous letter spacing help eyes track smoothly from line to line without tiring.
              </p>
            </div>

            <MessageSlip
              tone="pink"
              title="Ready to Test in Studio"
              note="These settings take effect immediately across chapters, quizzes, and spoken narration."
            />

            <EditorialButtonLink href="/student/learn/lesson-1" variant="primary" size="lg" withArrowBadge className="w-full justify-between">
              Open Reading Studio Now
            </EditorialButtonLink>
          </div>
        </div>
      </main>
      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
