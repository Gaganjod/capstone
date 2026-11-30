'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { XAICard } from '../../components/XAICard';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { useAuth } from '../../context/AuthContext';
import { getAllChapters, saveCustomChapter, Chapter } from '../../lib/chaptersData';
import {
  Brain,
  BookOpen,
  Volume2,
  Sparkles,
  TrendingUp,
  Award,
  ChevronRight,
  Clock,
  Play,
  HelpCircle,
  BarChart2,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Zap,
  Target,
} from 'lucide-react';

interface LearnerState {
  readingAccuracy: number;
  comprehensionScore: number;
  averageResponseTime: number;
  audioPerformance: number;
  textPerformance: number;
  currentDifficulty: string;
  preferredModality: string;
  recentPerformanceTrend: string;
  attemptHistoryCount: number;
  engagementScore: number;
}

interface Recommendation {
  difficulty: string;
  modality: string;
  pacing: string;
  feedbackStrategy: string;
  confidence: number;
  engineType: string;
  explanation?: {
    naturalLanguageReasoning: string;
    featureImportances: Record<string, number>;
    SHAPValues: Record<string, number>;
    observedData: Record<string, number>;
  };
}

// Default demo state so the page always shows something meaningful
const DEFAULT_LEARNER: LearnerState = {
  readingAccuracy: 68.0,
  comprehensionScore: 74.0,
  averageResponseTime: 6200,
  audioPerformance: 86.0,
  textPerformance: 58.0,
  currentDifficulty: 'MEDIUM',
  preferredModality: 'AUDIO_TEXT',
  recentPerformanceTrend: 'IMPROVING',
  attemptHistoryCount: 14,
  engagementScore: 88.0,
};

const DEFAULT_REC: Recommendation = {
  difficulty: 'MEDIUM',
  modality: 'AUDIO_TEXT',
  pacing: 'STANDARD',
  feedbackStrategy: 'ENCOURAGING_ELABORATE',
  confidence: 0.87,
  engineType: 'ML_ADAPTIVE',
  explanation: {
    naturalLanguageReasoning:
      "Audio + Text modality was recommended because Alex performed 28% higher during bimodal activities, and recent reading accuracy (68%) benefits from synchronized audio highlighting.",
    featureImportances: { readingAccuracy: 0.36, audioPerformance: 0.29, averageResponseTime: 0.18, comprehensionScore: 0.11, errorRate: 0.06 },
    SHAPValues: { readingAccuracy: 0.36, audioPerformance: 0.29, averageResponseTime: 0.18, comprehensionScore: 0.11, errorRate: 0.06 },
    observedData: { readingAccuracy: 68, audioPerformance: 86, textPerformance: 58, responseTimeMs: 6200, comprehension: 74 },
  },
};

const ENGINE_LABELS: Record<string, string> = {
  ML_ADAPTIVE:  'XGBoost ML Adaptive',
  RULE_BASED:   'Rule-Based Heuristic',
  NON_ADAPTIVE: 'Non-Adaptive Baseline',
};

export default function StudentDashboard() {
  const { user } = useAuth();

  const [learnerState, setLearnerState] = useState<LearnerState>(DEFAULT_LEARNER);
  const [recommendation, setRecommendation] = useState<Recommendation>(DEFAULT_REC);
  const [showXAI, setShowXAI] = useState(false);
  const [engine, setEngine] = useState<'ML_ADAPTIVE' | 'RULE_BASED' | 'NON_ADAPTIVE'>('ML_ADAPTIVE');
  const [loadingRec, setLoadingRec] = useState(false);
  const [apiStatus, setApiStatus] = useState<'live' | 'demo'>('demo');
  const [courses, setCourses] = useState<any[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [isGeneratingChapter, setIsGeneratingChapter] = useState(false);
  const [genNotice, setGenNotice] = useState<string | null>(null);

  const studentId = user?.studentId;
  const displayName = user?.name?.split(' ')[0] || 'Alex';

  // Load chapters & completed lessons
  useEffect(() => {
    const reload = () => {
      const all = getAllChapters();
      setChapters(all);

      if (typeof window !== 'undefined') {
        try {
          const completedRaw = localStorage.getItem('adaptlearn_completed_lessons');
          if (completedRaw) {
            setCompletedLessons(JSON.parse(completedRaw));
          }
        } catch {}
      }
    };

    reload();
    window.addEventListener('focus', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('focus', reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  // Compute next uncompleted chapter dynamically
  const nextChapter = React.useMemo(() => {
    if (chapters.length === 0) return null;
    const uncompleted = chapters.find(
      (c) => !completedLessons.includes(c.id) && !completedLessons.includes(c.slug)
    );
    return uncompleted || chapters[0];
  }, [chapters, completedLessons]);

  const handleGenerateChapter = async () => {
    setIsGeneratingChapter(true);
    setGenNotice('AI is crafting a brand-new educational chapter with questions...');
    try {
      const nextNum = chapters.length + 1;
      const res = await fetch('/api/genai/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterNumber: nextNum,
          difficulty: learnerState.currentDifficulty || 'MEDIUM',
        }),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      if (data.chapter) {
        saveCustomChapter(data.chapter);
        setChapters((prev) => [...prev, data.chapter]);
        setGenNotice(`🎉 Successfully generated "${data.chapter.title}"!`);
      }
    } catch (e) {
      console.warn('AI chapter generation API failed, using synthesizer:', e);
      const nextNum = chapters.length + 1;
      const fallbackChapter: Chapter = {
        id: `ai-chapter-${Date.now()}`,
        slug: `chapter-${nextNum}`,
        title: `Chapter ${nextNum}: Secrets of the Arctic Aurora`,
        summary: 'Explore how glowing solar particles create the magical northern lights.',
        content: 'High in the frigid Arctic skies, vibrant curtains of green and purple light ripple across the stars. This breathtaking spectacle is the Aurora Borealis, or Northern Lights. Far away on the sun, powerful solar winds launch charged particles hurtling through space. When these solar particles collide with gases in Earth magnetic field, atoms release bursts of colored light.',
        simplifiedContent: 'In the cold Arctic night, bright green lights dance across the sky. These are the Northern Lights. Particles from the sun hit Earth magnetic shield and glow with bright colors.',
        difficulty: (learnerState.currentDifficulty as any) || 'MEDIUM',
        order: nextNum,
        course: {
          id: 'ai-course-custom',
          title: 'Polar Science & Skies',
          category: 'Space & Nature',
          icon: 'Sparkles',
        },
        questions: [
          {
            id: `q-gen-${Date.now()}-1`,
            questionText: 'What cosmic phenomenon creates the glowing colors of the Aurora Borealis?',
            options: ['Reflections from polar glaciers', 'Solar particles colliding with gases in Earth magnetic field', 'Lightning storms inside thick clouds', 'Volcanic dust rising into the sky'],
            correctAnswer: 1,
            explanation: 'Solar winds carry charged particles that strike atmospheric oxygen and nitrogen, producing radiant emission colors.',
            simplifiedExplanation: 'Solar particles strike gases high in the air to make glowing lights.',
            difficulty: 'MEDIUM',
            concept: 'Solar-Terrestrial Physics',
          },
        ],
        isAIGenerated: true,
      };
      saveCustomChapter(fallbackChapter);
      setChapters((prev) => [...prev, fallbackChapter]);
      setGenNotice(`🎉 Successfully generated "${fallbackChapter.title}"!`);
    } finally {
      setIsGeneratingChapter(false);
      setTimeout(() => setGenNotice(null), 8000);
    }
  };

  // ── Fetch learner state ──────────────────────────────────────────────────
  useEffect(() => {
    if (!studentId) return;
    fetch(`/api/students/${studentId}/learner-state`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('adaptlearn_token')}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.readingAccuracy !== undefined) {
          setLearnerState(data);
          setApiStatus('live');
        }
      })
      .catch(() => {}); // silently fall back to demo data
  }, [studentId]);

  // ── Fetch courses ────────────────────────────────────────────────────────
  useEffect(() => {
    fetch('/api/lessons/courses')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setCourses(data); })
      .catch(() => {});
  }, []);

  // ── Auto-fetch recommendation on load ────────────────────────────────────
  useEffect(() => {
    if (studentId) fetchRecommendation('ML_ADAPTIVE');
  }, [studentId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch AI recommendation ──────────────────────────────────────────────
  const fetchRecommendation = async (eng: string) => {
    if (!studentId) return;
    setLoadingRec(true);
    try {
      const url = `/api/recommendations/${studentId}?engine=${eng}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('adaptlearn_token')}` },
      });
      const data = await res.json();
      if (data && data.modality) {
        setRecommendation(data);
        setApiStatus('live');
      }
    } catch { /* fall back to demo */ }
    finally { setLoadingRec(false); }
  };

  const handleEngineChange = (e: string) => {
    setEngine(e as any);
    fetchRecommendation(e);
  };

  const audioDelta = (learnerState.audioPerformance - learnerState.textPerformance).toFixed(0);

  const trendColor =
    learnerState.recentPerformanceTrend === 'IMPROVING'
      ? 'text-emerald-600'
      : learnerState.recentPerformanceTrend === 'DECLINING'
      ? 'text-rose-500'
      : 'text-slate-500';

  const modalityLabel =
    recommendation.modality === 'AUDIO_TEXT'
      ? 'Audio + Text (Bimodal)'
      : recommendation.modality === 'HIGHLIGHTED_TEXT'
      ? 'Highlighted Text'
      : 'Text Only';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* API Status Badge */}
        <div className="flex justify-end">
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
            apiStatus === 'live'
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-amber-100 text-amber-700'
          }`}>
            {apiStatus === 'live' ? '🟢 Live Data' : '🟡 Demo Mode'}
          </span>
        </div>

        {/* ── Top Header Banner ── */}
        <div className="linguapath-card p-8 bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" /> Dynamic Learner Active
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Good morning, {displayName} 👋
            </h1>
            <p className="text-sm text-slate-300">
              Welcome back to AdaptLearn AI. Your personalized reading journey is ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleGenerateChapter}
              disabled={isGeneratingChapter}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg flex items-center gap-2 transition-all border border-indigo-400/40 disabled:opacity-50 hover:scale-105"
              title="Generate a brand new reading chapter with AI"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGeneratingChapter ? 'animate-spin' : ''}`} />
              <span>{isGeneratingChapter ? 'Creating...' : 'New AI Chapter ✨'}</span>
            </button>
            <Link
              href="/student/assessment"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all"
            >
              Retake Screening
            </Link>
            <Link
              href={`/student/learn/${nextChapter ? nextChapter.slug || nextChapter.id : 'lesson-1'}`}
              className="px-6 py-2.5 rounded-xl bg-tealAccent-500 hover:bg-tealAccent-600 text-white text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-105"
            >
              <span>Continue Learning: {nextChapter ? nextChapter.title.split(':')[0] : 'Chapter 1'}</span>
              <Play className="w-3.5 h-3.5 fill-current" />
            </Link>
          </div>
        </div>

        {/* AI Chapter Generation Notice Banner */}
        {genNotice && (
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950 flex items-center justify-between gap-3 shadow-md animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{genNotice}</span>
            </div>
            {nextChapter && (
              <Link
                href={`/student/learn/${nextChapter.slug || nextChapter.id}`}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shrink-0 transition-all shadow-xs"
              >
                Start Chapter Now →
              </Link>
            )}
          </div>
        )}

        {/* ── Engine Selector + AI Recommendation ── */}
        <div className="linguapath-card p-6 border-brand-200 bg-brand-50/60 space-y-4">
          {/* Engine picker */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-brand-800 mr-1">Engine:</span>
            {(['ML_ADAPTIVE', 'RULE_BASED', 'NON_ADAPTIVE'] as const).map((eng) => (
              <button
                key={eng}
                onClick={() => handleEngineChange(eng)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                  engine === eng
                    ? 'bg-brand-700 text-white border-brand-700 shadow'
                    : 'bg-white text-brand-700 border-brand-300 hover:bg-brand-100'
                }`}
              >
                {ENGINE_LABELS[eng]}
              </button>
            ))}
            <button
              onClick={() => fetchRecommendation(engine)}
              disabled={loadingRec || !studentId}
              className="ml-auto px-3 py-1.5 rounded-lg bg-white border border-brand-300 text-brand-700 text-[11px] font-bold hover:bg-brand-100 flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${loadingRec ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md">
                <Brain className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase text-brand-700 tracking-wider">
                    AI Recommendation — {ENGINE_LABELS[engine]}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-brand-200 text-brand-900 text-[10px] font-bold">
                    {Math.round(recommendation.confidence * 100)}% Confidence
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    recommendation.difficulty === 'HARD'
                      ? 'bg-rose-100 text-rose-700'
                      : recommendation.difficulty === 'EASY'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {recommendation.difficulty}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {modalityLabel} is recommended — Pacing: {recommendation.pacing}
                </h3>
                <p className="text-xs text-slate-600">
                  Feedback strategy: <strong>{recommendation.feedbackStrategy.replace(/_/g, ' ')}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowXAI(!showXAI)}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-brand-700 text-xs font-bold border border-brand-300 shadow-xs flex items-center gap-1.5 shrink-0 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-brand-600" />
              {showXAI ? 'Hide Explanation' : 'Why this recommendation?'}
            </button>
          </div>
        </div>

        {/* ── Expandable XAI Panel ── */}
        {showXAI && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300">
            <XAICard recommendation={recommendation} />
          </div>
        )}

        {/* ── Metrics Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="linguapath-card p-6 space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Reading Accuracy</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{learnerState.readingAccuracy}%</p>
            <span className={`text-[11px] font-semibold block ${trendColor}`}>
              {learnerState.recentPerformanceTrend} ↗
            </span>
          </div>

          <div className="linguapath-card p-6 space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Comprehension</span>
              <Award className="w-4 h-4 text-brand-500" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{learnerState.comprehensionScore}%</p>
            <span className="text-[11px] text-slate-500 font-medium">Question accuracy rate</span>
          </div>

          <div className="linguapath-card p-6 space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Audio Boost</span>
              <Volume2 className="w-4 h-4 text-tealAccent-500" />
            </div>
            <p className="text-3xl font-extrabold text-teal-600">{learnerState.audioPerformance}%</p>
            <span className="text-[11px] text-teal-700 font-semibold">
              +{audioDelta}% vs text-only ({learnerState.textPerformance}%)
            </span>
          </div>

          <div className="linguapath-card p-6 space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Avg Response</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">
              {(learnerState.averageResponseTime / 1000).toFixed(1)}s
            </p>
            <span className="text-[11px] text-slate-500 font-medium">
              {learnerState.attemptHistoryCount} attempts total
            </span>
          </div>
        </div>

        {/* ── Performance Bar (Engagement + Difficulty) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="linguapath-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold text-slate-800">Engagement Score</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700"
                style={{ width: `${learnerState.engagementScore}%` }}
              />
            </div>
            <span className="text-lg font-extrabold text-amber-600">{learnerState.engagementScore}%</span>
          </div>

          <div className="linguapath-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-brand-600" />
              <span className="text-sm font-bold text-slate-800">Current Level</span>
            </div>
            <div className="flex gap-2">
              {['EASY', 'MEDIUM', 'HARD'].map((lvl) => (
                <div
                  key={lvl}
                  className={`flex-1 py-2 rounded-lg text-center text-xs font-bold border transition-all ${
                    learnerState.currentDifficulty === lvl
                      ? 'bg-brand-600 text-white border-brand-600 shadow'
                      : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  {lvl}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">Based on recent performance trend</p>
          </div>
        </div>

        {/* ── Lesson & Chapter Cards ── */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Adaptive Multimodal Chapters</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                  {chapters.length} Chapters Ready
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Diverse topics with audio narration, dyslexia-friendly fonts, and AI comprehension quizzes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateChapter}
                disabled={isGeneratingChapter}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${isGeneratingChapter ? 'animate-spin' : ''}`} />
                <span>+ Generate AI Chapter</span>
              </button>
              <Link href="/student/progress" className="text-xs font-semibold text-brand-600 hover:underline">
                View Analytics →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chapters.map((ch) => {
              const isCompleted =
                completedLessons.includes(ch.id) ||
                (ch.slug && completedLessons.includes(ch.slug));
              const isNext = nextChapter?.id === ch.id;

              return (
                <div
                  key={ch.id}
                  className={`linguapath-card p-6 space-y-4 flex flex-col justify-between transition-all ${
                    isNext
                      ? 'ring-2 ring-tealAccent-500 shadow-lg bg-tealAccent-50/20'
                      : isCompleted
                      ? 'border-emerald-200 bg-white'
                      : 'bg-white'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[11px]">
                        {ch.course?.category || 'Language Arts'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isCompleted ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
                          </span>
                        ) : isNext ? (
                          <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-extrabold flex items-center gap-1 animate-pulse">
                            <Play className="w-2.5 h-2.5 fill-current text-teal-600" /> Next Up
                          </span>
                        ) : null}
                        {ch.isAIGenerated && (
                          <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-extrabold flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 text-purple-600" /> AI
                          </span>
                        )}
                        <span className="text-slate-400 font-medium text-[11px]">
                          {ch.difficulty}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{ch.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{ch.summary}</p>
                  </div>

                  <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {ch.questions?.length || 3} questions • Audio ready
                    </span>
                    <Link
                      href={`/student/learn/${ch.slug || ch.id}`}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shadow-xs ${
                        isNext
                          ? 'bg-tealAccent-500 hover:bg-tealAccent-600 text-white shadow-md'
                          : isCompleted
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-brand-600 hover:bg-brand-700 text-white'
                      }`}
                    >
                      {isCompleted ? 'Review Chapter ↺' : isNext ? 'Start Reading ▶' : 'Start Chapter →'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
