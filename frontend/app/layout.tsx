import type { Metadata } from 'next';
import { Gabarito, Kalam, Lexend } from 'next/font/google';
import './globals.css';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { AuthProvider } from '../context/AuthContext';
import { ClerkBridgeProvider, ClerkSessionSync } from '../components/auth/ClerkAuthBridge';

const gabarito = Gabarito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const kalam = Kalam({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-kalam',
  display: 'swap',
});

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-lexend',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://capstone-xi-henna.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AdaptLearn AI | Learning That Adapts to You',
    template: '%s | AdaptLearn AI',
  },
  description:
    'A personal learning journal powered by Explainable AI (XGBoost & SHAP), CLEAR readability estimation, multimodal text + audio reading controls, and WCAG 2.2 AA accessibility.',
  keywords: [
    'AdaptLearn AI',
    'adaptive learning',
    'dyslexia reading studio',
    'explainable AI',
    'SHAP',
    'XGBoost',
    'CLEAR readability',
  ],
  openGraph: {
    title: 'AdaptLearn AI | Learning That Adapts to You',
    description:
      'Every mind has a different way of learning. Discover dynamic learner modeling, multimodal reading comfort, and transparent SHAP explanations.',
    type: 'website',
    siteName: 'AdaptLearn AI',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${gabarito.variable} ${kalam.variable} ${lexend.variable}`}
    >
      <body className="antialiased selection:bg-[#E7CB62]/60 selection:text-[#17233D]">
        <ClerkBridgeProvider>
          <AuthProvider>
            <ClerkSessionSync />
            <AccessibilityProvider>{children}</AccessibilityProvider>
          </AuthProvider>
        </ClerkBridgeProvider>
      </body>
    </html>
  );
}
