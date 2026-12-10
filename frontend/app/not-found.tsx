import Link from 'next/link';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { AccessibilityToolbar } from '../components/AccessibilityToolbar';
import { MessageSlip } from '../components/ui/FootingPrimitives';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col ground-paper">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-20">
        <div className="max-w-lg w-full text-center space-y-6">
          <MessageSlip
            tone="pink"
            title="404 · Page Wandered Off the Desk"
            subtitle="AdaptLearn AI"
            note="That path doesn't exist in this learning journal—let's guide you back to your workspace."
            className="sm:-rotate-1 text-left"
          />
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-[#17233D] text-[#FFFDF8] text-sm font-bold shadow-paper"
            >
              Return Home
            </Link>
            <Link
              href="/student"
              className="px-6 py-3 rounded-full border-[1.5px] border-[#17233D] dark:border-white/30 text-sm font-bold"
            >
              Open Student Portal
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <AccessibilityToolbar />
    </div>
  );
}
