'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '../../../components/Navbar';
import { Footer } from '../../../components/Footer';
import { AccessibilityToolbar } from '../../../components/AccessibilityToolbar';
import { SHAPVisualizer } from '../../../components/SHAPVisualizer';
import { useAuth } from '../../../context/AuthContext';
import { apiClient } from '../../../lib/apiClient';
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  AlertCircle,
  Loader2,
  Volume2,
  ShieldCheck,
} from 'lucide-react';

const PASSAGE =
  'Leo walked quietly to the market through the dense green forest. High above, colorful birds sang soft melodies. Leo stopped near an ancient oak tree and noticed a small silver key nestled in the moss.';

const QUESTIONS = [
  {
    prompt: 'Where was Leo walking when he found the silver key?',
    options: [
      'To his friend’s house in town',
      'To the market through the forest',
      'To the school library',
      'Along the sandy riverbank',
    ],
    correctIndex: 1,
  },
  {
    prompt: 'Where was the small silver key resting?',
    options: [
      'Inside an empty wooden basket',
      'On a bright wooden bridge',
      'Nestled in the moss near an ancient oak tree',
      'On top of a mossy garden wall',
    ],
    correctIndex: 2,
  },
];

export default function OnboardingAssessmentPage() {
  const { user, isAuthenticated } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [stepStartMs, setStepStartMs] = useState<number>(Date.now());
  const [readingComfortScore, setReadingComfortScore] = useState<number>(75);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [errorClicks, setErrorClicks] = useState<number>(0);
  const [preferredAudio, setPreferredAudio] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);

  const studentId = user?.studentId || user?.id;

  const speakSample = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(PASSAGE);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const handleChooseOption = (qIdx: number, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    if (optIdx !== QUESTIONS[qIdx].correctIndex) {
      setErrorClicks((c) => c + 1);
    }
  };

  const handleSubmitAssessment = async () => {
    setSubmitError(null);
    if (!isAuthenticated || !studentId) {
      setSubmitError('Please sign in first so your assessment saves to MongoDB and initializes your LearnerState.');
      return;
    }

    setIsSubmitting(true);
    try {
      const elapsedMs = Math.max(1800, Math.min(30000, Math.round((Date.now() - stepStartMs) / QUESTIONS.length)));
      const correctCount = QUESTIONS.reduce(
        (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
        0
      );
      const comprehensionScore = Math.round((correctCount / QUESTIONS.length) * 100);
      const readingScore = Math.round(readingComfortScore * 0.7 + comprehensionScore * 0.3);

      const res = await apiClient.submitAssessment({
        studentId,
        readingScore,
        comprehensionScore,
        averageResponseTimeMs: preferredAudio ? Math.max(2500, elapsedMs) : elapsedMs,
        errorCount: errorClicks,
      });
      setResults(res);
      setStep(4);
    } catch (err: any) {
      setSubmitError(err.message || 'Could not submit baseline assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="text-center space-y-3">
          <span className="px-3.5 py-1 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200 text-xs font-bold uppercase tracking-wider">
            Baseline Adaptive Screening
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {step === 1 && 'Step 1: Reading Comfort Check'}
            {step === 2 && 'Step 2: Comprehension Questions'}
            {step === 3 && 'Step 3: Audio & Pace Preferences'}
            {step === 4 && 'Your Initial Learner Profile'}
          </h1>

          <div className="flex items-center justify-center gap-2 max-w-xs mx-auto pt-1">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full transition-all ${
                  s <= step ? 'bg-brand-600' : 'bg-ivory-300 dark:bg-navy-800'
                }`}
              />
            ))}
          </div>
        </div>

        {!isAuthenticated && (
          <div className="editorial-card p-5 border-amber-300 bg-amber-50 dark:bg-amber-950/30 flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-amber-900 dark:text-amber-200">
              Sign in before finishing Step 3 to save your assessment to MongoDB and compute SHAP recommendations.
            </span>
            <Link href="/login" className="px-4 py-2 rounded-xl bg-brand-600 text-white font-bold shrink-0">
              Sign In
            </Link>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="editorial-card p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-ivory-200 dark:border-navy-700 pb-4">
              <span className="text-xs font-semibold text-slate-500">Read or listen to the short passage</span>
              <button
                type="button"
                onClick={speakSample}
                className="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-200 text-xs font-bold flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" /> Read Aloud
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-lexend leading-loose text-base">
              {PASSAGE}
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold block">
                How comfortable was decoding these words?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Challenging (Prefer Support)', val: 55 },
                  { label: 'Comfortable', val: 76 },
                  { label: 'Very Easy', val: 92 },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.label}
                    onClick={() => setReadingComfortScore(opt.val)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all ${
                      readingComfortScore === opt.val
                        ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                        : 'bg-ivory-50 dark:bg-navy-800 border-ivory-300 dark:border-navy-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setStepStartMs(Date.now());
                  setStep(2);
                }}
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-2"
              >
                Continue to Comprehension
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="editorial-card p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-ivory-200 dark:border-navy-700 pb-4">
              <span className="text-xs font-semibold text-slate-500">Comprehension Check ({QUESTIONS.length} items)</span>
              <span className="text-xs font-bold text-brand-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Response pace measured
              </span>
            </div>

            <div className="space-y-6">
              {QUESTIONS.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3">
                  <h3 className="text-sm font-bold">
                    {qIdx + 1}. {q.prompt}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => (
                      <button
                        type="button"
                        key={optIdx}
                        onClick={() => handleChooseOption(qIdx, optIdx)}
                        className={`p-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all ${
                          answers[qIdx] === optIdx
                            ? 'bg-brand-50 dark:bg-brand-900/30 border-brand-600 text-brand-900 dark:text-brand-100'
                            : 'bg-ivory-50 dark:bg-navy-800 border-ivory-300 dark:border-navy-700'
                        }`}
                      >
                        <span>{opt}</span>
                        {answers[qIdx] === optIdx && <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                disabled={Object.keys(answers).length < QUESTIONS.length}
                onClick={() => setStep(3)}
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="editorial-card p-8 space-y-6 text-center">
            <h3 className="font-display text-2xl font-bold">
              How do you learn most comfortably?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              This calibrates your initial multimodal presentation while our XGBoost model adapts continuously from your real quiz and reading fluency sessions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
              <button
                type="button"
                onClick={() => setPreferredAudio(true)}
                className={`p-5 rounded-2xl border text-left space-y-1 transition-all ${
                  preferredAudio
                    ? 'bg-brand-600 text-white border-brand-600 shadow-lg'
                    : 'bg-ivory-50 dark:bg-navy-800 border-ivory-300 dark:border-navy-700'
                }`}
              >
                <div className="font-bold text-sm">Audio + Word Highlighting</div>
                <div className={`text-xs ${preferredAudio ? 'text-brand-100' : 'text-slate-500'}`}>
                  Listen along with synchronized word tracking
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPreferredAudio(false)}
                className={`p-5 rounded-2xl border text-left space-y-1 transition-all ${
                  !preferredAudio
                    ? 'bg-brand-600 text-white border-brand-600 shadow-lg'
                    : 'bg-ivory-50 dark:bg-navy-800 border-ivory-300 dark:border-navy-700'
                }`}
              >
                <div className="font-bold text-sm">Clean Dyslexia-Friendly Text</div>
                <div className={`text-xs ${!preferredAudio ? 'text-brand-100' : 'text-slate-500'}`}>
                  Distraction-free visual reading with adjustable spacing
                </div>
              </button>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-300 text-red-700 dark:text-red-300 text-xs flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-3 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitAssessment}
                className="px-7 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 shadow-lg"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Baseline & Generate Recommendation
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: REAL RESULTS & SHAP */}
        {step === 4 && results && (
          <div className="space-y-6">
            <div className="editorial-card p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory-200 dark:border-navy-700 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-sageProgress-600">
                    Saved to MongoDB LearnerState
                  </span>
                  <h2 className="font-display text-2xl font-bold mt-1">
                    Recommended Starting Path: {results.recommendedDifficulty} · {String(results.recommendedModality).replace('_', ' + ')}
                  </h2>
                </div>
                <Link
                  href="/student"
                  className="px-5 py-3 rounded-xl bg-brand-600 text-white text-xs font-bold flex items-center gap-2 shrink-0"
                >
                  Open Student Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800">
                  <div className="text-xs text-slate-500">Reading Score</div>
                  <div className="text-2xl font-display font-bold">{results.readingAccuracy}%</div>
                </div>
                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800">
                  <div className="text-xs text-slate-500">Comprehension</div>
                  <div className="text-2xl font-display font-bold">{results.comprehensionScore}%</div>
                </div>
                <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800">
                  <div className="text-xs text-slate-500">Avg Latency</div>
                  <div className="text-2xl font-display font-bold">
                    {(results.averageResponseTimeMs / 1000).toFixed(1)}s
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 text-xs flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <span>{results.disclaimer}</span>
              </div>
            </div>

            {results.recommendation && (
              <SHAPVisualizer
                modality={results.recommendation.modality}
                difficulty={results.recommendation.difficulty}
                pacing={results.recommendation.pacing}
                confidence={results.recommendation.confidence}
                engineType={results.recommendation.engineType}
                explanation={results.recommendation.explanation}
              />
            )}
          </div>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
