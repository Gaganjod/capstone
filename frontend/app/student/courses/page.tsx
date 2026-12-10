'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Search, Sparkles, ArrowUpRight, Loader2 } from 'lucide-react';
import { Navbar } from '../../../components/navigation/Navbar';
import { Footer } from '../../../components/navigation/Footer';
import { AccessibilityToolbar } from '../../../components/AccessibilityToolbar';
import { apiClient } from '../../../lib/apiClient';
import { SectionBadge } from '../../../components/ui/SectionBadge';
import { EditorialButtonLink, PaperCard } from '../../../components/ui/FootingPrimitives';

export default function StudentCoursesPage() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [difficulty, setDifficulty] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiClient
      .getLessons('limit=40')
      .then((res) => {
        const rows = Array.isArray(res) ? res : res?.data || res?.lessons || [];
        setLessons(rows);
      })
      .catch(() => setLessons([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = lessons.filter((l) => {
    const matchDiff = difficulty === 'ALL' || l.difficulty === difficulty;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (l.title || '').toLowerCase().includes(q) ||
      (l.summary || '').toLowerCase().includes(q) ||
      (l.subject || '').toLowerCase().includes(q);
    return matchDiff && matchSearch;
  });

  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-3">
            <SectionBadge index="02" label="Course & Chapter Library" variant="light" />
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight">
              Browse Guided Reading Chapters
            </h1>
            <p className="text-sm text-[#495674] dark:text-[#C2CDE0] max-w-2xl">
              Filter chapters by readability tier, search subjects, or launch directly into the dyslexia-first Reading Studio.
            </p>
          </div>
          <EditorialButtonLink href="/student" variant="outline" size="md">
            Back to Student Dashboard
          </EditorialButtonLink>
        </div>

        {/* Search & Filter Bar */}
        <div className="paper-card p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#495674] absolute left-3.5 top-3.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, science topics, or summaries..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((tier) => (
              <button
                type="button"
                key={tier}
                onClick={() => setDifficulty(tier)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                  difficulty === tier
                    ? 'bg-[#17233D] text-[#FFFDF8] border-[#17233D] dark:bg-[#FFFDF8] dark:text-[#17233D]'
                    : 'bg-[#FFFDF8] dark:bg-[#10182C] border-[#DDD4BF] dark:border-[#2C3D63]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="paper-card p-10 flex items-center justify-center gap-3 text-sm text-[#495674]">
            <Loader2 className="w-5 h-5 animate-spin text-[#536FD9]" />
            <span>Loading MongoDB chapter catalog...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((lesson: any) => (
              <PaperCard key={lesson.id || lesson._id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DDE7F5] dark:bg-[#202F4F] text-[#3248A3] dark:text-[#DDE7F5]">
                      {lesson.difficulty || 'MEDIUM'}
                    </span>
                    {lesson.isAiGenerated && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7CB62] text-[#17233D]">
                        <Sparkles className="w-3 h-3" /> AI Chapter
                      </span>
                    )}
                  </div>
                  <h2 className="font-display font-bold text-xl leading-snug">{lesson.title}</h2>
                  <p className="text-xs text-[#495674] dark:text-[#C2CDE0] leading-relaxed line-clamp-3">
                    {lesson.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DDD4BF] dark:border-[#2C3D63] flex items-center justify-between">
                  <span className="text-xs font-semibold inline-flex items-center gap-1 text-[#495674] dark:text-[#B6C2DC]">
                    <BookOpen className="w-3.5 h-3.5" />
                    {lesson.estimatedMinutes || 6} min read
                  </span>
                  <Link
                    href={`/student/learn/${lesson.slug || lesson.id || lesson._id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17233D] dark:bg-[#FFFDF8] text-[#FFFDF8] dark:text-[#17233D] text-xs font-bold"
                  >
                    <span>Open Studio</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </PaperCard>
            ))}
          </div>
        )}
      </main>
      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
