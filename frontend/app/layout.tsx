import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { AuthProvider } from '../context/AuthContext';
import { ClerkBridgeProvider, ClerkSessionSync } from '../components/auth/ClerkAuthBridge';

const gabarito = localFont({
  src: '../node_modules/@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2',
  weight: '400 900',
  variable: '--font-display',
  display: 'swap',
});

const kalam = localFont({
  src: [
    {
      path: '../node_modules/@fontsource/kalam/files/kalam-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../node_modules/@fontsource/kalam/files/kalam-latin-700-normal.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-kalam',
  display: 'swap',
});

const lexend = localFont({
  src: '../node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2',
  weight: '100 900',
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
