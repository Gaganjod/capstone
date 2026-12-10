'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';
import { Navbar } from '../../components/navigation/Navbar';
import { Footer } from '../../components/navigation/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { EditorialButton, MessageSlip, PaperCard } from '../../components/ui/FootingPrimitives';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full space-y-6">
          <PaperCard ruledHeader="Password Recovery">
            {submitted ? (
              <div className="space-y-4">
                <MessageSlip
                  tone="blue"
                  title="Local Environment Notice"
                  note={`For local security, SMTP email dispatch is not enabled in dev mode. Continue to Reset Password preview or use the instant Demo Sign-In buttons for ${email || 'your role'}.`}
                />
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/reset-password"
                    className="px-5 py-2.5 rounded-full bg-[#17233D] text-[#FFFDF8] text-xs font-bold"
                  >
                    Open Reset Preview
                  </Link>
                  <Link
                    href="/login"
                    className="px-5 py-2.5 rounded-full border border-[#17233D]/25 text-xs font-bold"
                  >
                    Back to Login
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h1 className="font-display text-2xl font-bold">Reset Your Password</h1>
                <p className="text-xs text-[#495674] dark:text-[#C2CDE0]">
                  Enter the email address associated with your AdaptLearn AI account.
                </p>
                <div>
                  <label htmlFor="recover-email" className="text-xs font-bold block mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#495674] absolute left-3 top-3" />
                    <input
                      id="recover-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@student.edu"
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                    />
                  </div>
                </div>
                <EditorialButton type="submit" variant="primary" className="w-full">
                  Request Recovery Link
                </EditorialButton>
                <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#536FD9]">
                  <ArrowLeft className="w-3.5 h-3.5" /> Return to Sign In
                </Link>
              </form>
            )}
          </PaperCard>
        </div>
      </main>
      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
