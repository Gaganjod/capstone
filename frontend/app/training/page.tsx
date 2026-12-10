'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../lib/apiClient';
import {
  Cpu,
  Database,
  Play,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCcw,
  ArrowUpCircle,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';

export default function MLOpsTrainingDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [health, setHealth] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [runs, setRuns] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Training Config Form
  const [mlTask, setMlTask] = useState<string>('MODALITY_CLASSIFICATION');
  const [modelType, setModelType] = useState<string>('xgboost');
  const [nSamples, setNSamples] = useState<number>(300);
  const [seed, setSeed] = useState<number>(42);
  const [submittingTrain, setSubmittingTrain] = useState(false);

  // Dataset Registration Modal
  const [showDsForm, setShowDsForm] = useState(false);
  const [dsForm, setDsForm] = useState({
    name: '',
    sourceName: '',
    sourceUrl: 'https://',
    license: 'MIT / CC BY 4.0',
    permittedUsage: 'Research & non-diagnostic educational benchmarking',
    mlTask: 'READABILITY_REGRESSION',
    recordCount: 100,
    storagePath: 'ml-service/data/external/custom.csv',
  });

  const canManageMLOps =
    user?.role === 'RESEARCHER' || user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const canTrainAndPromote =
    user?.role === 'RESEARCHER' || user?.role === 'ADMIN';

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [h, m, v] = await Promise.all([
        apiClient.getMLHealth(),
        apiClient.getMLMetrics(),
        apiClient.getModelVersions(),
      ]);
      setHealth(h);
      setMetrics(m);
      setVersions(Array.isArray(v) ? v : []);

      if (isAuthenticated && canManageMLOps) {
        const [ds, r] = await Promise.all([
          apiClient.getDatasets(),
          apiClient.getTrainingRuns(),
        ]);
        setDatasets(Array.isArray(ds) ? ds : []);
        setRuns(Array.isArray(r) ? r : []);
      }
    } catch (err: any) {
      setError(err.message || 'Could not query MLOps service status.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, canManageMLOps]);

  useEffect(() => {
    if (!authLoading) loadAll();
  }, [authLoading, loadAll]);

  // Auto-poll when a training job is QUEUED or RUNNING
  useEffect(() => {
    const hasActiveRun = runs.some((r) => r.status === 'QUEUED' || r.status === 'RUNNING');
    if (!hasActiveRun) return;
    const t = setInterval(loadAll, 2500);
    return () => clearInterval(t);
  }, [runs, loadAll]);

  const handleQueueTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingTrain(true);
    setError(null);
    try {
      await apiClient.trainModel({ mlTask, modelType, nSamples, seed });
      await loadAll();
    } catch (err: any) {
      setError(err.message || 'Training launch failed');
    } finally {
      setSubmittingTrain(false);
    }
  };

  const handleSyncAndTrain = async () => {
    setSubmittingTrain(true);
    setError(null);
    try {
      await apiClient.syncAndTrain();
      await loadAll();
    } catch (err: any) {
      setError(err.message || 'Live cohort sync failed');
    } finally {
      setSubmittingTrain(false);
    }
  };

  const handleVersionAction = async (id: string, action: 'promote' | 'rollback') => {
    try {
      if (action === 'promote') await apiClient.promoteVersion(id);
      else await apiClient.rollbackVersion(id);
      await loadAll();
    } catch (err: any) {
      setError(err.message || `Version ${action} failed`);
    }
  };

  const handleRegisterDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.registerDataset({
        ...dsForm,
        featureSchema: ['text', 'score', 'participantId'],
        participantCount: 0,
        isSimulated: false,
      });
      setShowDsForm(false);
      await loadAll();
    } catch (err: any) {
      setError(err.message || 'Dataset registration failed');
    }
  };

  const activeMetric = metrics?.mongoMetrics || {};

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              Reproducible MLOps & Dataset Provenance
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-0.5">
              ML Model Training & Versioning Console
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                health?.status === 'ok' || health?.status === 'healthy'
                  ? 'bg-sageProgress-50 dark:bg-sageProgress-900/30 border-sageProgress-400 text-sageProgress-700 dark:text-sageProgress-300'
                  : 'bg-amber-50 dark:bg-amber-900/30 border-amber-400 text-amber-800 dark:text-amber-200'
              }`}
            >
              FastAPI ML Service: {health?.status || 'Checking...'}
            </span>
            <button
              type="button"
              onClick={loadAll}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="editorial-card p-4 border-red-300 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!isAuthenticated && (
          <div className="editorial-card p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-navy-950 to-brand-900 text-white">
            <div className="text-xs space-y-1">
              <div className="font-bold text-sm">Sign in as Researcher or Admin to launch training & promote versions</div>
              <p className="text-ivory-200/80">Public model version metadata and evaluation metrics remain readable below.</p>
            </div>
            <Link href="/login" className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold">
              Sign In
            </Link>
          </div>
        )}

        {/* Active Production Model Metrics */}
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">Active Version</span>
            <span className="font-display text-lg font-bold">
              {metrics?.activeMongoVersion?.versionTag || 'N/A'}
            </span>
          </div>
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">Accuracy</span>
            <span className="font-display text-lg font-bold">
              {activeMetric.accuracy != null ? `${Math.round(activeMetric.accuracy * 100)}%` : '—'}
            </span>
          </div>
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">Macro F1</span>
            <span className="font-display text-lg font-bold">
              {activeMetric.f1Macro != null ? activeMetric.f1Macro.toFixed(3) : '—'}
            </span>
          </div>
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">ROC-AUC</span>
            <span className="font-display text-lg font-bold">
              {activeMetric.rocAuc != null ? activeMetric.rocAuc.toFixed(3) : '—'}
            </span>
          </div>
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">CV Mean ± Std</span>
            <span className="font-display text-lg font-bold">
              {activeMetric.cvMean != null
                ? `${Math.round(activeMetric.cvMean * 100)}% (±${Math.round((activeMetric.cvStd || 0) * 100)}%)`
                : '—'}
            </span>
          </div>
          <div className="editorial-card p-4">
            <span className="text-[11px] font-bold text-slate-500 block">RMSE / R² (Reg.)</span>
            <span className="font-display text-lg font-bold">
              {activeMetric.rmse != null ? `${activeMetric.rmse.toFixed(2)} / ${activeMetric.r2?.toFixed(2) ?? '—'}` : '—'}
            </span>
          </div>
        </section>

        {/* Asynchronous Training Launchpad + Dataset Registry */}
        {canManageMLOps && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Training Form */}
            <form onSubmit={handleQueueTraining} className="lg:col-span-5 editorial-card p-6 space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Play className="w-4 h-4 text-brand-600" />
                Queue Async Training Job
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">ML Task</label>
                  <select
                    value={mlTask}
                    onChange={(e) => setMlTask(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
                  >
                    <option value="MODALITY_CLASSIFICATION">Model B: Learning Modality Classification</option>
                    <option value="READABILITY_REGRESSION">Model A: CLEAR Corpus Readability Regression</option>
                    <option value="DIFFICULTY_CLASSIFICATION">Model C: Lesson Difficulty Recommendation</option>
                    <option value="PERFORMANCE_PREDICTION">Model D: Temporal Performance Prediction</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Model Architecture</label>
                  <select
                    value={modelType}
                    onChange={(e) => setModelType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
                  >
                    <option value="xgboost">XGBoost (with SHAP TreeExplainer)</option>
                    <option value="gbc">Gradient Boosting</option>
                    <option value="random_forest">Random Forest</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Sample Cap</label>
                    <input
                      type="number"
                      min={50}
                      max={10000}
                      value={nSamples}
                      onChange={(e) => setNSamples(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Random Seed</label>
                    <input
                      type="number"
                      min={0}
                      value={seed}
                      onChange={(e) => setSeed(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!canTrainAndPromote || submittingTrain}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {submittingTrain && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Start Async Training
                </button>
                <button
                  type="button"
                  disabled={submittingTrain}
                  onClick={handleSyncAndTrain}
                  className="py-2.5 px-4 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold hover:bg-ivory-200 dark:hover:bg-navy-800"
                >
                  Sync MongoDB Cohort & Train
                </button>
              </div>
            </form>

            {/* Dataset Provenance Registry */}
            <div className="lg:col-span-7 editorial-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyanInsight-500" />
                  Validated Dataset Provenance Registry ({datasets.length})
                </h2>
                {canTrainAndPromote && (
                  <button
                    type="button"
                    onClick={() => setShowDsForm(!showDsForm)}
                    className="text-xs font-bold text-brand-600 flex items-center gap-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Register Dataset
                  </button>
                )}
              </div>

              {showDsForm && (
                <form onSubmit={handleRegisterDataset} className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    required
                    placeholder="Dataset Name"
                    value={dsForm.name}
                    onChange={(e) => setDsForm({ ...dsForm, name: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                  />
                  <input
                    required
                    placeholder="Source Organization"
                    value={dsForm.sourceName}
                    onChange={(e) => setDsForm({ ...dsForm, sourceName: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                  />
                  <input
                    required
                    placeholder="License (e.g. CC BY 4.0)"
                    value={dsForm.license}
                    onChange={(e) => setDsForm({ ...dsForm, license: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                  />
                  <input
                    required
                    placeholder="Storage Path"
                    value={dsForm.storagePath}
                    onChange={(e) => setDsForm({ ...dsForm, storagePath: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700"
                  />
                  <button type="submit" className="sm:col-span-2 py-2 rounded-xl bg-brand-600 text-white font-bold">
                    Save Validated Dataset
                  </button>
                </form>
              )}

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {datasets.map((ds: any) => (
                  <div key={ds._id} className="p-3.5 rounded-2xl bg-ivory-100 dark:bg-navy-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-bold flex items-center gap-2">
                        {ds.name}
                        <span className="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 text-[10px] font-bold">
                          {ds.mlTask}
                        </span>
                        {ds.isSimulated && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Simulated
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Source: {ds.sourceName} · License: {ds.license} · Records: {ds.recordCount}
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-sageProgress-600 shrink-0">
                      {ds.validationStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Model Versions & Rollback Table */}
        <section className="editorial-card p-6 space-y-4">
          <h2 className="font-bold text-base">Model Version Registry & Rollback Controls</h2>
          {loading ? (
            <div className="py-8 flex items-center justify-center text-slate-500 text-xs gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading model registry...
            </div>
          ) : versions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6">No model versions persisted in MongoDB yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-ivory-200 dark:border-navy-700 text-slate-500">
                    <th className="py-2 pr-4">Version Tag</th>
                    <th className="py-2 pr-4">ML Task</th>
                    <th className="py-2 pr-4">Backend</th>
                    <th className="py-2 pr-4">Metric Summary</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map((v: any) => (
                    <tr key={v.id} className="border-b border-ivory-200/60 dark:border-navy-800">
                      <td className="py-3 pr-4 font-mono font-bold">{v.versionTag}</td>
                      <td className="py-3 pr-4">{v.mlTask}</td>
                      <td className="py-3 pr-4 uppercase">{v.modelType}</td>
                      <td className="py-3 pr-4">
                        {v.metrics?.accuracy != null
                          ? `Acc ${Math.round(v.metrics.accuracy * 100)}% · F1 ${v.metrics.f1Macro?.toFixed(2) ?? '—'}`
                          : v.metrics?.rmse != null
                          ? `RMSE ${v.metrics.rmse.toFixed(2)} · R² ${v.metrics.r2?.toFixed(2) ?? '—'}`
                          : 'Seeded baseline'}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            v.isActive
                              ? 'bg-sageProgress-100 text-sageProgress-800'
                              : 'bg-ivory-200 text-slate-600'
                          }`}
                        >
                          {v.deploymentStatus}
                        </span>
                      </td>
                      <td className="py-3 flex gap-2">
                        {canTrainAndPromote && !v.isActive && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleVersionAction(v.id, 'promote')}
                              className="px-2.5 py-1 rounded-lg bg-brand-600 text-white font-bold flex items-center gap-1"
                            >
                              <ArrowUpCircle className="w-3 h-3" /> Promote
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVersionAction(v.id, 'rollback')}
                              className="px-2.5 py-1 rounded-lg border border-ivory-300 dark:border-navy-700 font-bold flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" /> Rollback
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Async Training Runs History */}
        {canManageMLOps && runs.length > 0 && (
          <section className="editorial-card p-6 space-y-4">
            <h2 className="font-bold text-base">Background Training Job Queue</h2>
            <div className="space-y-2 text-xs">
              {runs.slice(0, 8).map((run: any) => (
                <div
                  key={run._id}
                  className="p-3.5 rounded-xl bg-ivory-100 dark:bg-navy-800 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold">{run.mlTask}</span> · {run.modelType} · Dataset:{' '}
                    {run.datasetId?.name || 'Cohort'}
                    {run.errorMessage && (
                      <span className="block text-red-600 font-semibold mt-0.5">{run.errorMessage}</span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] flex items-center gap-1 ${
                      run.status === 'COMPLETED'
                        ? 'bg-sageProgress-100 text-sageProgress-800'
                        : run.status === 'FAILED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-brand-100 text-brand-700'
                    }`}
                  >
                    {run.status === 'COMPLETED' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : run.status === 'FAILED' ? (
                      <XCircle className="w-3 h-3" />
                    ) : (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    )}
                    {run.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
