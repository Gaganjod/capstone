'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { SHAPVisualizer } from '../../components/SHAPVisualizer';
import { useAuth } from '../../context/AuthContext';
import { apiClient, getStoredTokens } from '../../lib/apiClient';
import {
  Users,
  TrendingUp,
  Headphones,
  AlertTriangle,
  Download,
  PlusCircle,
  Loader2,
  AlertCircle,
  BookOpen,
  ShieldAlert,
  Brain,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export default function TeacherDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [days, setDays] = useState<number>(30);
  const [dashboard, setDashboard] = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [supportOnly, setSupportOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  // Lesson Authoring Form
  const [showLessonModal, setShowLessonModal] = useState<boolean>(false);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    summary: '',
    content: '',
    difficulty: 'MEDIUM',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 0,
    explanation: '',
  });
  const [savingLesson, setSavingLesson] = useState(false);
  const [lessonMsg, setLessonMsg] = useState<string | null>(null);
  const [readabilityCheck, setReadabilityCheck] = useState<any>(null);
  const [checkingReadability, setCheckingReadability] = useState(false);
  const [studentForecast, setStudentForecast] = useState<any>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  const isAuthorizedRole =
    user?.role === 'TEACHER' || user?.role === 'ADMIN';

  const loadDashboard = useCallback(async () => {
    if (authLoading) return;
    if (!isAuthenticated || !isAuthorizedRole) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getTeacherDashboard(days);
      setDashboard(res);
      if (Array.isArray(res?.roster) && res.roster.length > 0 && !selectedStudent) {
        setSelectedStudent(res.roster[0]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load teacher cohort dashboard.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAuthorizedRole, days, selectedStudent]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const sid = selectedStudent?.studentId;
    if (!sid || !isAuthenticated || !isAuthorizedRole) {
      setStudentForecast(null);
      return;
    }
    let cancelled = false;
    setLoadingForecast(true);
    apiClient
      .predictStudentPerformance(sid)
      .then((res) => {
        if (!cancelled) setStudentForecast(res);
      })
      .catch(() => {
        if (!cancelled) setStudentForecast(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingForecast(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedStudent?.studentId, isAuthenticated, isAuthorizedRole]);

  const handleAnalyzeReadability = async () => {
    const text = lessonForm.content.trim();
    if (text.length < 20) {
      setLessonMsg('Enter at least 20 characters of reading passage text before running Model A readability.');
      return;
    }
    setCheckingReadability(true);
    setLessonMsg(null);
    try {
      const res = await apiClient.predictReadability(text);
      setReadabilityCheck(res);
    } catch (err: any) {
      setLessonMsg(err.message || 'Could not evaluate passage readability.');
    } finally {
      setCheckingReadability(false);
    }
  };

  const handleExportReport = async (format: 'csv' | 'json') => {
    setExporting(true);
    try {
      const { token } = getStoredTokens();
      const res = await fetch(`/api/v1/teachers/export?days=${days}&format=${format}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`Export failed with HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `adaptlearn-classroom-report-${days}d.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLesson(true);
    setLessonMsg(null);
    try {
      const questions = lessonForm.questionText.trim()
        ? [
            {
              questionText: lessonForm.questionText.trim(),
              options: [
                lessonForm.optionA || 'Option A',
                lessonForm.optionB || 'Option B',
                lessonForm.optionC || 'Option C',
                lessonForm.optionD || 'Option D',
              ],
              correctAnswer: Number(lessonForm.correctAnswer),
              explanation: lessonForm.explanation || 'Grounded in key chapter events.',
              difficulty: lessonForm.difficulty,
            },
          ]
        : undefined;

      await apiClient.createLesson({
        title: lessonForm.title,
        summary: lessonForm.summary,
        content: lessonForm.content,
        difficulty: lessonForm.difficulty,
        questions,
      });

      setLessonMsg('Chapter published to MongoDB lessons collection!');
      setShowLessonModal(false);
      setReadabilityCheck(null);
      setLessonForm({
        title: '',
        summary: '',
        content: '',
        difficulty: 'MEDIUM',
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 0,
        explanation: '',
      });
    } catch (err: any) {
      setLessonMsg(err.message || 'Could not publish chapter');
    } finally {
      setSavingLesson(false);
    }
  };

  const roster = (dashboard?.roster || []).filter((r: any) =>
    supportOnly ? r.needsSupport : true
  );

  const modalityChartData = (dashboard?.roster || []).slice(0, 8).map((r: any) => ({
    name: (r.name || 'Student').split(' ')[0],
    Audio: Math.round(r.audioPerformance || 0),
    Text: Math.round(r.textPerformance || 0),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Role Access Guard */}
        {!authLoading && (!isAuthenticated || !isAuthorizedRole) && (
          <div className="editorial-card p-10 text-center space-y-4 max-w-xl mx-auto my-8">
            <ShieldAlert className="w-10 h-10 text-brand-600 mx-auto" />
            <h1 className="font-display text-2xl font-bold">Educator Authorization Required</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Individual student reading telemetry and classroom intervention flags are protected by role-based access control. Sign in with a Teacher or Admin account to inspect your cohort.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/login" className="px-6 py-3 rounded-xl bg-brand-600 text-white text-xs font-bold">
                Sign In (Teacher Demo Available)
              </Link>
              <Link href="/" className="px-5 py-3 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold">
                Return Home
              </Link>
            </div>
          </div>
        )}

        {isAuthenticated && isAuthorizedRole && (
          <>
            {/* Top Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Educator Analytics & Interventions
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-0.5">
                  Classroom Reading Intelligence
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[7, 30, 90].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDays(d)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                      days === d
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white dark:bg-navy-900 border-ivory-300 dark:border-navy-700'
                    }`}
                  >
                    {d}d
                  </button>
                ))}

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExportReport('csv')}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-brand-600" />
                  Export CSV
                </button>

                <button
                  type="button"
                  onClick={() => setShowLessonModal(!showLessonModal)}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  New Curriculum Chapter
                </button>
              </div>
            </div>

            {lessonMsg && (
              <div className="p-4 rounded-2xl bg-sageProgress-50 dark:bg-sageProgress-900/30 border border-sageProgress-400 text-xs font-bold text-sageProgress-700 dark:text-sageProgress-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {lessonMsg}
              </div>
            )}

            {/* Lesson Authoring Drawer */}
            {showLessonModal && (
              <form onSubmit={handleCreateLesson} className="editorial-card p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-ivory-200 dark:border-navy-700 pb-3">
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-brand-600" />
                    Publish Classroom Chapter to MongoDB
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowLessonModal(false)}
                    className="text-xs font-bold text-slate-500"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="md:col-span-2">
                    <label className="font-bold block mb-1">Chapter Title *</label>
                    <input
                      required
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      placeholder="e.g., How Coral Reefs Protect Coastlines"
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Difficulty Tier</label>
                    <select
                      value={lessonForm.difficulty}
                      onChange={(e) => setLessonForm({ ...lessonForm, difficulty: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
                    >
                      <option value="EASY">EASY</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HARD">HARD</option>
                    </select>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="font-bold block mb-1">Short Summary *</label>
                  <input
                    required
                    value={lessonForm.summary}
                    onChange={(e) => setLessonForm({ ...lessonForm, summary: e.target.value })}
                    placeholder="Concise one-sentence summary shown on student chapter cards."
                    className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700"
                  />
                </div>

                <div className="text-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-bold block">Reading Passage *</label>
                    <button
                      type="button"
                      onClick={handleAnalyzeReadability}
                      disabled={checkingReadability || lessonForm.content.trim().length < 20}
                      className="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-700 text-brand-700 dark:text-brand-200 font-bold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {checkingReadability ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      Analyze CLEAR Readability (Model A)
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={lessonForm.content}
                    onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                    placeholder="Write clear paragraphs for dyslexia-first reading..."
                    className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700"
                  />

                  {readabilityCheck && (
                    <div className="p-3.5 rounded-2xl bg-brand-50/70 dark:bg-navy-800 border border-brand-200 dark:border-navy-700 space-y-2">
                      {readabilityCheck.available && readabilityCheck.predicted_bt_easiness !== null ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-bold text-navy-900 dark:text-ivory-100">
                              <span>CLEAR BT Easiness: {readabilityCheck.predicted_bt_easiness}</span>
                              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-navy-900 border border-brand-200 text-brand-700 dark:text-brand-300 text-[10px]">
                                Suggested Tier: {readabilityCheck.suggested_difficulty}
                              </span>
                            </div>
                            {readabilityCheck.suggested_difficulty && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLessonForm({
                                    ...lessonForm,
                                    difficulty: readabilityCheck.suggested_difficulty,
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg bg-brand-600 text-white text-[11px] font-bold"
                              >
                                Apply Tier ({readabilityCheck.suggested_difficulty})
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                            <span>Words: {readabilityCheck.extracted_features?.word_count ?? '—'}</span>
                            <span>Avg Sentence Len: {readabilityCheck.extracted_features?.avg_sentence_length ?? '—'}</span>
                            <span>Syllables/Word: {readabilityCheck.extracted_features?.syllables_per_word ?? '—'}</span>
                            <span>FK Intrinsic Grade: {readabilityCheck.extracted_features?.fk_grade_intrinsic ?? '—'}</span>
                          </div>
                        </>
                      ) : (
                        <p className="text-[11px] text-amber-700 dark:text-amber-300">
                          Readability estimation unavailable: {readabilityCheck.reason || 'ML service offline'}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 space-y-3 text-xs">
                  <span className="font-bold block text-brand-600">Optional Comprehension Question</span>
                  <input
                    value={lessonForm.questionText}
                    onChange={(e) => setLessonForm({ ...lessonForm, questionText: e.target.value })}
                    placeholder="Question prompt..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={lessonForm.optionA}
                      onChange={(e) => setLessonForm({ ...lessonForm, optionA: e.target.value })}
                      placeholder="Option 1"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                    />
                    <input
                      value={lessonForm.optionB}
                      onChange={(e) => setLessonForm({ ...lessonForm, optionB: e.target.value })}
                      placeholder="Option 2"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                    />
                    <input
                      value={lessonForm.optionC}
                      onChange={(e) => setLessonForm({ ...lessonForm, optionC: e.target.value })}
                      placeholder="Option 3"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                    />
                    <input
                      value={lessonForm.optionD}
                      onChange={(e) => setLessonForm({ ...lessonForm, optionD: e.target.value })}
                      placeholder="Option 4"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingLesson}
                    className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
                  >
                    {savingLesson ? 'Publishing...' : 'Publish Chapter'}
                  </button>
                </div>
              </form>
            )}

            {loading && (
              <div className="editorial-card p-10 flex items-center justify-center gap-3 text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
                <span className="text-sm font-semibold">Aggregating classroom MongoDB telemetry...</span>
              </div>
            )}

            {error && (
              <div className="editorial-card p-5 border-red-300 bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {dashboard && !loading && (
              <>
                {/* Class KPI Summary Cards */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="editorial-card p-5 space-y-1">
                    <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
                      Enrolled Learners <Users className="w-4 h-4 text-brand-600" />
                    </div>
                    <div className="text-3xl font-display font-bold">{dashboard.summary.totalStudents}</div>
                    <p className="text-xs text-slate-500">{dashboard.summary.totalAttempts} quiz attempts ({days}d)</p>
                  </div>

                  <div className="editorial-card p-5 space-y-1">
                    <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
                      Mean Reading Accuracy <TrendingUp className="w-4 h-4 text-sageProgress-500" />
                    </div>
                    <div className="text-3xl font-display font-bold">{dashboard.summary.avgReadingAccuracy}%</div>
                    <p className="text-xs text-slate-500">{dashboard.summary.totalReadingSessions} reading sessions</p>
                  </div>

                  <div className="editorial-card p-5 space-y-1">
                    <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
                      Audio-Support Gain <Headphones className="w-4 h-4 text-cyanInsight-500" />
                    </div>
                    <div className="text-3xl font-display font-bold">
                      {dashboard.summary.avgModalityBoost >= 0 ? '+' : ''}
                      {dashboard.summary.avgModalityBoost}%
                    </div>
                    <p className="text-xs text-slate-500">Audio vs Text-Only mean difference</p>
                  </div>

                  <div className="editorial-card p-5 space-y-1">
                    <div className="text-xs font-semibold text-slate-500 flex items-center justify-between">
                      Students Needing Support <AlertTriangle className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="text-3xl font-display font-bold text-amber-600">
                      {dashboard.summary.studentsNeedingSupport}
                    </div>
                    <p className="text-xs text-slate-500">Accuracy &lt; 60%, high errors, or declining</p>
                  </div>
                </section>

                {/* Meaningful Analytics Charts */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 editorial-card p-6 space-y-4">
                    <div>
                      <h2 className="font-bold text-base">Class Comprehension Accuracy Timeline ({days}d)</h2>
                      <p className="text-[11px] text-slate-500">
                        Daily mean correctness (%) aggregated from live student quiz attempts.
                      </p>
                    </div>
                    {dashboard.classTimeline?.length > 0 ? (
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={dashboard.classTimeline}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                            <XAxis dataKey="date" fontSize={11} />
                            <YAxis domain={[0, 100]} fontSize={11} />
                            <Tooltip />
                            <Line type="monotone" dataKey="accuracy" stroke="#6D28D9" strokeWidth={2.5} name="Accuracy %" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-64 flex items-center justify-center text-xs text-slate-500">
                        No timestamped attempts recorded during the last {days} days.
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 editorial-card p-6 space-y-4">
                    <div>
                      <h2 className="font-bold text-base">Modality Effectiveness by Student</h2>
                      <p className="text-[11px] text-slate-500">
                        Audio-supported accuracy vs Text-only accuracy across active roster.
                      </p>
                    </div>
                    {modalityChartData.length > 0 ? (
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={modalityChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                            <XAxis dataKey="name" fontSize={11} />
                            <YAxis domain={[0, 100]} fontSize={11} />
                            <Tooltip />
                            <Bar dataKey="Audio" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Text" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-64 flex items-center justify-center text-xs text-slate-500">
                        No student cohort telemetry available yet.
                      </div>
                    )}
                  </div>
                </section>

                {/* Roster + Selected Student SHAP Inspector */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 editorial-card p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-bold text-base">Student Roster ({roster.length})</h2>
                      <button
                        type="button"
                        onClick={() => setSupportOnly(!supportOnly)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                          supportOnly
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'border-ivory-300 dark:border-navy-700'
                        }`}
                      >
                        {supportOnly ? 'Showing Needs Support Only' : 'Filter: Needs Support'}
                      </button>
                    </div>

                    {roster.length === 0 ? (
                      <p className="text-xs text-slate-500 py-6 text-center">No matching student profiles found.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="border-b border-ivory-200 dark:border-navy-700 text-slate-500">
                              <th className="py-2 pr-3">Learner</th>
                              <th className="py-2 pr-3">Accuracy</th>
                              <th className="py-2 pr-3">Comp.</th>
                              <th className="py-2 pr-3">Level</th>
                              <th className="py-2 pr-3">Modality</th>
                              <th className="py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {roster.map((r: any) => {
                              const isSel = selectedStudent?.studentId === r.studentId;
                              return (
                                <tr
                                  key={r.studentId}
                                  onClick={() => setSelectedStudent(r)}
                                  className={`cursor-pointer border-b border-ivory-200/60 dark:border-navy-800 transition-colors ${
                                    isSel ? 'bg-brand-50 dark:bg-brand-900/20' : 'hover:bg-ivory-100 dark:hover:bg-navy-800/50'
                                  }`}
                                >
                                  <td className="py-2.5 pr-3 font-bold">
                                    {r.name}
                                    <span className="block text-[10px] font-normal text-slate-500">
                                      {r.gradeLevel}
                                    </span>
                                  </td>
                                  <td className="py-2.5 pr-3 font-semibold">{Math.round(r.readingAccuracy)}%</td>
                                  <td className="py-2.5 pr-3">{Math.round(r.comprehensionScore)}%</td>
                                  <td className="py-2.5 pr-3">{r.currentDifficulty}</td>
                                  <td className="py-2.5 pr-3">{String(r.preferredModality).replace('_', '+')}</td>
                                  <td className="py-2.5">
                                    {r.needsSupport ? (
                                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 text-[10px] font-bold">
                                        Support
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 text-[10px] font-bold">
                                        {r.trend}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <h2 className="font-bold text-base flex items-center gap-2">
                      <Brain className="w-4 h-4 text-brand-600" />
                      {selectedStudent ? `${selectedStudent.name} · Recommendation Audit` : 'Select a Student'}
                    </h2>

                    {selectedStudent?.latestRecommendation ? (
                      <SHAPVisualizer
                        modality={selectedStudent.latestRecommendation.modality}
                        difficulty={selectedStudent.latestRecommendation.difficulty}
                        pacing={selectedStudent.latestRecommendation.pacing}
                        confidence={selectedStudent.latestRecommendation.confidence}
                        engineType={selectedStudent.latestRecommendation.engineType}
                        explanation={selectedStudent.latestRecommendation.explanation || undefined}
                      />
                    ) : (
                      <div className="editorial-card p-6 text-xs text-slate-500">
                        Select a student row to inspect their active adaptive recommendation and SHAP explanation.
                      </div>
                    )}

                    {selectedStudent && (
                      <div className="editorial-card p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold flex items-center gap-1.5 text-brand-700 dark:text-brand-300">
                            <Sparkles className="w-3.5 h-3.5" />
                            Model D · Next-Session Trajectory Forecast
                          </span>
                          {studentForecast?.available && studentForecast.trajectory_label && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-ivory-200 dark:bg-navy-800">
                              {String(studentForecast.trajectory_label).replace(/_/g, ' ')}
                            </span>
                          )}
                        </div>

                        {loadingForecast ? (
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Running chronological forecast...
                          </div>
                        ) : studentForecast?.available && studentForecast.predicted_next_accuracy !== null ? (
                          <div className="space-y-2.5 text-xs">
                            <div className="flex items-baseline justify-between">
                              <div>
                                <div className="text-2xl font-display font-bold">
                                  {studentForecast.predicted_next_accuracy}%
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Current reading accuracy: {studentForecast.current_accuracy}% (Expected Δ{' '}
                                  {studentForecast.expected_delta >= 0 ? `+${studentForecast.expected_delta}` : studentForecast.expected_delta}%)
                                </div>
                              </div>
                            </div>

                            {studentForecast.shapAvailable && studentForecast.shapValues && (
                              <div className="space-y-1 pt-2 border-t border-ivory-200 dark:border-navy-700">
                                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                                  Top Model D Drivers (SHAP)
                                </span>
                                {Object.entries(studentForecast.shapValues)
                                  .sort((a, b) => Math.abs(Number(b[1])) - Math.abs(Number(a[1])))
                                  .slice(0, 3)
                                  .map(([feat, val]) => (
                                    <div key={feat} className="flex items-center justify-between text-[11px]">
                                      <span className="font-mono text-slate-600 dark:text-slate-300">{feat}</span>
                                      <span className={Number(val) >= 0 ? 'font-bold text-sageProgress-600' : 'font-bold text-amber-600'}>
                                        {Number(val) >= 0 ? `+${val}` : String(val)}
                                      </span>
                                    </div>
                                  ))}
                              </div>
                            )}

                            {studentForecast.evaluation_summary && (
                              <p className="text-[10px] text-slate-500 leading-relaxed">
                                Eval ({studentForecast.evaluation_summary.split_type}): MAE {studentForecast.evaluation_summary.mae ?? '—'}%, RMSE {studentForecast.evaluation_summary.rmse ?? '—'}%
                                {studentForecast.evaluation_summary.contains_simulated_data ? ' · Synthetic trajectory baseline' : ''}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {studentForecast?.reason || 'Forecast unavailable while ML service is offline.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
