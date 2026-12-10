'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '../../../components/Navbar';
import { Footer } from '../../../components/Footer';
import { SHAPVisualizer } from '../../../components/SHAPVisualizer';
import { AccessibilityToolbar } from '../../../components/AccessibilityToolbar';
import { useAuth } from '../../../context/AuthContext';
import { apiClient } from '../../../lib/apiClient';
import {
  TrendingUp,
  Brain,
  ChevronLeft,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Headphones,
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

export default function StudentProgressPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [days, setDays] = useState<number>(30);
  const [analytics, setAnalytics] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const studentId = user?.studentId || user?.id;

  useEffect(() => {
    const load = async () => {
      if (authLoading) return;
      if (!isAuthenticated || !studentId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [res, fcRes] = await Promise.all([
          apiClient.getStudentAnalytics(studentId, days),
          apiClient.predictStudentPerformance(studentId).catch(() => null),
        ]);
        setAnalytics(res);
        setForecast(fcRes);
      } catch (err: any) {
        setError(err.message || 'Could not load student analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [authLoading, isAuthenticated, studentId, days]);

  const timelineData = analytics?.timelineData || [];
  const latestRec = analytics?.recommendations?.[0];
  const modalityBars = analytics?.summary
    ? [
        { modality: 'Audio + Text', accuracy: Math.round(analytics.summary.audioAccuracy || 0) },
        { modality: 'Text-Only', accuracy: Math.round(analytics.summary.textAccuracy || 0) },
      ]
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/student"
            className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Student Portal
          </Link>

          <div className="flex items-center gap-2">
            {[7, 30, 90].map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  days === d
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white dark:bg-navy-900 border-ivory-300 dark:border-navy-700'
                }`}
              >
                Last {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold tracking-tight">
            {analytics?.student?.name ? `${analytics.student.name}'s Learning Analytics` : 'Learning Progress & XAI Log'}
          </h1>
          <p className="text-xs text-slate-500">
            Real MongoDB telemetry from reading sessions, comprehension checks, and recommendation explanations.
          </p>
        </div>

        {!authLoading && !isAuthenticated && (
          <div className="editorial-card p-8 text-center space-y-3">
            <p className="text-sm font-semibold">Please sign in to inspect your personal reading progression.</p>
            <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold">
              Sign In
            </Link>
          </div>
        )}

        {loading && (
          <div className="editorial-card p-10 flex items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <span className="text-sm font-semibold">Querying reading & quiz telemetry...</span>
          </div>
        )}

        {error && (
          <div className="editorial-card p-5 border-red-300 bg-red-50 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {analytics && !loading && (
          <>
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 editorial-card p-6 space-y-4">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-brand-600" />
                  Attempt Correctness & Response Latency ({days}d)
                </h2>

                {timelineData.length > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timelineData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                        <XAxis dataKey="date" fontSize={11} />
                        <YAxis domain={[0, 100]} fontSize={11} />
                        <Tooltip />
                        <Line type="monotone" dataKey="isCorrect" stroke="#6D28D9" strokeWidth={2.5} name="Attempt Score %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-xs text-slate-500">
                    No quiz attempts recorded in the last {days} days.
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 editorial-card p-6 space-y-4">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-cyanInsight-500" />
                  Audio vs Text Accuracy
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={modalityBars}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                      <XAxis dataKey="modality" fontSize={11} />
                      <YAxis domain={[0, 100]} fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="accuracy" fill="#06B6D4" radius={[8, 8, 0, 0]} name="Accuracy %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Next-Session Trajectory Forecast (Model D) */}
            {forecast && (
              <div className="editorial-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-600" />
                    Next-Session Reading Trajectory Forecast (Model D)
                  </h2>
                  {forecast.available && forecast.trajectory_label && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-200">
                      {forecast.trajectory_label === 'IMPROVING_OUTLOOK'
                        ? 'Improving Outlook'
                        : forecast.trajectory_label === 'NEEDS_SCAFFOLDING'
                        ? 'Supportive Scaffolding Suggested'
                        : 'Steady Trajectory'}
                    </span>
                  )}
                </div>

                {forecast.available && forecast.predicted_next_accuracy !== null ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-display font-bold">
                          {forecast.predicted_next_accuracy}%
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            forecast.expected_delta >= 0
                              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200'
                              : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
                          }`}
                        >
                          {forecast.expected_delta >= 0 ? `+${forecast.expected_delta}%` : `${forecast.expected_delta}%`} vs current ({forecast.current_accuracy}%)
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Estimated next-session reading accuracy from your recent learning state. This statistical outlook is not a medical assessment.
                      </p>
                      {forecast.evaluation_summary && (
                        <p className="text-[11px] text-slate-500">
                          Chronological holdout metrics ({forecast.evaluation_summary.split_type}): MAE{' '}
                          {forecast.evaluation_summary.mae ?? '—'}%, RMSE {forecast.evaluation_summary.rmse ?? '—'}%
                          {forecast.evaluation_summary.contains_simulated_data
                            ? ' · Baseline trained on synthetic longitudinal trajectories'
                            : ''}
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-7 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                        Top Feature Drivers (SHAP Attribution)
                      </span>
                      {forecast.shapAvailable && forecast.shapValues ? (
                        <div className="space-y-1.5">
                          {Object.entries(forecast.shapValues)
                            .sort((a, b) => Math.abs(Number(b[1])) - Math.abs(Number(a[1])))
                            .slice(0, 4)
                            .map(([feature, val]) => (
                              <div
                                key={feature}
                                className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800 flex items-center justify-between text-xs"
                              >
                                <span className="font-mono">{feature}</span>
                                <span
                                  className={`font-bold ${
                                    Number(val) >= 0 ? 'text-sageProgress-600' : 'text-amber-600'
                                  }`}
                                >
                                  {Number(val) >= 0 ? `+${val}` : String(val)}
                                </span>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">SHAP driver details unavailable for this run.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Forecast unavailable ({forecast.reason || 'ML service offline'}). Current recorded accuracy: {forecast.current_accuracy ?? '—'}%.
                  </p>
                )}
              </div>
            )}

            {/* Active SHAP Recommendation */}
            {latestRec && (
              <div className="space-y-3">
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Brain className="w-5 h-5 text-brand-600" />
                  Latest Saved Explainable Recommendation
                </h2>
                <SHAPVisualizer
                  modality={latestRec.targetModality}
                  difficulty={latestRec.targetDifficulty}
                  pacing={latestRec.targetPacing}
                  confidence={latestRec.confidence}
                  engineType={latestRec.engineType}
                  explanation={latestRec.explanation || undefined}
                />
              </div>
            )}

            {/* Recent Reading Sessions Privacy Audit */}
            <div className="editorial-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">Recent Reading Studio Sessions</h2>
                <span className="text-[11px] text-sageProgress-600 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Raw audio upload always disabled
                </span>
              </div>

              {analytics.recentSessions?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-ivory-200 dark:border-navy-700 text-slate-500">
                        <th className="py-2 pr-4">Chapter</th>
                        <th className="py-2 pr-4">Modality</th>
                        <th className="py-2 pr-4">Oral Accuracy</th>
                        <th className="py-2 pr-4">WPM</th>
                        <th className="py-2 pr-4">Duration</th>
                        <th className="py-2">Audio Uploaded?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.recentSessions.map((s: any) => (
                        <tr key={s._id} className="border-b border-ivory-200/60 dark:border-navy-800">
                          <td className="py-2.5 pr-4 font-bold">{s.lessonId?.title || 'Chapter'}</td>
                          <td className="py-2.5 pr-4">{s.modalityUsed}</td>
                          <td className="py-2.5 pr-4">{typeof s.oralAccuracy === 'number' ? `${Math.round(s.oralAccuracy)}%` : '—'}</td>
                          <td className="py-2.5 pr-4">{s.wordsPerMinute ? Math.round(s.wordsPerMinute) : '—'}</td>
                          <td className="py-2.5 pr-4">{Math.round(s.durationSeconds || 0)}s</td>
                          <td className="py-2.5 font-semibold text-sageProgress-600">
                            {s.audioUploaded ? 'Yes' : 'No (On-device only)'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No reading studio sessions recorded in this timeframe.</p>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
