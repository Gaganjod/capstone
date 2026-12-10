'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, ShieldCheck, Trash2, Loader2 } from 'lucide-react';
import { Navbar } from '../../../components/navigation/Navbar';
import { Footer } from '../../../components/navigation/Footer';
import { AccessibilityToolbar } from '../../../components/AccessibilityToolbar';
import { useAuth } from '../../../context/AuthContext';
import { apiClient } from '../../../lib/apiClient';
import { SectionBadge } from '../../../components/ui/SectionBadge';
import { EditorialButton, MessageSlip, PaperCard } from '../../../components/ui/FootingPrimitives';

export default function StudentProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [researchOptIn, setResearchOptIn] = useState(true);
  const [speechOptIn, setSpeechOptIn] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSaveConsent = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await apiClient.updateConsent({
        researchConsentOptIn: researchOptIn,
        speechRecognitionConsent: speechOptIn,
      });
      setStatusMsg('Consent preferences saved cleanly in MongoDB.');
    } catch (err: any) {
      setStatusMsg(err.message || 'Could not update consent preferences.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = async () => {
    setBusy(true);
    try {
      const data = await apiClient.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `adaptlearn-personal-data-${user?.id || 'learner'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setStatusMsg(err.message || 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (typeof window !== 'undefined' && !window.confirm('Soft-delete your AdaptLearn account and sign out?')) {
      return;
    }
    setBusy(true);
    try {
      await apiClient.deleteMyAccount();
      await logout();
      setStatusMsg('Account deleted cleanly.');
    } catch (err: any) {
      setStatusMsg(err.message || 'Account deletion failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <SectionBadge index="07" label="Profile & Privacy Controls" variant="light" />
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
            Learner Account &amp; Data Governance
          </h1>
        </div>

        {!isAuthenticated || !user ? (
          <PaperCard className="p-8 text-center space-y-4">
            <p className="text-sm">Sign in to inspect your account profile, consent toggles, and personal JSON export.</p>
            <Link href="/login" className="inline-block px-6 py-3 rounded-full bg-[#17233D] text-[#FFFDF8] text-xs font-bold">
              Go to Sign In
            </Link>
          </PaperCard>
        ) : (
          <div className="space-y-6">
            {statusMsg && (
              <MessageSlip tone="blue" title="Update Recorded" note={statusMsg} />
            )}

            <PaperCard ruledHeader="Identity & Role Assignment" className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-[#495674] dark:text-[#B6C2DC] block">Name</span>
                  <strong>{user.name}</strong>
                </div>
                <div>
                  <span className="text-xs text-[#495674] dark:text-[#B6C2DC] block">Email</span>
                  <strong>{user.email}</strong>
                </div>
                <div>
                  <span className="text-xs text-[#495674] dark:text-[#B6C2DC] block">Role</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E7CB62] text-[#17233D] text-xs font-bold">
                    {user.role}
                  </span>
                </div>
              </div>
            </PaperCard>

            <PaperCard ruledHeader="Explicit Research & Speech Consent" className="space-y-4 text-sm">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={researchOptIn}
                  onChange={(e) => setResearchOptIn(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  <strong className="block">Anonymized Research Cohort Opt-In</strong>
                  <span className="text-xs text-[#495674] dark:text-[#C2CDE0]">
                    Allows anonymized session deltas (`isDemoData: false`) to contribute to ML strategy evaluations without PII.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={speechOptIn}
                  onChange={(e) => setSpeechOptIn(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  <strong className="block">On-Device Oral Reading Fluency Consent</strong>
                  <span className="text-xs text-[#495674] dark:text-[#C2CDE0]">
                    Audio never leaves your browser; only WPM and accuracy percentage are logged if you run fluency checks.
                  </span>
                </span>
              </label>

              <EditorialButton variant="primary" disabled={busy} onClick={handleSaveConsent}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                <span>Save Consent Choices</span>
              </EditorialButton>
            </PaperCard>

            <PaperCard ruledHeader="Data Portability & Account Deletion" className="flex flex-wrap items-center justify-between gap-4">
              <EditorialButton variant="outline" disabled={busy} onClick={handleExportJson}>
                <Download className="w-4 h-4" /> Export Personal JSON Bundle
              </EditorialButton>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#B64C56] text-[#B64C56] text-xs font-bold hover:bg-[#B64C56]/10"
              >
                <Trash2 className="w-4 h-4" /> Soft-Delete My Account
              </button>
            </PaperCard>
          </div>
        )}
      </main>
      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
