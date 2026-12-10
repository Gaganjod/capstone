'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';
import { Navbar } from '../../components/navigation/Navbar';
import { Footer } from '../../components/navigation/Footer';
import { AccessibilityToolbar } from '../../components/AccessibilityToolbar';
import { EditorialButton, MessageSlip, PaperCard } from '../../components/ui/FootingPrimitives';

export default function ResetPasswordPage() {
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.length < 8) {
      setErr('Password must be at least 8 characters.');
      return;
    }
    if (pass !== confirm) {
      setErr('Passwords do not match.');
      return;
    }
    setErr(null);
    setDone(true);
  };

  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full">
          <PaperCard ruledHeader="Set New Password">
            {done ? (
              <div className="space-y-4">
                <MessageSlip
                  tone="sage"
                  title="Demo Password Form Validated"
                  note="In production with configured email reset tokens, this saves via bcrypt. Use Login to enter the live workspace."
                />
                <Link
                  href="/login"
                  className="inline-block px-6 py-2.5 rounded-full bg-[#17233D] text-[#FFFDF8] text-xs font-bold"
                >
                  Continue to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h1 className="font-display text-2xl font-bold flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#536FD9]" /> Choose New Password
                </h1>
                {err && <p className="text-xs font-bold text-[#B64C56]">{err}</p>}
                <div>
                  <label htmlFor="new-pw" className="text-xs font-bold block mb-1">
                    New Password
                  </label>
                  <input
                    id="new-pw"
                    type="password"
                    required
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-pw" className="text-xs font-bold block mb-1">
                    Confirm Password
                  </label>
                  <input
                    id="confirm-pw"
                    type="password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                  />
                </div>
                <EditorialButton type="submit" variant="primary" className="w-full">
                  Validate New Password
                </EditorialButton>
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
