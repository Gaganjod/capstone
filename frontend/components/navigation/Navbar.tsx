'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  ArrowUpRight,
  BookOpen,
  Compass,
  Sparkles,
  Brain,
  Sliders,
  BarChart3,
  Cpu,
  GraduationCap,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { BrandWordmark } from '../ui/BrandMark';
import { ClerkNavbarButton } from '../auth/ClerkAuthBridge';
import { gsap, prefersReducedMotion } from '../../lib/gsapSystem';

type MenuKey = 'platform' | 'research' | 'educators' | 'about';

interface NavGroupItem {
  label: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MENU_GROUPS: Record<
  MenuKey,
  {
    label: string;
    activePrefixes: string[];
    calloutTitle: string;
    calloutMetric: string;
    calloutNote: string;
    calloutHref: string;
    calloutCta: string;
    items: NavGroupItem[];
  }
> = {
  platform: {
    label: 'Platform',
    activePrefixes: ['/platform', '/student'],
    calloutTitle: 'Built as a personal learning studio.',
    calloutMetric: '10+ accessibility controls',
    calloutNote: 'Try Reading Studio',
    calloutHref: '/student/learn/lesson-1',
    calloutCta: 'Open Reading Studio',
    items: [
      {
        label: 'Platform Overview',
        desc: 'How assessment, learner modeling & XAI connect',
        href: '/platform',
        icon: Compass,
      },
      {
        label: 'Adaptive Learning Loop',
        desc: 'Dynamic state updates & recommendation selection',
        href: '/platform/adaptive-learning',
        icon: Sparkles,
      },
      {
        label: 'Multimodal & Reading Studio',
        desc: 'Text, synchronized audio, Lexend, OpenDyslexic & focus',
        href: '/platform/reading-studio',
        icon: BookOpen,
      },
      {
        label: 'Explainable AI & Tech',
        desc: 'Per-prediction SHAP TreeExplainer & CLEAR readability',
        href: '/platform/explainable-ai',
        icon: Brain,
      },
      {
        label: 'Student Portal',
        desc: 'Course library, reading progress & preferences',
        href: '/student',
        icon: GraduationCap,
      },
      {
        label: 'Accessibility Preferences',
        desc: 'Customize tints, spacing, fonts & speech settings',
        href: '/student/preferences',
        icon: Sliders,
      },
    ],
  },
  research: {
    label: 'Research',
    activePrefixes: ['/research', '/training'],
    calloutTitle: 'Grounded in real datasets & SHAP.',
    calloutMetric: '4,724 CLEAR passages',
    calloutNote: 'No fabricated benchmarks.',
    calloutHref: '/research',
    calloutCta: 'Explore Research Lab',
    items: [
      {
        label: 'Research Benchmarks',
        desc: 'NON_ADAPTIVE vs RULE_BASED vs ML_ADAPTIVE cohorts',
        href: '/research',
        icon: BarChart3,
      },
      {
        label: 'Research Methodology',
        desc: 'GroupKFold splits, ETDD70 separation & ethics',
        href: '/research/methodology',
        icon: Compass,
      },
      {
        label: 'AI Technology Stack',
        desc: 'XGBoost, FastAPI, MongoDB Atlas & Gemini JSON',
        href: '/platform/ai-technology',
        icon: Cpu,
      },
      {
        label: 'MLOps Training Console',
        desc: 'Train models, inspect confusion matrices & rollback',
        href: '/training',
        icon: Sliders,
      },
    ],
  },
  educators: {
    label: 'Educators',
    activePrefixes: ['/educators', '/teacher', '/accessibility'],
    calloutTitle: 'Actionable support without clinical labels.',
    calloutMetric: 'Real MongoDB cohorts',
    calloutNote: 'Transparent intervention flags.',
    calloutHref: '/teacher',
    calloutCta: 'Open Teacher Dashboard',
    items: [
      {
        label: 'For Educators',
        desc: 'Classroom authoring, CLEAR readability check & support',
        href: '/educators',
        icon: GraduationCap,
      },
      {
        label: 'Teacher Dashboard',
        desc: 'Student roster, trend charts & CSV/JSON exports',
        href: '/teacher',
        icon: BarChart3,
      },
      {
        label: 'Accessibility First',
        desc: 'WCAG 2.2 AA standards & zero diagnostic overreach',
        href: '/accessibility',
        icon: ShieldCheck,
      },
      {
        label: 'Accessibility Statement',
        desc: 'Known compliance targets, speech fallbacks & keyboard map',
        href: '/accessibility-statement',
        icon: BookOpen,
      },
    ],
  },
  about: {
    label: 'About',
    activePrefixes: ['/about', '/faq', '/contact', '/changelog', '/privacy', '/terms'],
    calloutTitle: 'Honest, accessible adaptive EdTech.',
    calloutMetric: 'OpenAPI + MongoDB',
    calloutNote: 'Read the full platform story.',
    calloutHref: '/about',
    calloutCta: 'About AdaptLearn AI',
    items: [
      {
        label: 'About AdaptLearn AI',
        desc: 'Project vision, problem statement & neurodiversity mission',
        href: '/about',
        icon: Sparkles,
      },
      {
        label: 'Frequently Asked Questions',
        desc: 'Answers on dyslexia support, privacy & SHAP explainability',
        href: '/faq',
        icon: HelpCircle,
      },
      {
        label: 'Changelog & Releases',
        desc: 'Platform milestones across data, ML & design systems',
        href: '/changelog',
        icon: Compass,
      },
      {
        label: 'Contact & Privacy',
        desc: 'Get in touch or inspect learner consent safeguards',
        href: '/contact',
        icon: ShieldCheck,
      },
    ],
  },
};

export const Navbar: React.FC = () => {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const lastScrollY = useRef(0);

  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const { settings, updateSettings } = useAccessibility();

  useGSAP(
    () => {
      if (!headerRef.current || prefersReducedMotion(settings.reducedMotion)) return;
      gsap.from(headerRef.current, {
        y: -18,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: headerRef, dependencies: [settings.reducedMotion] }
  );

  // Sticky header hide on down-scroll, reveal on up-scroll
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (openMenu || mobileMenuOpen || y < 110) {
        setHiddenOnScroll(false);
      } else if (y > lastScrollY.current + 12) {
        setHiddenOnScroll(true);
      } else if (y < lastScrollY.current - 8) {
        setHiddenOnScroll(false);
      }
      lastScrollY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [openMenu, mobileMenuOpen]);

  // Outside click + Escape key dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  // Body scroll lock & focus target when fullscreen mobile menu opens
  useEffect(() => {
    if (mobileMenuOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      setTimeout(() => mobileCloseRef.current?.focus(), 40);
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileMenuOpen]);

  // Close menus on route navigation
  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    router.push('/');
  };

  const isLanding = pathname === '/';
  const dashboardHref =
    user?.role === 'TEACHER'
      ? '/teacher'
      : user?.role === 'RESEARCHER'
      ? '/research'
      : '/student';

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          hiddenOnScroll ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || !isLanding
            ? 'bg-[#F7F3E9]/95 dark:bg-[#10182C]/95 backdrop-blur-md border-b border-[#DDD4BF] dark:border-[#2C3D63]'
            : 'bg-[#F7F3E9]/85 dark:bg-[#10182C]/85 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <nav
          ref={navContainerRef}
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-4 relative"
          aria-label="Primary Navigation"
        >
          <Link
            href="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9] rounded-xl p-1"
            aria-label="AdaptLearn AI Home"
          >
            <BrandWordmark />
          </Link>

          {/* Desktop Pill Navigation Groups */}
          <div className="hidden lg:flex items-center gap-2">
            {(Object.keys(MENU_GROUPS) as MenuKey[]).map((key) => {
              const group = MENU_GROUPS[key];
              const isOpen = openMenu === key;
              const isActive =
                group.activePrefixes.some((p) => pathname?.startsWith(p)) ||
                (key === 'platform' && pathname === '/');

              return (
                <div key={key} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(isOpen ? null : key)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9] ${
                      isOpen
                        ? 'bg-[#17233D] text-[#FFFDF8] border-[#17233D] dark:bg-[#FFFDF8] dark:text-[#17233D]'
                        : 'bg-[#FFFDF8] dark:bg-[#202F4F] text-[#17233D] dark:text-[#FFFDF8] border-[#17233D]/12 dark:border-white/15 hover:border-[#17233D]/35 shadow-sm'
                    }`}
                  >
                    {isActive && !isOpen && (
                      <span
                        className="w-2 h-2 rounded-full bg-[#E7CB62] border border-[#17233D]/30 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label={settings.theme === 'dark' ? 'Switch to warm paper light mode' : 'Switch to midnight ink dark mode'}
              className="w-10 h-10 rounded-full bg-[#FFFDF8] dark:bg-[#202F4F] border border-[#17233D]/15 dark:border-white/15 text-[#17233D] dark:text-[#FFFDF8] flex items-center justify-center hover:border-[#17233D]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9]"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-[#E7CB62]" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated && user ? (
              <div className="hidden sm:flex items-center gap-2">
                <ClerkNavbarButton />
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 pl-4 pr-2 py-1.5 rounded-full bg-[#17233D] dark:bg-[#FFFDF8] text-[#FFFDF8] dark:text-[#17233D] text-xs font-bold shadow-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9]"
                >
                  <span>{user.name.split(' ')[0]}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#E7CB62] text-[#17233D] text-[10px] uppercase tracking-wider font-extrabold">
                    {user.role}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="w-10 h-10 rounded-full bg-[#FFFDF8] dark:bg-[#202F4F] border border-[#17233D]/15 dark:border-white/15 flex items-center justify-center hover:border-[#B64C56] hover:text-[#B64C56] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full bg-[#FFFDF8] dark:bg-[#202F4F] border border-[#17233D]/15 dark:border-white/15 text-xs font-bold text-[#17233D] dark:text-[#FFFDF8] hover:border-[#17233D]/40 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/student"
                  className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-[#17233D] hover:bg-[#10182C] dark:bg-[#FFFDF8] dark:text-[#17233D] text-[#FFFDF8] text-xs font-bold shadow-paper transition-colors group"
                >
                  <span>Get Started</span>
                  <span className="w-7 h-7 rounded-full bg-[#E7CB62] text-[#17233D] flex items-center justify-center transition-transform group-hover:rotate-12">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Pill Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF8] dark:bg-[#202F4F] border-[1.5px] border-[#17233D] dark:border-white/30 text-sm font-bold text-[#17233D] dark:text-[#FFFDF8]"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>
          </div>

          {/* Desktop Rich Dropdown Panel */}
          {openMenu && (
            <div
              role="region"
              aria-label={`${MENU_GROUPS[openMenu].label} navigation links`}
              className="hidden lg:block absolute top-[76px] left-1/2 -translate-x-1/2 w-[min(92vw,840px)] bg-[#FFFDF8] dark:bg-[#17233D] rounded-3xl border border-[#17233D]/15 dark:border-[#2C3D63] shadow-modal p-6 z-50"
            >
              <div className="grid grid-cols-12 gap-6 items-stretch">
                <div className="col-span-8 grid grid-cols-2 gap-2.5">
                  {MENU_GROUPS[openMenu].items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 p-3 rounded-2xl border border-transparent hover:border-[#17233D]/12 hover:bg-[#F7F3E9] dark:hover:bg-[#202F4F] transition-colors group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#DDE7F5] dark:bg-[#2C3D63] text-[#17233D] dark:text-[#FFFDF8] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#E7CB62] group-hover:text-[#17233D] transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-display font-bold text-sm text-[#17233D] dark:text-[#FFFDF8] flex items-center gap-1">
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <p className="text-xs text-[#495674] dark:text-[#C2CDE0] leading-snug mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Right Footing-Style Highlight Slip Callout */}
                <div className="col-span-4 rounded-2xl bg-[#ECA5B5] text-[#17233D] p-5 flex flex-col justify-between border border-[#17233D]/15 shadow-sm">
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFFDF8] text-[10px] font-bold uppercase tracking-wider">
                      {MENU_GROUPS[openMenu].calloutMetric}
                    </span>
                    <h3 className="font-display font-bold text-lg leading-snug">
                      {MENU_GROUPS[openMenu].calloutTitle}
                    </h3>
                    <p className="font-kalam text-base text-[#17233D]/85">
                      {MENU_GROUPS[openMenu].calloutNote}
                    </p>
                  </div>

                  <Link
                    href={MENU_GROUPS[openMenu].calloutHref}
                    onClick={() => setOpenMenu(null)}
                    className="mt-4 inline-flex items-center justify-between px-4 py-2.5 rounded-full bg-[#17233D] text-[#FFFDF8] text-xs font-bold hover:bg-[#10182C] transition-colors"
                  >
                    <span>{MENU_GROUPS[openMenu].calloutCta}</span>
                    <span className="w-6 h-6 rounded-full bg-[#E7CB62] text-[#17233D] flex items-center justify-center">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Fullscreen Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          className="fixed inset-0 z-50 bg-[#F7F3E9] dark:bg-[#10182C] text-[#17233D] dark:text-[#FFFDF8] flex flex-col overflow-y-auto"
        >
          <div className="px-5 h-20 flex items-center justify-between border-b border-[#DDD4BF] dark:border-[#2C3D63] shrink-0">
            <Link href="/" onClick={() => setMobileMenuOpen(false)}>
              <BrandWordmark compact />
            </Link>
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17233D] text-[#FFFDF8] dark:bg-[#FFFDF8] dark:text-[#17233D] text-sm font-bold"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>

          <div className="flex-1 px-5 py-6 space-y-6">
            {(Object.keys(MENU_GROUPS) as MenuKey[]).map((key) => {
              const group = MENU_GROUPS[key];
              return (
                <div key={key} className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#495674] dark:text-[#B6C2DC]">
                    {group.label}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.items.map((item) => (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-3.5 rounded-2xl bg-[#FFFDF8] dark:bg-[#17233D] border border-[#DDD4BF] dark:border-[#2C3D63] flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-display font-bold text-base">{item.label}</div>
                          <div className="text-xs text-[#495674] dark:text-[#B6C2DC]">{item.desc}</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#536FD9] shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="pt-4 border-t border-[#DDD4BF] dark:border-[#2C3D63] flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3.5 rounded-full bg-[#17233D] text-[#FFFDF8] font-bold text-center"
                  >
                    Open {user?.role} Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-3 rounded-full border border-[#B64C56] text-[#B64C56] font-bold"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/student"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3.5 rounded-full bg-[#17233D] text-[#FFFDF8] font-bold text-center"
                  >
                    Start Learning
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3 rounded-full border-[1.5px] border-[#17233D] dark:border-white/30 font-bold text-center"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
