'use client';

import React, { useState } from 'react';
import { Check, Send } from 'lucide-react';
import { Navbar } from '../navigation/Navbar';
import { Footer } from '../navigation/Footer';
import { AccessibilityToolbar } from '../AccessibilityToolbar';
import { SectionBadge } from '../ui/SectionBadge';
import {
  AccordionList,
  CurvedWaveDivider,
  EditorialButton,
  EditorialButtonLink,
  HandwrittenAnnotation,
  HighlightedPhrase,
  MessageSlip,
  PaperCard,
} from '../ui/FootingPrimitives';
import { Reveal } from '../motion/Reveal';
import { EditorialPageSpec } from '../../lib/publicPagesContent';

export const EditorialPageTemplate: React.FC<{ spec: EditorialPageSpec }> = ({ spec }) => {
  const [contactSent, setContactSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const groundClass: Record<string, string> = {
    paper: 'ground-paper',
    white: 'ground-white',
    blue: 'ground-blue',
    pink: 'ground-pink',
    ink: 'ground-ink',
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen flex flex-col ground-paper overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Hero Band */}
        <section className="ground-blue pt-12 pb-16 sm:pt-16 sm:pb-20 relative">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-5">
              <SectionBadge index="01" label={spec.eyebrow} variant="blue" />
              <h1 className="font-display font-bold tracking-[-0.03em] leading-[1.04] text-[clamp(2.3rem,5vw,4.1rem)]">
                {spec.heroHeadline}{' '}
                <HighlightedPhrase>{spec.highlightWord}</HighlightedPhrase>
              </h1>
              <p className="text-base sm:text-lg text-[#38496B] dark:text-[#C6D5EE] max-w-2xl leading-relaxed">
                {spec.heroLead}
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <EditorialButtonLink href={spec.primaryCta.href} variant="primary" size="lg" withArrowBadge>
                  {spec.primaryCta.label}
                </EditorialButtonLink>
                {spec.secondaryCta && (
                  <EditorialButtonLink href={spec.secondaryCta.href} variant="outline" size="lg">
                    {spec.secondaryCta.label}
                  </EditorialButtonLink>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <MessageSlip
                tone="pink"
                title={spec.title}
                subtitle="AdaptLearn Editorial Reference"
                note={spec.annotation}
                className="lg:rotate-1"
              />
            </div>
          </div>
        </section>

        <CurvedWaveDivider fillClassName="text-[#FFFDF8] dark:text-[#17233D]" />

        {/* Structured Content Sections */}
        {spec.sections.map((sec) => {
          const isInk = sec.ground === 'ink';
          return (
            <section
              key={sec.heading}
              className={`${groundClass[sec.ground]} py-16 sm:py-20 border-b border-[#DDD4BF]/60 dark:border-[#2C3D63]`}
            >
              <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <Reveal className="lg:col-span-7 space-y-4">
                  {sec.badge && (
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        isInk
                          ? 'bg-[#E7CB62] text-[#17233D]'
                          : 'bg-[#F0EBDD] dark:bg-[#202F4F] text-[#17233D] dark:text-[#FFFDF8]'
                      }`}
                    >
                      {sec.badge}
                    </span>
                  )}
                  <h2 className="font-display font-bold tracking-tight text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.08]">
                    {sec.heading}
                  </h2>
                  <p className={`text-sm sm:text-base leading-relaxed ${isInk ? 'text-[#C2CDE0]' : 'opacity-85'}`}>
                    {sec.body}
                  </p>
                  {sec.bullets && (
                    <ul className="space-y-2.5 pt-2">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-sm">
                          <span className="w-5 h-5 rounded-full bg-[#E7CB62] text-[#17233D] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>

                {sec.noteTitle && (
                  <Reveal className="lg:col-span-5" delay={0.1}>
                    <MessageSlip
                      tone={isInk ? 'yellow' : 'blue'}
                      title={sec.noteTitle}
                      note={sec.noteText}
                    />
                  </Reveal>
                )}
              </div>
            </section>
          );
        })}

        {/* Optional FAQ Accordion */}
        {spec.faqs && (
          <section className="ground-white py-16 sm:py-20">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold">Key Questions</h2>
                <HandwrittenAnnotation arrow="left" className="text-[#536FD9]">
                  Straight answers
                </HandwrittenAnnotation>
              </div>
              <AccordionList items={spec.faqs} />
            </div>
          </section>
        )}

        {/* Optional Contact Desk Form */}
        {spec.showContactForm && (
          <section className="ground-paper py-16 sm:py-20 border-t border-[#DDD4BF] dark:border-[#2C3D63]">
            <div className="max-w-3xl mx-auto px-5 sm:px-8">
              <PaperCard ruledHeader="Leave a Research or Accessibility Note">
                {contactSent ? (
                  <div className="p-6 text-center space-y-3">
                    <p className="font-display font-bold text-xl text-[#34785B]">
                      Note Recorded Locally
                    </p>
                    <p className="text-sm text-[#495674] dark:text-[#C2CDE0]">
                      Thank you for sharing feedback. Remember you can also test live workflows immediately using the demo accounts on the Login page.
                    </p>
                    <EditorialButton variant="primary" onClick={() => setContactSent(false)}>
                      Send Another Note
                    </EditorialButton>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="text-xs font-bold block mb-1">
                          Your Name *
                        </label>
                        <input
                          id="contact-name"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                          placeholder="e.g., Prof. Elena Ward"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="text-xs font-bold block mb-1">
                          Email *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                          placeholder="name@institution.edu"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-msg" className="text-xs font-bold block mb-1">
                        Message *
                      </label>
                      <textarea
                        id="contact-msg"
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3E9] dark:bg-[#10182C] border border-[#DDD4BF] dark:border-[#2C3D63] text-sm"
                        placeholder="Share questions about dyslexia comfort, CLEAR dataset provenance, or institutional pilots..."
                      />
                    </div>
                    <EditorialButton type="submit" variant="primary">
                      <Send className="w-4 h-4" />
                      <span>Submit Desk Note</span>
                    </EditorialButton>
                  </form>
                )}
              </PaperCard>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <AccessibilityToolbar />
    </div>
  );
};
