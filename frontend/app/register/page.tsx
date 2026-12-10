'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail, User, ShieldCheck, AlertCircle } from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { useAuth } from '../../context/AuthContext';
import { ClerkSignUpCard } from '../../components/auth/ClerkAuthBridge';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [age, setAge] = useState<number>(11);
  const [dyslexiaSeverity, setDyslexiaSeverity] = useState<'MILD' | 'MODERATE' | 'SEVERE'>('MODERATE');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianVerified, setGuardianVerified] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [speechConsent, setSpeechConsent] = useState(false);
  const [researchConsent, setResearchConsent] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const needsGuardian = role === 'STUDENT' && age < 13;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!consentAccepted) {
      setError('Explicit platform privacy consent is required.');
      return;
    }
    if (needsGuardian && (!guardianEmail || !guardianVerified)) {
      setError('Parent/guardian email and guardian consent confirmation are required for learners under 13.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await register({
        name,
        email,
        password,
        role,
        age,
        dyslexiaSeverity,
        consentAccepted,
        guardianEmail: needsGuardian ? guardianEmail : undefined,
        guardianConsentVerified: needsGuardian ? guardianVerified : true,
        speechRecognitionConsent: speechConsent,
        researchConsentOptIn: researchConsent,
      });

      if (user.role === 'TEACHER') {
        router.push('/teacher');
      } else {
        router.push('/student/assessment');
      }
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please verify your details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg w-full space-y-6">
          <div className="text-center space-y-2">
            <BrandMark className="w-12 h-12 mx-auto" />
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Create Your Account
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Consent-first onboarding for learners and educators
            </p>
          </div>

          <div className="editorial-card p-8 space-y-6">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 p-1 bg-ivory-200 dark:bg-navy-800 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setRole('STUDENT');
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('adaptlearn_clerk_pending_role', 'STUDENT');
                  }
                }}
                className={`py-2 rounded-lg transition-all ${
                  role === 'STUDENT'
                    ? 'bg-white dark:bg-navy-900 text-brand-700 dark:text-brand-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                I am a Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('TEACHER');
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('adaptlearn_clerk_pending_role', 'TEACHER');
                  }
                }}
                className={`py-2 rounded-lg transition-all ${
                  role === 'TEACHER'
                    ? 'bg-white dark:bg-navy-900 text-brand-700 dark:text-brand-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                I am an Educator
              </button>
            </div>

            <div className="space-y-2 pb-4 border-b border-ivory-300 dark:border-navy-700">
              <span className="text-xs font-bold block">Quick Social / Email Registration via Clerk</span>
              <ClerkSignUpCard />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="learner@example.edu"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Password (min 6 chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs"
                  />
                </div>
              </div>

              {role === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">Learner Age</label>
                    <input
                      type="number"
                      min={5}
                      max={99}
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Reading Support Profile</label>
                    <select
                      value={dyslexiaSeverity}
                      onChange={(e) => setDyslexiaSeverity(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs"
                    >
                      <option value="MILD">Light Support</option>
                      <option value="MODERATE">Balanced Support</option>
                      <option value="SEVERE">Intensive Bimodal Support</option>
                    </select>
                  </div>
                </div>
              )}

              {needsGuardian && (
                <div className="p-4 rounded-2xl bg-amberAccent-50 dark:bg-amber-950/30 border border-amberAccent-200 dark:border-amber-800 space-y-3 text-xs">
                  <span className="font-bold text-amberAccent-600 dark:text-amber-300 block">
                    Parent / Guardian Consent Required (Under Age 13)
                  </span>
                  <input
                    type="email"
                    required
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="parent.guardian@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-navy-900 text-xs"
                  />
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={guardianVerified}
                      onChange={(e) => setGuardianVerified(e.target.checked)}
                      className="mt-0.5 accent-brand-600"
                    />
                    <span>I confirm a parent or guardian has reviewed and approved this learning account.</span>
                  </label>
                </div>
              )}

              {/* Consent Toggles */}
              <div className="p-4 rounded-2xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 space-y-2.5 text-xs">
                <div className="font-bold flex items-center gap-1.5 text-navy-900 dark:text-ivory-100">
                  <ShieldCheck className="w-4 h-4 text-sageProgress-600" />
                  <span>Informed Privacy & Ethics Agreement</span>
                </div>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 accent-brand-600"
                  />
                  <span>
                    I understand AdaptLearn AI adapts reading comfort and difficulty only and is <strong>not a clinical medical diagnostic tool</strong>.
                  </span>
                </label>
                {role === 'STUDENT' && (
                  <>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={speechConsent}
                        onChange={(e) => setSpeechConsent(e.target.checked)}
                        className="mt-0.5 accent-brand-600"
                      />
                      <span>Optional: Enable browser speech recognition fluency tracking (raw audio is never uploaded).</span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={researchConsent}
                        onChange={(e) => setResearchConsent(e.target.checked)}
                        className="mt-0.5 accent-brand-600"
                      />
                      <span>Optional: Include strictly anonymized performance metrics in educational research.</span>
                    </label>
                  </>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
              >
                <span>{isLoading ? 'Creating Account...' : 'Create Account & Start'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="text-center text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-ivory-300 dark:border-navy-700">
              Already registered?{' '}
              <Link href="/login" className="text-brand-600 dark:text-cyanInsight-400 font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
