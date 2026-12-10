'use client';

import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { AccessibilityToolbar } from '../components/AccessibilityToolbar';
import { HeroSection } from '../components/hero/HeroSection';
import { ProblemTransformSection } from '../components/storytelling/ProblemTransformSection';
import { IntelligenceEngineSection } from '../components/storytelling/IntelligenceEngineSection';
import { ReadingStudioShowcase } from '../components/storytelling/ReadingStudioShowcase';
import { ScienceBehindSection } from '../components/storytelling/ScienceBehindSection';
import { LearnerProfileSection } from '../components/storytelling/LearnerProfileSection';
import {
  EducatorShowcaseSection,
  ResearchShowcaseSection,
} from '../components/storytelling/EducatorResearchSections';
import { FinalCTASection } from '../components/storytelling/FinalCTASection';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col ground-paper overflow-x-clip">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ProblemTransformSection />
        <IntelligenceEngineSection />
        <ReadingStudioShowcase />
        <ScienceBehindSection />
        <LearnerProfileSection />
        <EducatorShowcaseSection />
        <ResearchShowcaseSection />
        <FinalCTASection />
      </main>
      <Footer waveBackdropClassName="ground-highlight" />
      <AccessibilityToolbar />
    </div>
  );
}
