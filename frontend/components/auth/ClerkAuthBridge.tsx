'use client';

import React, { useEffect, useRef } from 'react';
import {
  ClerkProvider,
  SignIn,
  SignUp,
  UserButton,
  SignedIn,
  useAuth as useClerkAuth,
  useUser as useClerkUser,
  useClerk,
} from '@clerk/nextjs';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../lib/apiClient';

export const CLERK_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

export const isClerkConfigured = Boolean(
  CLERK_PUBLISHABLE_KEY && CLERK_PUBLISHABLE_KEY.startsWith('pk_')
);

function ClerkSessionSyncInner() {
  const { isLoaded, isSignedIn, getToken, userId } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const { signOut } = useClerk();
  const {
    user: adaptUser,
    completeExternalLogin,
    registerClerkSignOut,
  } = useAuth();
  const syncingRef = useRef<string | null>(null);

  useEffect(() => {
    registerClerkSignOut(async () => {
      if (isSignedIn) {
        await signOut({ redirectUrl: '/' });
      }
    });
    return () => registerClerkSignOut(null);
  }, [isSignedIn, signOut, registerClerkSignOut]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId || adaptUser) return;
    if (syncingRef.current === userId) return;
    syncingRef.current = userId;

    const runSync = async () => {
      try {
        const clerkToken = await getToken();
        if (!clerkToken) return;
        const pendingRole =
          (typeof window !== 'undefined' &&
            sessionStorage.getItem('adaptlearn_clerk_pending_role')) ||
          'STUDENT';
        const primaryEmail =
          clerkUser?.primaryEmailAddress?.emailAddress ||
          clerkUser?.emailAddresses?.[0]?.emailAddress;
        const fullName =
          clerkUser?.fullName ||
          [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ');

        const exchanged = await apiClient.exchangeClerkToken(clerkToken, {
          role: pendingRole,
          email: primaryEmail,
          name: fullName || undefined,
        });
        if (exchanged?.user && exchanged?.token) {
          completeExternalLogin(exchanged);
        }
      } catch {
        syncingRef.current = null;
      }
    };

    void runSync();
  }, [isLoaded, isSignedIn, userId, adaptUser, getToken, clerkUser, completeExternalLogin]);

  return null;
}

export const ClerkBridgeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  if (!isClerkConfigured) {
    return <>{children}</>;
  }
  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      signInUrl="/login"
      signUpUrl="/register"
      signInFallbackRedirectUrl="/student"
      signUpFallbackRedirectUrl="/student/assessment"
    >
      {children}
    </ClerkProvider>
  );
};

export const ClerkSessionSync: React.FC = () => {
  if (!isClerkConfigured) return null;
  return <ClerkSessionSyncInner />;
};

export const ClerkNavbarButton: React.FC = () => {
  if (!isClerkConfigured) return null;
  return (
    <SignedIn>
      <div className="flex items-center">
        <UserButton
          appearance={{
            elements: {
              avatarBox: 'w-8 h-8 ring-2 ring-[#E7CB62]',
            },
          }}
        />
      </div>
    </SignedIn>
  );
};

export const ClerkSignInCard: React.FC = () => {
  if (!isClerkConfigured) {
    return (
      <div className="p-4 rounded-2xl bg-[#DDE7F5]/60 dark:bg-[#202F4F] border border-[#536FD9]/30 text-xs space-y-1.5">
        <p className="font-bold text-[#17233D] dark:text-[#FFFDF8]">
          Clerk OAuth &amp; Passkey Panel Ready
        </p>
        <p className="text-[#495674] dark:text-[#C2CDE0] leading-relaxed">
          Add <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> &amp; <code>CLERK_SECRET_KEY</code> to <code>frontend/.env.local</code> (or link Clerk on Vercel Marketplace) to activate Google, magic-link, and Clerk hosted sign-in here.
        </p>
      </div>
    );
  }
  return (
    <div className="flex justify-center">
      <SignIn
        routing="hash"
        fallbackRedirectUrl="/student"
        appearance={{
          variables: {
            colorPrimary: '#17233D',
            colorBackground: '#FFFDF8',
            colorText: '#17233D',
            borderRadius: '1rem',
          },
        }}
      />
    </div>
  );
};

export const ClerkSignUpCard: React.FC = () => {
  if (!isClerkConfigured) {
    return (
      <div className="p-4 rounded-2xl bg-[#DDE7F5]/60 dark:bg-[#202F4F] border border-[#536FD9]/30 text-xs space-y-1.5">
        <p className="font-bold text-[#17233D] dark:text-[#FFFDF8]">
          Clerk Sign-Up Ready
        </p>
        <p className="text-[#495674] dark:text-[#C2CDE0] leading-relaxed">
          Configure <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> &amp; <code>CLERK_SECRET_KEY</code> to enable Clerk social/email registration alongside consent onboarding below.
        </p>
      </div>
    );
  }
  return (
    <div className="flex justify-center">
      <SignUp
        routing="hash"
        fallbackRedirectUrl="/student/assessment"
        appearance={{
          variables: {
            colorPrimary: '#17233D',
            colorBackground: '#FFFDF8',
            colorText: '#17233D',
            borderRadius: '1rem',
          },
        }}
      />
    </div>
  );
};
