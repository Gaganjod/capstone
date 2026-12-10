'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { SHAPVisualizer } from '../../components/SHAPVisualizer';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../lib/apiClient';
import {
  Sparkles,
  BookOpen,
  Award,
  Flame,
  Target,
  Clock,
  ArrowRight,
  Brain,
  TrendingUp,
  Headphones,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Download,
  Sliders,
  PlusCircle,
  LogIn,
} from 'lucide-react';

export default function StudentPortalPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [overview, setOverview] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ALL');
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interactive states
  const [goalMinutes, setGoalMinutes] = useState<number>(20);
  const [weeklyGoal, setWeeklyGoal] = useState<number>(4);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalSavedMsg, setGoalSavedMsg] = useState<string | null>(null);

  // Dynamic AI chapter generator
  const [topicInput, setTopicInput] = useState('');
  const [generatingChapter, setGeneratingChapter] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Consent & privacy controls
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const studentId = user?.studentId || user?.id;

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lessonsRes, coursesRes] = await Promise.all([
        apiClient.getLessons('limit=50'),
        apiClient.getCourses(1, 20).catch(() => ({ data: [] })),
      ]);
      const lessonList = Array.isArray(lessonsRes?.data) ? lessonsRes.data : [];
      setLessons(lessonList);
      setCourses(Array.isArray(coursesRes?.data) ? coursesRes.data : []);

      if (studentId) {
        const ov = await apiClient.getStudentOverview(studentId);
        setOverview(ov);
        if (ov?.student?.dailyGoalMinutes) setGoalMinutes(ov.student.dailyGoalMinutes);
        if (ov?.student?.weeklyChapterGoal) setWeeklyGoal(ov.student.weeklyChapterGoal);
      } else {
        setOverview(null);
      }
    } catch (err: any) {
      setError(err.message || 'Could not load student portal data.');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    if (!authLoading) {
      loadDashboard();
    }
  }, [authLoading, loadDashboard]);

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    setSavingGoal(true);
    setGoalSavedMsg(null);
    try {
      await apiClient.updateGoals(studentId, {
        dailyGoalMinutes: goalMinutes,
        weeklyChapterGoal: weeklyGoal,
      });
      setGoalSavedMsg('Goals updated');
      await loadDashboard();
    } catch (err: any) {
      setGoalSavedMsg(err.message || 'Failed to update goals');
    } finally {
      setSavingGoal(false);
    }
  };

  const handleGenerateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !studentId) {
      setGenError('Please sign in first to generate personalized AI chapters.');
      return;
    }
    setGeneratingChapter(true);
    setGenError(null);
    try {
      const difficulty =
        overview?.recommendation?.difficulty ||
        overview?.learnerState?.currentDifficulty ||
        'MEDIUM';
      const chapterNumber = lessons.length + 1;
      await apiClient.generateChapter({
        topic: topicInput.trim() || undefined,
        difficulty,
        chapterNumber,
        studentId,
      });
      setTopicInput('');
      await loadDashboard();
    } catch (err: any) {
      setGenError(err.message || 'Failed to generate chapter');
    } finally {
      setGeneratingChapter(false);
    }
  };

  const handleToggleConsent = async (field: 'speechRecognitionConsent' | 'researchConsentOptIn', val: boolean) => {
    try {
      await apiClient.updateConsent({ [field]: val });
      await loadDashboard();
    } catch (err: any) {
      setExportStatus(err.message);
    }
  };

  const handleExportMyData = async () => {
    try {
      const data = await apiClient.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `adaptlearn-my-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus('Your personal learning data JSON has been downloaded.');
    } catch (err: any) {
      setExportStatus(err.message || 'Export failed');
    }
  };

  const student = overview?.student;
  const learnerState = overview?.learnerState;
  const recommendation = overview?.recommendation;
  const recommendedLesson = overview?.recommendedLesson;
  const completedIds = new Set<string>(overview?.completedLessonIds || []);

  const recLessonId = recommendedLesson
    ? String(recommendedLesson.id || recommendedLesson._id || recommendedLesson.slug)
    : lessons[0]?.id || 'lesson-1';

  const dailyPct = student?.dailyGoalMinutes
    ? Math.min(100, Math.round(((student.todayMinutesCompleted || 0) / student.dailyGoalMinutes) * 100))
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Unauthenticated Welcome Banner */}
        {!authLoading && !isAuthenticated && (
          <div className="editorial-card p-6 sm:p-8 bg-gradient-to-r from-navy-950 to-brand-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-200 border border-brand-400/30 text-[11px] font-bold uppercase tracking-wider">
                Student Workspace Preview
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Sign in to unlock your personalized learning plan
              </h1>
              <p className="text-sm text-ivory-200/80 leading-relaxed">
                Public chapters are open below for preview. Sign in with your student account or use the quick demo student login to persist reading sessions, streaks, and SHAP-explained recommendations in MongoDB.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/login"
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold flex items-center gap-2 shadow-lg"
              >
                <LogIn className="w-4 h-4" />
                Sign In as Student
              </Link>
              <Link
                href="/register"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold border border-white/20"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}

        {/* Personalized Hero & Next Lesson Banner */}
        {isAuthenticated && student && (
          <section className="editorial-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200 text-xs font-bold">
                  {student.gradeLevel || 'Personalized Track'}
                </span>
                <span className="px-3 py-1 rounded-full bg-sageProgress-50 dark:bg-sageProgress-900/30 text-sageProgress-700 dark:text-sageProgress-300 text-xs font-bold flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  {student.currentStreakDays || 0}-Day Streak
                </span>
                {recommendation?.modality && (
                  <span className="px-3 py-1 rounded-full bg-cyanInsight-50 dark:bg-cyanInsight-900/30 text-cyanInsight-700 dark:text-cyanInsight-300 text-xs font-bold flex items-center gap-1">
                    <Headphones className="w-3.5 h-3.5" />
                    Recommended: {String(recommendation.modality).replace('_', ' + ')}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Welcome back, {student.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {recommendedLesson
                  ? `Your next recommended chapter is "${recommendedLesson.title}" (${recommendedLesson.difficulty} level), adapted to your recent ${Math.round(learnerState?.readingAccuracy ?? 70)}% reading accuracy.`
                  : 'Choose a chapter below or start your initial reading assessment.'}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/student/learn/${recLessonId}`}
                  className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all"
                >
                  Continue Recommended Chapter
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/student/assessment"
                  className="px-5 py-3 rounded-xl bg-ivory-200 dark:bg-navy-800 hover:bg-ivory-300 text-navy-900 dark:text-ivory-100 text-xs sm:text-sm font-bold flex items-center gap-2 border border-ivory-300 dark:border-navy-700"
                >
                  Retake Baseline Assessment
                </Link>
                <Link
                  href="/student/progress"
                  className="px-5 py-3 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-ivory-200 dark:hover:bg-navy-800"
                >
                  <TrendingUp className="w-4 h-4 text-brand-600" />
                  Progress & Analytics
                </Link>
                <Link
                  href="/student/preferences"
                  className="px-5 py-3 rounded-xl bg-[#ECA5B5]/40 hover:bg-[#ECA5B5]/65 text-[#17233D] dark:text-[#FFFDF8] text-xs sm:text-sm font-bold border border-[#17233D]/15"
                >
                  Reading Comfort
                </Link>
              </div>
            </div>

            {/* Daily Goal Progress Ring Summary */}
            <div className="p-5 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 min-w-[250px] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-brand-600" />
                  Daily Reading Goal
                </span>
                <span className="text-xs font-extrabold text-brand-600">{dailyPct}%</span>
              </div>
              <div className="text-2xl font-display font-bold">
                {student.todayMinutesCompleted || 0} <span className="text-sm font-normal text-slate-500">/ {student.dailyGoalMinutes || 20} min</span>
              </div>
              <div className="h-2.5 rounded-full bg-ivory-300 dark:bg-navy-950 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-600 to-sageProgress-500 rounded-full transition-all"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Completed chapters: {completedIds.size} of {lessons.length}
              </p>
            </div>
          </section>
        )}

        {/* Loading & Error */}
        {loading && (
          <div className="editorial-card p-10 flex items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <span className="text-sm font-semibold">Loading adaptive workspace from MongoDB...</span>
          </div>
        )}

        {error && (
          <div className="editorial-card p-5 border-red-300 bg-red-50 dark:bg-red-950/30 flex items-center gap-3 text-red-700 dark:text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Calm Personalized Reading Rhythm (No cold SaaS boxes) */}
        {isAuthenticated && learnerState && (
          <section className="editorial-card px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="text-[#4E5573] dark:text-slate-400 block">Reading Accuracy</span>
                <strong className="font-display text-lg text-[#14172A] dark:text-[#F7F5F0]">
                  {Math.round(learnerState.readingAccuracy)}% · {learnerState.recentPerformanceTrend}
                </strong>
              </div>
              <div className="h-7 w-px bg-[#E2DDD2] dark:bg-[#23294E] hidden sm:block" />
              <div>
                <span className="text-[#4E5573] dark:text-slate-400 block">Preferred Mode</span>
                <strong className="font-display text-lg text-[#7655E8]">
                  {String(learnerState.preferredModality).replace('_', ' + ')}
                </strong>
              </div>
              <div className="h-7 w-px bg-[#E2DDD2] dark:bg-[#23294E] hidden sm:block" />
              <div>
                <span className="text-[#4E5573] dark:text-slate-400 block">Audio Comprehension Boost</span>
                <strong className="font-display text-lg text-[#486FE8]">
                  {Math.round(learnerState.audioPerformance - learnerState.textPerformance) >= 0 ? '+' : ''}
                  {Math.round(learnerState.audioPerformance - learnerState.textPerformance)}%
                </strong>
              </div>
              <div className="h-7 w-px bg-[#E2DDD2] dark:bg-[#23294E] hidden sm:block" />
              <div>
                <span className="text-[#4E5573] dark:text-slate-400 block">Sessions Completed</span>
                <strong className="font-display text-lg">{learnerState.readingSessionCount || 0}</strong>
              </div>
            </div>
            <Link
              href="/student/progress"
              className="text-xs font-semibold text-[#7655E8] hover:underline flex items-center gap-1"
            >
              <TrendingUp className="w-3.5 h-3.5" /> View Full Learning History
            </Link>
          </section>
        )}

        {/* Course Library Filter Pills */}
        {courses.length > 0 && (
          <section className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSelectedCourseId('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                selectedCourseId === 'ALL'
                  ? 'bg-[#14172A] dark:bg-[#7655E8] text-white border-transparent'
                  : 'bg-white dark:bg-[#171B36] border-[#E2DDD2] dark:border-[#23294E]'
              }`}
            >
              All Courses ({lessons.length})
            </button>
            {courses.map((c: any) => {
              const cid = String(c.id || c._id);
              return (
                <button
                  type="button"
                  key={cid}
                  onClick={() => setSelectedCourseId(cid)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    selectedCourseId === cid
                      ? 'bg-[#7655E8] text-white border-[#7655E8]'
                      : 'bg-white dark:bg-[#171B36] border-[#E2DDD2] dark:border-[#23294E]'
                  }`}
                >
                  {c.title}
                </button>
              );
            })}
          </section>
        )}

        {/* Chapters Catalog + AI Chapter Generator */}
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Adaptive Curriculum Library
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
                Interactive Reading Chapters
              </h2>
            </div>

            <form onSubmit={handleGenerateChapter} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Topic (e.g., Ocean Bioluminescence)..."
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 text-xs w-64 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <button
                type="submit"
                disabled={generatingChapter}
                className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
              >
                {generatingChapter ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <PlusCircle className="w-4 h-4" />
                )}
                New AI Chapter
              </button>
            </form>
          </div>

          {genError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 dark:bg-red-950/30 p-3 rounded-xl">
              {genError}
            </p>
          )}

          {!loading && lessons.length === 0 ? (
            <div className="editorial-card p-10 text-center text-sm text-slate-500">
              No chapters found in database. Create a new AI chapter above to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {lessons
                .filter((lesson) =>
                  selectedCourseId === 'ALL'
                    ? true
                    : String(lesson.course?.id || lesson.courseId?._id || lesson.courseId) === selectedCourseId
                )
                .map((lesson) => {
                const lId = String(lesson.id || lesson._id || lesson.slug);
                const isDone = completedIds.has(lId) || completedIds.has(String(lesson._id));
                const isRec =
                  recommendedLesson &&
                  (String(recommendedLesson._id) === lId || String(recommendedLesson.id) === lId);

                return (
                  <div
                    key={lId}
                    className={`editorial-card p-6 flex flex-col justify-between gap-4 ${
                      isRec ? 'ring-2 ring-brand-500' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            lesson.difficulty === 'EASY'
                              ? 'bg-sageProgress-50 text-sageProgress-700 dark:bg-sageProgress-900/30 dark:text-sageProgress-300'
                              : lesson.difficulty === 'HARD'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                              : 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                          }`}
                        >
                          {lesson.difficulty}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {lesson.isAIGenerated && (
                            <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-[10px] font-bold flex items-center gap-1">
                              <Sparkles className="w-3 h-3" /> AI
                            </span>
                          )}
                          {isDone && (
                            <span className="px-2 py-0.5 rounded-full bg-sageProgress-100 text-sageProgress-700 text-[10px] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Done
                            </span>
                          )}
                          {isRec && (
                            <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                              Best Match
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-display text-lg font-bold leading-snug">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-ivory-200 dark:border-navy-700">
                      <span className="text-[11px] text-slate-500 font-medium">
                        {lesson.estimatedMinutes || 5} min · {lesson.questions?.length || 0} questions
                      </span>
                      <Link
                        href={`/student/learn/${lId}`}
                        className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-brand-600 hover:bg-brand-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        Open Studio
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom 3-Column Section: SHAP Explanation + Goals & Badges + Recent Activity */}
        {isAuthenticated && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Explainable Recommendation */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Brain className="w-5 h-5 text-brand-600" />
                  Why Your Learning Path Looks This Way
                </h2>
                <Link href="/student/progress" className="text-xs font-bold text-brand-600 hover:underline">
                  Full History →
                </Link>
              </div>
              <SHAPVisualizer
                modality={recommendation?.modality || learnerState?.preferredModality || 'AUDIO_TEXT'}
                difficulty={recommendation?.difficulty || learnerState?.currentDifficulty || 'MEDIUM'}
                pacing={recommendation?.pacing || learnerState?.pacingMode || 'STANDARD'}
                confidence={recommendation?.confidence ?? 0.85}
                engineType={recommendation?.engineType || 'ML_ADAPTIVE'}
                explanation={recommendation?.explanation || undefined}
              />
            </div>

            {/* Right column: Goals, Achievements, Recent Sessions & Privacy */}
            <div className="lg:col-span-5 space-y-6">
              {/* Goal Customization */}
              <form onSubmit={handleSaveGoals} className="editorial-card p-6 space-y-4">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-brand-600" />
                  My Learning Targets
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      Daily Goal (min)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={goalMinutes}
                      onChange={(e) => setGoalMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      Weekly Chapters
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={weeklyGoal}
                      onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 text-xs font-bold"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-sageProgress-600 font-semibold">{goalSavedMsg}</span>
                  <button
                    type="submit"
                    disabled={savingGoal}
                    className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-700 disabled:opacity-60"
                  >
                    {savingGoal ? 'Saving...' : 'Save Targets'}
                  </button>
                </div>
              </form>

              {/* Achievements */}
              <div className="editorial-card p-6 space-y-3">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  Earned Achievements
                </h3>
                {student?.achievements && student.achievements.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {student.achievements.map((ach: any, i: number) => (
                      <span
                        key={ach.code || i}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700 text-xs font-bold"
                      >
                        ★ {ach.title}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Complete your first reading session or comprehension check to unlock badges.
                  </p>
                )}
              </div>

              {/* Recent Activity */}
              <div className="editorial-card p-6 space-y-3">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyanInsight-500" />
                  Recent Reading Activity
                </h3>
                {overview?.recentSessions?.length > 0 ? (
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {overview.recentSessions.slice(0, 5).map((sess: any) => (
                      <div
                        key={sess._id}
                        className="p-3 rounded-xl bg-ivory-100 dark:bg-navy-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold">{sess.lessonId?.title || 'Chapter Session'}</div>
                          <div className="text-[11px] text-slate-500">
                            {sess.modalityUsed} · {Math.round(sess.durationSeconds || 0)}s
                          </div>
                        </div>
                        {typeof sess.oralAccuracy === 'number' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-sageProgress-100 text-sageProgress-700 font-bold text-[11px]">
                            {Math.round(sess.oralAccuracy)}% oral
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No reading sessions logged yet.</p>
                )}
              </div>

              {/* Privacy & Consent Controls */}
              <div className="editorial-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-sageProgress-500" />
                    Data Ethics & Consent
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowPrivacyModal(!showPrivacyModal)}
                    className="text-xs font-bold text-brand-600 hover:underline"
                  >
                    {showPrivacyModal ? 'Hide' : 'Manage'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  AdaptLearn AI never diagnoses medical dyslexia and never uploads raw child voice recordings.
                </p>

                {showPrivacyModal && (
                  <div className="pt-2 border-t border-ivory-200 dark:border-navy-700 space-y-3 text-xs">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>Browser Speech Recognition Consent</span>
                      <input
                        type="checkbox"
                        checked={Boolean(student?.speechRecognitionConsent)}
                        onChange={(e) => handleToggleConsent('speechRecognitionConsent', e.target.checked)}
                        className="w-4 h-4 accent-brand-600"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>Anonymized Research Opt-In</span>
                      <input
                        type="checkbox"
                        checked={Boolean(student?.researchConsentOptIn)}
                        onChange={(e) => handleToggleConsent('researchConsentOptIn', e.target.checked)}
                        className="w-4 h-4 accent-brand-600"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleExportMyData}
                      className="w-full py-2 rounded-xl border border-ivory-300 dark:border-navy-700 font-bold flex items-center justify-center gap-1.5 hover:bg-ivory-200 dark:hover:bg-navy-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export My Learning Data (JSON)
                    </button>
                    {exportStatus && (
                      <p className="text-[11px] text-brand-600 font-semibold">{exportStatus}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
