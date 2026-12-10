'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail, Sparkles, AlertCircle } from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { useAuth } from '../../context/AuthContext';
import { ClerkSignInCard } from '../../components/auth/ClerkAuthBridge';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clerkRole, setClerkRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setIsLoading(true);
    setError('');
    try {
      const user = await login(targetEmail, targetPassword);
      if (user.role === 'TEACHER' || user.role === 'ADMIN') {
        router.push('/teacher');
      } else if (user.role === 'RESEARCHER') {
        router.push('/research');
      } else {
        router.push('/student');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const fillAndLoginDemo = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    await performLogin(demoEmail, 'password123');
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <BrandMark className="w-12 h-12 mx-auto" />
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Sign in to AdaptLearn AI
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              JWT-authenticated access backed by MongoDB (`adaptlearn_ai`)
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

            {/* Quick Demo Account Sign-In */}
            <div className="p-3.5 rounded-2xl bg-brand-50 dark:bg-navy-800 border border-brand-200 dark:border-navy-700 text-xs space-y-2.5">
              <span className="font-bold text-brand-800 dark:text-brand-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> One-Click Demo Sign In (Issues Real JWT):
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void fillAndLoginDemo('alex@student.edu')}
                  className="py-2 px-2 bg-white dark:bg-navy-900 rounded-xl border border-ivory-300 dark:border-navy-600 text-brand-700 dark:text-brand-300 font-bold text-[11px] hover:border-brand-500 transition-colors"
                >
                  Student Alex
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void fillAndLoginDemo('teacher@adaptlearn.edu')}
                  className="py-2 px-2 bg-white dark:bg-navy-900 rounded-xl border border-ivory-300 dark:border-navy-600 text-cyanInsight-700 dark:text-cyanInsight-300 font-bold text-[11px] hover:border-cyanInsight-500 transition-colors"
                >
                  Educator
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void fillAndLoginDemo('researcher@adaptlearn.edu')}
                  className="py-2 px-2 bg-white dark:bg-navy-900 rounded-xl border border-ivory-300 dark:border-navy-600 text-sageProgress-700 dark:text-emerald-300 font-bold text-[11px] hover:border-sageProgress-500 transition-colors"
                >
                  Researcher
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@student.edu"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-bold mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-ivory-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-xs focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{isLoading ? 'Verifying JWT...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-ivory-300 dark:border-navy-700">
              <span>
                Don&apos;t have an account?{' '}
                <Link href="/register" className="text-brand-600 dark:text-cyanInsight-400 font-bold hover:underline">
                  Create Account
                </Link>
              </span>
              <Link href="/forgot-password" className="text-brand-600 dark:text-[#E7CB62] font-bold hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Clerk Auth Panel */}
            <div className="pt-4 border-t border-ivory-300 dark:border-navy-700 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#17233D] dark:text-[#FFFDF8]">
                  Or Sign In with Clerk (Google / Email Code)
                </span>
                <select
                  aria-label="Role for first-time Clerk sign in"
                  value={clerkRole}
                  onChange={(e) => {
                    const r = e.target.value as 'STUDENT' | 'TEACHER';
                    setClerkRole(r);
                    if (typeof window !== 'undefined') {
                      sessionStorage.setItem('adaptlearn_clerk_pending_role', r);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] font-bold text-[11px]"
                >
                  <option value="STUDENT">Student Role</option>
                  <option value="TEACHER">Educator Role</option>
                </select>
              </div>
              <ClerkSignInCard />
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
