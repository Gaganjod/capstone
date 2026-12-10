'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Loader2, AlertCircle, Inbox } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'highlight';

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
  withArrowBadge?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#17233D] hover:bg-[#10182C] text-[#FFFDF8] dark:bg-[#FFFDF8] dark:text-[#17233D] dark:hover:bg-[#F7F3E9] border border-transparent shadow-paper',
  secondary:
    'bg-[#536FD9] hover:bg-[#425CC4] text-white border border-transparent shadow-paper',
  outline:
    'bg-transparent hover:bg-[#17233D]/5 dark:hover:bg-white/10 text-[#17233D] dark:text-[#FFFDF8] border-[1.5px] border-[#17233D] dark:border-[#FFFDF8]/40',
  text:
    'bg-transparent text-[#17233D] dark:text-[#FFFDF8] underline underline-offset-4 decoration-[#536FD9] hover:decoration-[#E7CB62] px-1 py-1',
  highlight:
    'bg-[#E7CB62] hover:bg-[#DFBE44] text-[#17233D] border border-[#17233D]/20 shadow-paper',
};

const sizeStyles: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xs px-4 py-2 rounded-full',
  md: 'text-sm px-5 py-2.5 rounded-full',
  lg: 'text-sm sm:text-base px-6 py-3 rounded-full',
};

export const EditorialButton: React.FC<
  SharedButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  withArrowBadge = false,
  type = 'button',
  ...rest
}) => {
  const pad = variant === 'text' ? '' : sizeStyles[size];
  const arrowWrap =
    withArrowBadge && variant === 'primary'
      ? 'pr-2 gap-3'
      : 'gap-2';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-px ${variantStyles[variant]} ${pad} ${arrowWrap} ${className}`}
      {...rest}
    >
      <span>{children}</span>
      {withArrowBadge && (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#E7CB62] text-[#17233D] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      )}
    </button>
  );
};

export const EditorialButtonLink: React.FC<
  SharedButtonProps & { href: string; target?: string }
> = ({
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  withArrowBadge = false,
  target,
}) => {
  const pad = variant === 'text' ? '' : sizeStyles[size];
  const arrowWrap =
    withArrowBadge && variant === 'primary'
      ? 'pr-2 gap-3 group'
      : 'gap-2 group';

  return (
    <Link
      href={href}
      target={target}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536FD9] focus-visible:ring-offset-2 active:translate-y-px ${variantStyles[variant]} ${pad} ${arrowWrap} ${className}`}
    >
      <span>{children}</span>
      {withArrowBadge && (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#E7CB62] text-[#17233D] shrink-0 transition-transform duration-200 group-hover:rotate-12">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      )}
    </Link>
  );
};

interface PaperCardProps {
  children: React.ReactNode;
  className?: string;
  tilt?: 'none' | 'left' | 'right';
  ruledHeader?: string;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  children,
  className = '',
  tilt = 'none',
  ruledHeader,
}) => {
  const tiltClass =
    tilt === 'left'
      ? 'lg:-rotate-1 hover:rotate-0'
      : tilt === 'right'
      ? 'lg:rotate-1 hover:rotate-0'
      : '';

  return (
    <div className={`paper-card p-6 sm:p-7 ${tiltClass} ${className}`}>
      {ruledHeader && (
        <div className="pb-3 mb-4 border-b border-[#E0D9C8] dark:border-[#2C3D63] flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#495674] dark:text-[#B6C2DC]">
          <span>{ruledHeader}</span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#E7CB62] border border-[#17233D]/30" />
        </div>
      )}
      {children}
    </div>
  );
};

interface MessageSlipProps {
  title: string;
  subtitle?: string;
  note?: string;
  author?: string;
  className?: string;
  tone?: 'pink' | 'blue' | 'yellow' | 'sage';
}

export const MessageSlip: React.FC<MessageSlipProps> = ({
  title,
  subtitle,
  note,
  author,
  className = '',
  tone = 'pink',
}) => {
  const bgMap = {
    pink: 'bg-[#ECA5B5] text-[#17233D] border-[#17233D]/15',
    blue: 'bg-[#DDE7F5] text-[#17233D] border-[#17233D]/15',
    yellow: 'bg-[#E7CB62] text-[#17233D] border-[#17233D]/20',
    sage: 'bg-[#B6CFBB] text-[#17233D] border-[#17233D]/15',
  };

  return (
    <div
      className={`rounded-2xl border p-5 shadow-note transition-transform duration-300 ${bgMap[tone]} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display font-bold text-base sm:text-lg leading-snug">{title}</p>
          {subtitle && <p className="text-xs opacity-80 mt-0.5">{subtitle}</p>}
        </div>
        <span className="w-3 h-3 rounded-full bg-[#FFFDF8] border border-[#17233D]/40 shrink-0 mt-1" />
      </div>
      {note && (
        <div className="mt-4 pt-3 border-t border-[#17233D]/15 font-kalam text-base sm:text-lg leading-snug">
          {note}
          {author && <span className="block text-sm opacity-80 mt-0.5">{author}</span>}
        </div>
      )}
    </div>
  );
};

export const HighlightedPhrase: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span className={`marker-highlight ${className}`}>{children}</span>
);

interface HandwrittenAnnotationProps {
  children: React.ReactNode;
  arrow?: 'right' | 'left' | 'down' | 'none';
  className?: string;
}

export const HandwrittenAnnotation: React.FC<HandwrittenAnnotationProps> = ({
  children,
  arrow = 'down',
  className = '',
}) => (
  <div className={`inline-flex items-center gap-2 font-kalam text-lg sm:text-xl leading-none select-none ${className}`}>
    {arrow === 'left' && (
      <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
        <path d="M26 14C18 14 10 12 4 6M4 6L11 5M4 6L5 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
    <span>{children}</span>
    {arrow === 'right' && (
      <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
        <path d="M2 14C10 14 18 12 24 6M24 6L17 5M24 6L23 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
    {arrow === 'down' && (
      <svg width="22" height="24" viewBox="0 0 22 24" fill="none" aria-hidden="true">
        <path d="M6 2C7 10 10 15 15 20M15 20L15 13M15 20L8 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

export const CurvedWaveDivider: React.FC<{
  fillColor?: string;
  fillClassName?: string;
  flip?: boolean;
  className?: string;
}> = ({ fillColor, fillClassName = 'text-[#DDE7F5] dark:text-[#16223C]', flip = false, className = '' }) => (
  <div
    className={`w-full overflow-hidden leading-none pointer-events-none ${flip ? 'rotate-180' : ''} ${
      fillColor ? '' : fillClassName
    } ${className}`}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 1440 72"
      preserveAspectRatio="none"
      className="w-full h-10 sm:h-14 lg:h-16 block"
    >
      <path
        d="M0,38 C280,-8 580,68 920,26 C1160,-2 1320,18 1440,38 L1440,72 L0,72 Z"
        fill={fillColor || 'currentColor'}
      />
    </svg>
  </div>
);

export const CrossingTickerBand: React.FC = () => {
  const inkItems = [
    'Dynamic Learner Modeling',
    'SHAP TreeExplainer',
    'CLEAR 4,724 Passages',
    'Dyslexia-First Studio',
    'XGBoost Adaptive Engine',
  ];
  const markerItems = [
    'Synchronized Audio + Text',
    'On-Device Speech Privacy',
    'GroupKFold Provenance',
    'WCAG 2.2 AA Reading Comfort',
    'Zero Diagnostic Overreach',
  ];

  return (
    <div className="relative overflow-hidden py-8 sm:py-10 bg-transparent select-none" aria-hidden="true">
      <div className="relative -rotate-1 bg-[#E7CB62] text-[#17233D] py-2.5 border-y border-[#17233D]/20 shadow-sm -mx-6">
        <div className="flex items-center justify-center gap-6 whitespace-nowrap text-xs sm:text-sm font-bold tracking-wide px-4 overflow-hidden">
          {markerItems.map((item) => (
            <React.Fragment key={item}>
              <span>{item}</span>
              <span className="text-[#17233D]">★</span>
            </React.Fragment>
          ))}
        </div>
      </div>
      <div className="relative rotate-1 mt-3 bg-[#17233D] text-[#FFFDF8] py-2.5 shadow-md -mx-6">
        <div className="flex items-center justify-center gap-6 whitespace-nowrap text-xs sm:text-sm font-bold tracking-wide px-4 overflow-hidden">
          {inkItems.map((item) => (
            <React.Fragment key={item}>
              <span>{item}</span>
              <span className="text-[#E7CB62]">★</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AccordionList: React.FC<{
  items: { q: string; a: string }[];
}> = ({ items }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="paper-card p-5">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 text-left font-display font-bold text-base sm:text-lg"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#536FD9]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-3 pt-3 border-t border-[#E0D9C8] dark:border-[#2C3D63] text-sm text-[#495674] dark:text-[#C2CDE0] leading-relaxed">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="paper-card p-8 flex items-center justify-center gap-3 text-sm text-[#495674] dark:text-[#C2CDE0]">
    <Loader2 className="w-5 h-5 animate-spin text-[#536FD9]" />
    <span className="font-semibold">{label}</span>
  </div>
);

export const EmptyState: React.FC<{ title: string; detail: string }> = ({ title, detail }) => (
  <div className="paper-card p-8 text-center space-y-2">
    <Inbox className="w-7 h-7 mx-auto text-[#536FD9]" />
    <p className="font-display font-bold text-base">{title}</p>
    <p className="text-xs text-[#495674] dark:text-[#C2CDE0] max-w-md mx-auto">{detail}</p>
  </div>
);

export const ErrorState: React.FC<{ message: string }> = ({ message }) => (
  <div className="rounded-2xl border border-[#B64C56]/40 bg-[#B64C56]/10 p-5 text-sm text-[#B64C56] dark:text-rose-200 flex items-center gap-3">
    <AlertCircle className="w-5 h-5 shrink-0" />
    <span>{message}</span>
  </div>
);
