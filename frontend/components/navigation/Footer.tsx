'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import { BrandWordmark } from '../ui/BrandMark';
import { CurvedWaveDivider } from '../ui/FootingPrimitives';

export const Footer: React.FC<{ waveBackdropClassName?: string }> = ({
  waveBackdropClassName = '',
}) => {
  return (
    <div className={`relative overflow-hidden ${waveBackdropClassName}`}>
      <CurvedWaveDivider fillColor="#10182C" />
      <footer className="bg-[#10182C] text-[#D7E0F1] pt-10 pb-0 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <BrandWordmark theme="dark" />
              <p className="text-sm text-[#B6C2DC] leading-relaxed max-w-sm">
                Dynamic learner modeling for multimodal adaptive reading using Explainable AI (SHAP TreeExplainer), CLEAR readability regression, and dyslexia-first design.
              </p>
              <p className="font-kalam text-lg text-[#E7CB62]">
                Learning that adapts to every mind.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="/api/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#FFFDF8] transition-colors"
                >
                  <span>OpenAPI Swagger</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <Link
                  href="/research"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ECA5B5] text-[#17233D] text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  <span>Research Cohort</span>
                </Link>
              </div>
            </div>

            {/* Platform */}
            <div className="lg:col-span-2">
              <h4 className="text-[#FFFDF8] font-display font-bold text-sm mb-4">Platform</h4>
              <ul className="space-y-2.5 text-xs text-[#B6C2DC]">
                <li><Link href="/platform" className="hover:text-[#E7CB62] transition-colors">Platform Overview</Link></li>
                <li><Link href="/platform/adaptive-learning" className="hover:text-[#E7CB62] transition-colors">Adaptive Learning</Link></li>
                <li><Link href="/platform/multimodal-learning" className="hover:text-[#E7CB62] transition-colors">Multimodal Learning</Link></li>
                <li><Link href="/platform/reading-studio" className="hover:text-[#E7CB62] transition-colors">Reading Studio</Link></li>
                <li><Link href="/platform/explainable-ai" className="hover:text-[#E7CB62] transition-colors">Explainable AI</Link></li>
                <li><Link href="/platform/ai-technology" className="hover:text-[#E7CB62] transition-colors">AI Technology</Link></li>
              </ul>
            </div>

            {/* Students */}
            <div className="lg:col-span-2">
              <h4 className="text-[#FFFDF8] font-display font-bold text-sm mb-4">Students</h4>
              <ul className="space-y-2.5 text-xs text-[#B6C2DC]">
                <li><Link href="/student" className="hover:text-[#E7CB62] transition-colors">Student Dashboard</Link></li>
                <li><Link href="/student/courses" className="hover:text-[#E7CB62] transition-colors">Course Library</Link></li>
                <li><Link href="/student/learn/lesson-1" className="hover:text-[#E7CB62] transition-colors">Open Reading Studio</Link></li>
                <li><Link href="/student/assessment" className="hover:text-[#E7CB62] transition-colors">Baseline Screener</Link></li>
                <li><Link href="/student/progress" className="hover:text-[#E7CB62] transition-colors">Learning Progress</Link></li>
                <li><Link href="/student/preferences" className="hover:text-[#E7CB62] transition-colors">Reading Preferences</Link></li>
              </ul>
            </div>

            {/* Educators & Research */}
            <div className="lg:col-span-2">
              <h4 className="text-[#FFFDF8] font-display font-bold text-sm mb-4">Educators &amp; Lab</h4>
              <ul className="space-y-2.5 text-xs text-[#B6C2DC]">
                <li><Link href="/educators" className="hover:text-[#E7CB62] transition-colors">For Educators</Link></li>
                <li><Link href="/teacher" className="hover:text-[#E7CB62] transition-colors">Teacher Dashboard</Link></li>
                <li><Link href="/research" className="hover:text-[#E7CB62] transition-colors">Research Studio</Link></li>
                <li><Link href="/research/methodology" className="hover:text-[#E7CB62] transition-colors">Methodology &amp; Datasets</Link></li>
                <li><Link href="/training" className="hover:text-[#E7CB62] transition-colors">ML Training Console</Link></li>
                <li><Link href="/accessibility" className="hover:text-[#E7CB62] transition-colors">Accessibility First</Link></li>
              </ul>
            </div>

            {/* Governance */}
            <div className="lg:col-span-2">
              <h4 className="text-[#FFFDF8] font-display font-bold text-sm mb-4">Trust &amp; Policies</h4>
              <ul className="space-y-2.5 text-xs text-[#B6C2DC]">
                <li><Link href="/about" className="hover:text-[#E7CB62] transition-colors">About AdaptLearn</Link></li>
                <li><Link href="/faq" className="hover:text-[#E7CB62] transition-colors">FAQ</Link></li>
                <li><Link href="/contact" className="hover:text-[#E7CB62] transition-colors">Contact</Link></li>
                <li><Link href="/privacy" className="hover:text-[#E7CB62] transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-[#E7CB62] transition-colors">Terms of Use</Link></li>
                <li><Link href="/accessibility-statement" className="hover:text-[#E7CB62] transition-colors">Accessibility Statement</Link></li>
                <li><Link href="/changelog" className="hover:text-[#E7CB62] transition-colors">Changelog</Link></li>
              </ul>
            </div>
          </div>

          {/* Ethics & Legal Row */}
          <div className="pt-7 border-t border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-[#9AA9C7]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#B6CFBB] font-semibold">
                <BookOpen className="w-3.5 h-3.5" />
                WCAG 2.2 AA Focused
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#ECA5B5] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                On-Device Speech Privacy
              </span>
              <span>© 2026 AdaptLearn AI</span>
            </div>

            <p className="text-[11px] text-[#9AA9C7] max-w-xl leading-relaxed">
              Educational notice: AdaptLearn AI models recommend instructional modalities, readability pacing, and content complexity; they do not diagnose dyslexia or infer clinical conditions.
            </p>
          </div>
        </div>

        {/* Signature Oversized Bottom Wordmark Cropped Edge */}
        <div
          className="mt-6 -mb-5 sm:-mb-8 lg:-mb-12 text-center select-none pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <span className="font-display font-extrabold tracking-[-0.04em] text-[clamp(4.2rem,16vw,14rem)] leading-[0.82] text-[#FFFDF8]/95 block">
            adaptlearn
          </span>
        </div>
      </footer>
    </div>
  );
};
