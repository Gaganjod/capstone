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
  FlaskConical,
  Download,
  Loader2,
  AlertCircle,
  Brain,
  BarChart3,
  PlusCircle,
  ShieldCheck,
  Info,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function ResearchBenchmarksPage() {
  const { user, isAuthenticated } = useAuth();
  const [includeDemo, setIncludeDemo] = useState<boolean>(true);
  const [data, setData] = useState<any>(null);
  const [liveSummary, setLiveSummary] = useState<any>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [probeText, setProbeText] = useState<string>(
    'The solar system includes eight planets orbiting the Sun, each moving along a distinct path shaped by gravity and orbital velocity.'
  );
  const [probeResult, setProbeResult] = useState<any>(null);
  const [probingReadability, setProbingReadability] = useState<boolean>(false);
  const [cohortStudents, setCohortStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedEngine, setSelectedEngine] = useState<'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE'>('ML_ADAPTIVE');
  const [liveSHAP, setLiveSHAP] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Experiment Form
  const [showExpForm, setShowExpForm] = useState(false);
  const [expForm, setExpForm] = useState({
    name: '',
    hypothesis: '',
    description: '',
  });
  const [creatingExp, setCreatingExp] = useState(false);

  const canResearchActions =
    user?.role === 'RESEARCHER' || user?.role === 'ADMIN';

  const loadResearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [expRes, liveRes, verRes] = await Promise.all([
        apiClient.getExperimentsComparison(includeDemo),
        includeDemo ? apiClient.getExperimentsComparison(false).catch(() => null) : Promise.resolve(null),
        apiClient.getModelVersions().catch(() => []),
      ]);
      setData(expRes);
      setLiveSummary(includeDemo ? liveRes : expRes);
      setVersions(Array.isArray(verRes) ? verRes : []);

      if (canResearchActions) {
        try {
          const stRes = await apiClient.getStudentsList(1, 20);
          const list = Array.isArray(stRes?.data) ? stRes.data : [];
          setCohortStudents(list);
          if (list.length > 0 && !selectedStudentId) {
            setSelectedStudentId(list[0].id);
          }
        } catch {}
      }
    } catch (err: any) {
      setError(err.message || 'Could not load experiment data.');
    } finally {
      setLoading(false);
    }
  }, [includeDemo, canResearchActions, selectedStudentId]);

  useEffect(() => {
    loadResearch();
  }, [loadResearch]);

  useEffect(() => {
    if (!selectedStudentId) return;
    apiClient
      .getRecommendation(selectedStudentId, selectedEngine)
      .then((rec) => setLiveSHAP(rec))
      .catch(() => {});
  }, [selectedStudentId, selectedEngine]);

  const handleExportAnonymized = async () => {
    try {
      const exported = await apiClient.exportResearchDataset(includeDemo);
      const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `adaptlearn-anonymized-research-${includeDemo ? 'with-demo' : 'live-only'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || 'Only Researcher/Admin accounts can export cohort datasets.');
    }
  };

  const handleCreateExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingExp(true);
    try {
      await apiClient.createExperiment({
        ...expForm,
        enginesCompared: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      });
      setExpForm({ name: '', hypothesis: '', description: '' });
      setShowExpForm(false);
      await loadResearch();
    } catch (err: any) {
      setError(err.message || 'Failed to register experiment');
    } finally {
      setCreatingExp(false);
    }
  };

  const handleRunReadabilityProbe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (probeText.trim().length < 20) {
      setError('Enter at least 20 characters to run a Model A CLEAR readability probe.');
      return;
    }
    setProbingReadability(true);
    setError(null);
    try {
      const res = await apiClient.predictReadability(probeText.trim());
      setProbeResult(res);
    } catch (err: any) {
      setError(err.message || 'Sign in or check ML service connection to run Model A readability probes.');
    } finally {
      setProbingReadability(false);
    }
  };

  const chartData = (data?.comparison || []).map((c: any) => ({
    engine: c.engineType.replace('_', ' '),
    learningGain: c.avgLearningGain,
    accuracyDelta: c.avgAccuracyDelta,
    comprehensionDelta: c.avgComprehensionDelta,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              Controlled Adaptation Research Studio
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Explainable AI & Strategy Comparison
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIncludeDemo(!includeDemo)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                includeDemo
                  ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-400 text-amber-800 dark:text-amber-200'
                  : 'bg-sageProgress-50 dark:bg-sageProgress-900/30 border-sageProgress-400 text-sageProgress-800 dark:text-sageProgress-200'
              }`}
            >
              {includeDemo ? 'Mode: Including Seeded Demo Sessions' : 'Mode: Live Study Sessions Only'}
            </button>

            {canResearchActions && (
              <>
                <button
                  type="button"
                  onClick={() => setShowExpForm(!showExpForm)}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Configure Experiment
                </button>
                <button
                  type="button"
                  onClick={handleExportAnonymized}
                  className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-navy-800 text-white text-xs font-bold flex items-center gap-1.5 border border-navy-700"
                >
                  <Download className="w-3.5 h-3.5" /> Export Anonymized JSON
                </button>
              </>
            )}
          </div>
        </div>

        {/* Scientific Integrity Notice & Live/Demo Breakdown */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200 font-bold">
            Live Consented Sessions (isDemoData: false): {liveSummary?.totalSessions ?? 0}
          </span>
          {includeDemo && data && (
            <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 font-bold">
              Seeded Demo Sessions: {Math.max(0, (data.totalSessions ?? 0) - (liveSummary?.totalSessions ?? 0))}
            </span>
          )}
        </div>

        {data?.containsDemoData && includeDemo && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-xs flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Demonstration Cohort Included:</strong> Some sessions below carry <code>isDemoData: true</code> for platform illustration. Toggle &ldquo;Live Study Sessions Only&rdquo; above to filter exclusively to consenting live participant records.
            </div>
          </div>
        )}

        {/* Configure Experiment Modal */}
        {showExpForm && canResearchActions && (
          <form onSubmit={handleCreateExperiment} className="editorial-card p-6 space-y-4">
            <h2 className="font-bold text-base">Register New Controlled Experiment</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Experiment Title</label>
                <input
                  required
                  value={expForm.name}
                  onChange={(e) => setExpForm({ ...expForm, name: e.target.value })}
                  placeholder="e.g., Bimodal Audio Gain on Elementary Passages"
                  className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Hypothesis</label>
                <input
                  required
                  value={expForm.hypothesis}
                  onChange={(e) => setExpForm({ ...expForm, hypothesis: e.target.value })}
                  placeholder="e.g., ML_ADAPTIVE yields higher comprehension delta than static baseline"
                  className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700"
                />
              </div>
            </div>
            <textarea
              required
              rows={2}
              value={expForm.description}
              onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
              placeholder="Protocol description and exclusion criteria..."
              className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExpForm(false)}
                className="px-4 py-2 rounded-xl border border-ivory-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingExp}
                className="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
              >
                {creatingExp ? 'Saving...' : 'Create Experiment'}
              </button>
            </div>
          </form>
        )}

        {loading && (
          <div className="editorial-card p-10 flex items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <span className="text-sm font-semibold">Running MongoDB cohort aggregations & Welch t-test...</span>
          </div>
        )}

        {error && (
          <div className="editorial-card p-5 border-red-300 bg-red-50 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {data && !loading && (
          <>
            {/* 3 Engine Comparison Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(data.comparison || []).map((c: any) => (
                <div key={c.engineType} className="editorial-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      {c.engineType.replace('_', ' ')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-ivory-200 dark:bg-navy-800">
                      n = {c.sessionCount} {c.isDemoData ? '· Demo' : ''}
                    </span>
                  </div>
                  <div className="text-3xl font-display font-bold">
                    +{c.avgLearningGain}% <span className="text-xs font-normal text-slate-500">learning gain</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-ivory-200 dark:border-navy-700">
                    <div>
                      <span className="text-slate-500 block">Accuracy Δ</span>
                      <span className="font-bold">+{c.avgAccuracyDelta}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Comp. Δ</span>
                      <span className="font-bold">+{c.avgComprehensionDelta}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            {/* Chart + Welch t-test Statistical Evaluation */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 editorial-card p-6 space-y-4">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-brand-600" />
                  Adaptation Strategy Outcome Comparison
                </h2>
                {data.totalSessions > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                        <XAxis dataKey="engine" fontSize={11} />
                        <YAxis fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="learningGain" fill="#6D28D9" name="Avg Learning Gain %" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="accuracyDelta" fill="#06B6D4" name="Accuracy Delta %" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="comprehensionDelta" fill="#10B981" name="Comprehension Delta %" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-xs text-slate-500">
                    No live non-demo experiment sessions logged yet.
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 editorial-card p-6 space-y-4">
                <h2 className="font-bold text-base">Statistical Significance (Welch t-test)</h2>
                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 space-y-1">
                  <span className="text-[11px] font-bold uppercase text-slate-500">
                    ML_ADAPTIVE vs NON_ADAPTIVE
                  </span>
                  <div className="text-2xl font-display font-bold">
                    {data.statisticalTest?.tStat !== null ? `t = ${data.statisticalTest?.tStat}` : 'N/A'}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {data.statisticalTest?.note}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold block">Model Versions Audited ({versions.length})</span>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
                    {versions.slice(0, 4).map((v: any) => (
                      <div key={v.id} className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800 flex items-center justify-between">
                        <div>
                          <div className="font-bold">{v.versionTag}</div>
                          <div className="text-[10px] text-slate-500">{v.mlTask}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${v.isActive ? 'bg-sageProgress-100 text-sageProgress-800' : 'bg-ivory-200 text-slate-600'}`}>
                          {v.deploymentStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Live Individual SHAP Waterfall Inspector */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                    <Brain className="w-5 h-5 text-brand-600" />
                    Per-Learner SHAP Explainability Inspector
                  </h2>
                  <p className="text-xs text-slate-500">
                    Inspect individual anonymized learners (Research Consent opt-in enforced at API layer).
                  </p>
                </div>

                {canResearchActions && cohortStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-2 text-xs">
                    <select
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 font-bold"
                    >
                      {cohortStudents.map((s: any) => (
                        <option key={s.id} value={s.id}>
                          {s.anonymizedResearchId || s.name || s.id} ({s.gradeLevel})
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedEngine}
                      onChange={(e) => setSelectedEngine(e.target.value as any)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 font-bold"
                    >
                      <option value="ML_ADAPTIVE">ML_ADAPTIVE (XGBoost + SHAP)</option>
                      <option value="RULE_BASED">RULE_BASED (Heuristic)</option>
                      <option value="NON_ADAPTIVE">NON_ADAPTIVE (Baseline)</option>
                    </select>
                  </div>
                ) : !isAuthenticated ? (
                  <Link href="/login" className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">
                    Sign In as Researcher to Inspect Cohort Profiles
                  </Link>
                ) : null}
              </div>

              {liveSHAP ? (
                <SHAPVisualizer
                  modality={liveSHAP.modality}
                  difficulty={liveSHAP.difficulty}
                  pacing={liveSHAP.pacing}
                  confidence={liveSHAP.confidence}
                  engineType={liveSHAP.engineType}
                  explanation={liveSHAP.explanation}
                />
              ) : (
                <div className="editorial-card p-6 text-xs text-slate-500 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sageProgress-500" />
                  Sign in with a Researcher or Admin account to run live SHAP probes on anonymized opted-in learners.
                </div>
              )}
            </section>

            {/* Model A — Live CLEAR Readability Estimator & Feature Attribution */}
            <section className="editorial-card p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-600" />
                  Model A · CLEAR Readability Estimator & SHAP Probe
                </h2>
                <p className="text-xs text-slate-500">
                  Evaluate any reading passage with the CLEAR Corpus (4,724 passages) BT_easiness regression model (authenticated endpoint).
                </p>
              </div>

              {isAuthenticated ? (
                <form onSubmit={handleRunReadabilityProbe} className="space-y-3">
                  <textarea
                    rows={3}
                    value={probeText}
                    onChange={(e) => setProbeText(e.target.value)}
                    placeholder="Paste reading passage text (min 20 chars)..."
                    className="w-full px-3 py-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 text-xs"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={probingReadability || probeText.trim().length < 20}
                      className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {probingReadability ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      Analyze with CLEAR Model A
                    </button>
                    {probeResult?.model_version && (
                      <span className="text-[11px] font-mono text-slate-500">
                        Active artifact: {probeResult.model_version}
                      </span>
                    )}
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 text-xs flex items-center justify-between gap-3">
                  <span className="text-slate-600 dark:text-slate-300">
                    Sign in to test live passage scoring against the CLEAR Model A endpoint.
                  </span>
                  <Link href="/login" className="px-3 py-1.5 rounded-xl bg-brand-600 text-white font-bold shrink-0">
                    Sign In
                  </Link>
                </div>
              )}

              {probeResult && (
                probeResult.available ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-ivory-200 dark:border-navy-700">
                    <div className="lg:col-span-5 space-y-2 text-xs">
                      <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Predicted CLEAR BT Easiness</span>
                        <div className="text-3xl font-display font-bold">{probeResult.predicted_bt_easiness}</div>
                        <div className="font-bold text-brand-600">
                          Suggested Difficulty Tier: {probeResult.suggested_difficulty}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800">
                          <span className="text-slate-500 block">Avg Sentence Len</span>
                          <span className="font-bold">{probeResult.extracted_features?.avg_sentence_length ?? '—'}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800">
                          <span className="text-slate-500 block">Syllables / Word</span>
                          <span className="font-bold">{probeResult.extracted_features?.syllables_per_word ?? '—'}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800">
                          <span className="text-slate-500 block">FK Intrinsic Grade</span>
                          <span className="font-bold">{probeResult.extracted_features?.fk_grade_intrinsic ?? '—'}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-ivory-100 dark:bg-navy-800">
                          <span className="text-slate-500 block">Word Count</span>
                          <span className="font-bold">{probeResult.extracted_features?.word_count ?? '—'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-1.5 text-xs">
                      <span className="text-[11px] font-bold uppercase text-slate-500 block">
                        Top Readability Feature Attributions (SHAP)
                      </span>
                      {probeResult.shapAvailable && probeResult.shapValues ? (
                        Object.entries(probeResult.shapValues)
                          .sort((a, b) => Math.abs(Number(b[1])) - Math.abs(Number(a[1])))
                          .slice(0, 6)
                          .map(([feat, val]) => (
                            <div key={feat} className="p-2 rounded-xl bg-ivory-100 dark:bg-navy-800 flex items-center justify-between">
                              <span className="font-mono text-[11px]">{feat}</span>
                              <span className={`font-bold ${Number(val) >= 0 ? 'text-sageProgress-600' : 'text-amber-600'}`}>
                                {Number(val) >= 0 ? `+${val}` : String(val)}
                              </span>
                            </div>
                          ))
                      ) : (
                        <p className="text-slate-500">SHAP values unavailable for this readability regressor.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Readability service unavailable: {probeResult.reason || 'ML service offline'}
                  </p>
                )
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
