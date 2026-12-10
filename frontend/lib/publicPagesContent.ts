export interface EditorialSectionBlock {
  badge?: string;
  heading: string;
  body: string;
  bullets?: string[];
  noteTitle?: string;
  noteText?: string;
  ground: 'paper' | 'white' | 'blue' | 'pink' | 'ink';
}

export interface EditorialPageSpec {
  slug: string;
  title: string;
  metaDescription: string;
  eyebrow: string;
  heroHeadline: string;
  highlightWord: string;
  heroLead: string;
  annotation: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  sections: EditorialSectionBlock[];
  faqs?: { q: string; a: string }[];
  showContactForm?: boolean;
}

export const PUBLIC_PAGES: Record<string, EditorialPageSpec> = {
  platform: {
    slug: 'platform',
    title: 'Platform Overview',
    metaDescription:
      'Explore how AdaptLearn AI combines dynamic learner modeling, multimodal Reading Studio controls, XGBoost predictions, and SHAP explainability.',
    eyebrow: 'Platform Architecture',
    heroHeadline: 'One learning journal shaped by four aligned',
    highlightWord: 'engines.',
    heroLead:
      'AdaptLearn AI unites a distraction-free Next.js studio, Express TypeScript APIs, 21 MongoDB collections, and a Python FastAPI ML & SHAP service.',
    annotation: 'Every step connects back to real telemetry.',
    primaryCta: { label: 'Open Student Portal', href: '/student' },
    secondaryCta: { label: 'Read Research Workbench', href: '/research' },
    sections: [
      {
        badge: '01 · Reading Layer',
        heading: 'Comfort first, without sensory overload',
        body: 'Learners choose Lexend or OpenDyslexic typography, background tints, line focus, word/letter spacing, and synchronized device speech playback.',
        bullets: [
          'Word-level highlighting synchronized to Web Speech playback rate',
          'Consent-first pronunciation fluency check (audio never uploaded without explicit permission)',
          'Optional passage simplification and click-to-explain vocabulary cards',
        ],
        noteTitle: 'Reading Studio',
        noteText: 'Zero parallax or background noise ever enters the reading workspace.',
        ground: 'white',
      },
      {
        badge: '02 · Intelligence & XAI',
        heading: 'Transparent ML recommendations across three modalities',
        body: 'Four independent FastAPI models score text difficulty (CLEAR Corpus), recommend modality and challenge tier (GroupKFold XGBoost + Random Forest), and forecast next-session progress with SHAP.',
        bullets: [
          'Model A: CLEAR 4,724-passage readability estimator (BT_easiness regression)',
          'Model B & C: Modality (TEXT / AUDIO_TEXT / HIGHLIGHTED_TEXT) & Difficulty tiers',
          'Model D: Temporal trajectory forecast + SHAP driver attribution',
        ],
        noteTitle: 'Explainable AI',
        noteText: 'Missing telemetry disclosures and clinical non-diagnosis notes are embedded on every explanation card.',
        ground: 'blue',
      },
    ],
  },

  'platform/adaptive-learning': {
    slug: 'platform/adaptive-learning',
    title: 'Adaptive Learning Loop',
    metaDescription:
      'How exponential moving averages (EMA), ML predictions, and post-session re-adaptation guide learners calmly forward.',
    eyebrow: 'Adaptive Engine',
    heroHeadline: 'Learning pacing that adjusts after every',
    highlightWord: 'chapter.',
    heroLead:
      'Instead of abrupt jumps, AdaptLearn updates learner accuracy, comprehension, latency, and modality performance using smooth moving averages before invoking XGBoost.',
    annotation: 'Smooth transitions build learner confidence.',
    primaryCta: { label: 'Try Baseline Screener', href: '/student/assessment' },
    secondaryCta: { label: 'Inspect Learner Analytics', href: '/student/progress' },
    sections: [
      {
        badge: '01 · State Modeling',
        heading: 'Comparing audio-supported vs. text-only fluency',
        body: 'By tracking separate EMA scores for audio-assisted sessions and unassisted reading sessions, AdaptLearn spots when synchronized audio removes decoding bottlenecks.',
        bullets: [
          'Exponential moving average smoothing prevents single-quiz noise from swinging difficulty',
          'Automatic post-session recommendation refresh in AttemptController',
          'Supports NON_ADAPTIVE, RULE_BASED, and ML_ADAPTIVE comparison cohorts',
        ],
        noteTitle: 'Post-Session Sync',
        noteText: 'Completing a Reading Studio chapter immediately computes the next tailored lesson recommendation.',
        ground: 'paper',
      },
    ],
  },

  'platform/multimodal-learning': {
    slug: 'platform/multimodal-learning',
    title: 'Multimodal Learning',
    metaDescription:
      'Discover how TEXT, AUDIO_TEXT, and HIGHLIGHTED_TEXT presentations reduce reading fatigue for neurodiverse minds.',
    eyebrow: 'Multimodal Support',
    heroHeadline: 'Meet every reader in their strongest',
    highlightWord: 'channel.',
    heroLead:
      'Not every student benefits from identical assistance. AdaptLearn dynamically recommends plain focus text, bimodal synchronized audio, or guided visual highlighting.',
    annotation: 'Personalized support without stigma.',
    primaryCta: { label: 'Launch Reading Studio', href: '/student/learn/lesson-1' },
    sections: [
      {
        badge: '01 · Modalities',
        heading: 'Three distinct reading configurations',
        body: 'Each modality modifies how passages present words, contrast, and narration while capturing comprehension timing uniformly.',
        bullets: [
          'TEXT: Clean typography with configurable reading width for independent fluency',
          'AUDIO_TEXT: Synchronized spoken narration matched to highlighted active words',
          'HIGHLIGHTED_TEXT: Visual line focus and contrast cueing for tracking stability',
        ],
        noteTitle: 'Choice Remains Yours',
        noteText: 'Recommendations guide setup, but students can adjust every setting anytime.',
        ground: 'blue',
      },
    ],
  },

  'platform/reading-studio': {
    slug: 'platform/reading-studio',
    title: 'Reading Studio',
    metaDescription:
      'Explore the AdaptLearn Reading Studio: dyslexia-friendly typography, paper tints, line focus, voice playback, and vocabulary help.',
    eyebrow: 'Focused Reading Workspace',
    heroHeadline: 'A calm digital legal pad built for deep',
    highlightWord: 'comprehension.',
    heroLead:
      'Designed specifically to minimize visual crowding, glares, and erratic eye skips—without distracting animations anywhere near the reading passage.',
    annotation: 'Accessibility comes before visual spectacle.',
    primaryCta: { label: 'Open Live Studio', href: '/student/learn/lesson-1' },
    secondaryCta: { label: 'Customize Preferences', href: '/student/preferences' },
    sections: [
      {
        badge: '01 · Studio Controls',
        heading: 'Every spacing, font, and tint control in one drawer',
        body: 'Built cleanly around Lexend and OpenDyslexic typography with four soothing paper grounds: Warm Cream, Sage Green, Cloud Blue, and Midnight Ink.',
        bullets: [
          'Letter spacing, word spacing, line height & column width tokens',
          'Paragraph focus & subtle reading ruler mode',
          'Gemini structured JSON chapter simplification, hints & vocabulary explanations',
        ],
        noteTitle: 'Private by Default',
        noteText: 'Browser SpeechRecognition fluency checks never trigger or transmit raw audio unless explicitly opted in.',
        ground: 'white',
      },
    ],
  },

  'platform/explainable-ai': {
    slug: 'platform/explainable-ai',
    title: 'Explainable AI (SHAP)',
    metaDescription:
      'Inspect how SHAP TreeExplainer reveals exact positive and negative learner feature contributions behind every AdaptLearn recommendation.',
    eyebrow: 'Explainable AI',
    heroHeadline: 'Clear explanations behind every AI',
    highlightWord: 'decision.',
    heroLead:
      'Learners and educators deserve more than opaque scores. AdaptLearn computes genuine per-class SHAP TreeExplainer values across tree models and exposes uncertainty disclosures.',
    annotation: "Understand why—never just 'trust the model.'",
    primaryCta: { label: 'Inspect Research SHAP Lab', href: '/research' },
    sections: [
      {
        badge: '01 · Accountability',
        heading: 'Per-prediction TreeExplainer waterfall breakdowns',
        body: 'Each recommendation logs what modality was chosen, exact base value, feature deltas, model confidence, and unmeasured factors omitted from the feature vector.',
        bullets: [
          'Separates feature importance from causal diagnosis claims',
          'Logs transparent shapAvailable: false fallback messages when offline',
          'Exposes observed learner state vector side-by-side with predictions',
        ],
        noteTitle: 'No Invented Rationales',
        noteText: 'When SHAP cannot run, AdaptLearn reports it transparently instead of fabricating numbers.',
        ground: 'ink',
      },
    ],
  },

  'platform/ai-technology': {
    slug: 'platform/ai-technology',
    title: 'AI & Full-Stack Architecture',
    metaDescription:
      'Technical deep dive into Next.js 14, Express TypeScript, MongoDB Atlas 21-collection schema, FastAPI XGBoost, MLflow, and Gemini API.',
    eyebrow: 'Engineering Stack',
    heroHeadline: 'Modern TypeScript meets reproducible',
    highlightWord: 'MLOps.',
    heroLead:
      'Built across Next.js App Router, GSAP ScrollTrigger, Express/Zod REST APIs, MongoDB Atlas with Mongoose, FastAPI, XGBoost, SHAP, MLflow, and Gemini structured JSON.',
    annotation: 'OpenAPI documented and containerized via Docker.',
    primaryCta: { label: 'Open MLOps Console', href: '/training' },
    secondaryCta: { label: 'View Research Methodology', href: '/research/methodology' },
    sections: [
      {
        badge: '01 · Core Stack',
        heading: 'Engineered for reproducibility & separation of concerns',
        body: 'Model training jobs never block student APIs, generated AI chapters undergo Zod validation, and model artifacts version deterministically inside FastAPI + MLflow.',
        bullets: [
          '21 normalized MongoDB collections (users, learner_states, recommendations, training_runs, model_versions...)',
          'JWT + refresh token rotation, bcrypt password hashing & strict RBAC',
          'Playwright Chrome E2E, Node backend test runner & Python pytest suite',
        ],
        noteTitle: 'No Ephemeral Locks',
        noteText: 'Designed to pair Vercel frontend hosting with persistent Express, FastAPI, and MongoDB Atlas instances.',
        ground: 'blue',
      },
    ],
  },

  'research/methodology': {
    slug: 'research/methodology',
    title: 'Research Methodology & Dataset Provenance',
    metaDescription:
      'Participant-grouped cross-validation, CLEAR Corpus licensing & features, isolated ETDD70 eye-tracking provenance, and ethical guardrails.',
    eyebrow: 'Scientific Integrity',
    heroHeadline: 'Rigorous validation with honest data',
    highlightWord: 'provenance.',
    heroLead:
      'Incompatible clinical datasets are never blended under false labels. Every ML pipeline documents source licenses, split strategies, and synthetic-vs-real cohort flags.',
    annotation: 'Participant-level splits prevent data leakage.',
    primaryCta: { label: 'Open Research Studio', href: '/research' },
    sections: [
      {
        badge: '01 · Public Corpus Integration',
        heading: 'Four separated modeling tasks, zero label conflation',
        body: 'Model A trains on the open CLEAR Corpus (4,724 passages). Models B and C use GroupKFold over participant IDs. Model D evaluates chronologically forward.',
        bullets: [
          'CLEAR Corpus (4,724 real excerpts) mapped strictly to Model A Readability Regression',
          'ETDD70 eye-tracking documented and isolated—never mislabeled as classroom modality outcomes',
          'Demo cohort rows explicitly marked with isDemoData: true and toggleable in Research Workbench',
        ],
        noteTitle: 'Honest Evaluation',
        noteText: 'Welch t-test outputs and accuracy metrics appear strictly as computed from persisted cohort sessions.',
        ground: 'white',
      },
    ],
  },

  educators: {
    slug: 'educators',
    title: 'For Educators',
    metaDescription:
      'How AdaptLearn AI equips teachers with cohort analytics, CLEAR readability validation, SHAP intervention insights, and curriculum publishing.',
    eyebrow: 'Educator Partnership',
    heroHeadline: 'Actionable classroom insight on every',
    highlightWord: 'student.',
    heroLead:
      'Spot who thrives with paired narration, evaluate passage readability with CLEAR Model A before assigning readings, and export structured cohort reports.',
    annotation: 'Designed for teachers—never clinical gatekeeping.',
    primaryCta: { label: 'Open Teacher Dashboard', href: '/teacher' },
    secondaryCta: { label: 'View Demo Sign-In', href: '/login' },
    sections: [
      {
        badge: '01 · Educator Toolkit',
        heading: 'From chapter authoring to individualized interventions',
        body: 'Role-protected educator dashboards bring together class accuracy timelines, modality deltas, student support flags, Model D next-session trajectories, and SHAP explanations.',
        bullets: [
          'One-click Model A CLEAR readability scoring inside chapter authoring',
          'Individual student SHAP audit and Model D outlook panel',
          'Instant CSV and JSON classroom analytics exports',
        ],
        noteTitle: 'Demo Educator Ready',
        noteText: 'Test live educator workflows anytime via the one-click Educator login on /login.',
        ground: 'pink',
      },
    ],
  },

  accessibility: {
    slug: 'accessibility',
    title: 'Accessibility Philosophy',
    metaDescription:
      'Dyslexia-first reading design, configurable visual comfort, WCAG 2.2 AA navigation, reduced motion, and non-diagnostic ethics.',
    eyebrow: 'Inclusive Design',
    heroHeadline: 'Accessible from typography out to motion',
    highlightWord: 'restraint.',
    heroLead:
      'Every neurodiverse learner has unique sensory needs. AdaptLearn never assumes one dyslexia preset fits everyone—giving full control over fonts, paper tints, spacing, audio speed, and reduced motion.',
    annotation: 'Comfort is built into every token.',
    primaryCta: { label: 'Open Accessibility Controls', href: '/student/preferences' },
    secondaryCta: { label: 'Accessibility Statement', href: '/accessibility-statement' },
    sections: [
      {
        badge: '01 · Sensory & Keyboard Standards',
        heading: 'Calm interfaces designed to lower visual fatigue',
        body: 'Zero strobing effects, zero scroll-jacked text inside reading studios, semantic landmarks, Escape dismissal across all dialogs/menus, and WCAG contrast verified ratios.',
        bullets: [
          'Gabarito UI headings, Lexend & OpenDyslexic reading typefaces, Kalam strictly for decorative marginalia',
          'Four tested reading grounds (Cream, Sage, Cloud Blue, Night Ink)',
          'Speech recognition and microphone usage gated behind informed explicit consent',
        ],
        noteTitle: 'Respectful Guardrails',
        noteText: 'Adaptive reading telemetry supports learning personalization—never screening or diagnosing disabilities.',
        ground: 'blue',
      },
    ],
  },

  about: {
    slug: 'about',
    title: 'About AdaptLearn AI',
    metaDescription:
      'Learn about the AdaptLearn AI capstone research project: Dynamic Learner Modeling for Multimodal Adaptive Learning Using Explainable AI.',
    eyebrow: 'About the Project',
    heroHeadline: 'Dynamic learner modeling with human',
    highlightWord: 'warmth.',
    heroLead:
      'Created around the research theme "Dynamic Learner Modeling for Multimodal Adaptive Learning Using Explainable AI", AdaptLearn pairs machine learning rigor with an inviting learning-journal design.',
    annotation: 'Research rigor meets everyday dignity.',
    primaryCta: { label: 'Explore Platform', href: '/platform' },
    secondaryCta: { label: 'Open FAQ', href: '/faq' },
    sections: [
      {
        badge: '01 · Core Research Statement',
        heading: 'Bridging multimodal comprehension telemetry and XAI',
        body: 'Conventional digital quizzes treat wrong answers uniformly without asking whether decoding load or modality mismatch caused friction. AdaptLearn measures modality benefit explicitly.',
        bullets: [
          'End-to-end persistence in MongoDB Atlas (adaptlearn_ai)',
          'Full SHAP explanations logged in recommendation_explanations for auditability',
          'Editorial journal aesthetics crafted to feel inspiring, calm, and mature',
        ],
        noteTitle: 'Capstone Impact',
        noteText: 'Built cleanly to serve real students, educators, and researchers end to end.',
        ground: 'paper',
      },
    ],
  },

  contact: {
    slug: 'contact',
    title: 'Contact & Research Inquiries',
    metaDescription:
      'Reach the AdaptLearn AI engineering & research team regarding accessibility feedback, dataset provenance, or institutional demos.',
    eyebrow: 'Get In Touch',
    heroHeadline: 'Questions, accessibility notes, or study',
    highlightWord: 'feedback.',
    heroLead:
      'Use this desk note to prepare an inquiry or inspect our live OpenAPI documentation and demo credentials.',
    annotation: 'We read every accessibility suggestion.',
    primaryCta: { label: 'Try Live Demo Accounts', href: '/login' },
    showContactForm: true,
    sections: [
      {
        badge: '01 · Direct Channels',
        heading: 'How to explore the platform right away',
        body: 'All three roles—Student (Alex), Educator, and Researcher—feature instant JWT demo sign-in buttons on the Login screen.',
        bullets: [
          'Student demo showcases Reading Studio, adaptive screener & Model D forecast',
          'Educator demo showcases CLEAR readability checker, class roster & CSV export',
          'Researcher demo inspects live vs. demo cohort experiments & opted-in SHAP audits',
        ],
        noteTitle: 'API Reference',
        noteText: 'Explore REST endpoints live at /api/docs on the Express backend.',
        ground: 'white',
      },
    ],
  },

  faq: {
    slug: 'faq',
    title: 'Frequently Asked Questions',
    metaDescription:
      'Common questions about how AdaptLearn AI helps dyslexic readers, protects student audio privacy, computes SHAP, and evaluates datasets.',
    eyebrow: 'Help & Answers',
    heroHeadline: 'Straightforward answers about how',
    highlightWord: 'AdaptLearn works.',
    heroLead:
      'Clear explanations covering educational safety, privacy, machine learning reproducibility, and classroom setup.',
    annotation: 'Transparency first.',
    primaryCta: { label: 'Start Reading Session', href: '/student' },
    sections: [],
    faqs: [
      {
        q: 'Does AdaptLearn AI diagnose dyslexia or learning disabilities?',
        a: 'No. AdaptLearn AI is an instructional adaptation and educational technology platform. Its models estimate reading presentation preferences (Text, Audio+Text, Highlighted Text), difficulty tiers, and reading progress outlooks—never clinical conditions.',
      },
      {
        q: 'Is student voice audio recorded or uploaded automatically?',
        a: 'No. Spoken fluency checks run using explicit learner/guardian consent, rely on on-device browser speech recognition APIs where available, and store only aggregate accuracy and words-per-minute metrics—with raw audio upload disabled.',
      },
      {
        q: 'How are CLEAR Corpus and synthetic trajectories kept separate?',
        a: 'Model A (Readability) trains exclusively on 4,724 excerpts from the open CLEAR Corpus. Cohort experiments tag seeded demonstration rows cleanly with isDemoData: true so researchers can toggle "Live Study Sessions Only" at any time.',
      },
      {
        q: 'What if the Python ML service or Gemini API key is temporarily offline?',
        a: 'AdaptLearn handles degraded dependencies gracefully with explicit notice flags (e.g., shapAvailable: false) and deterministic fallback passages/explanations—never fabricating SHAP values or evaluation accuracy.',
      },
    ],
  },

  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy & Learner Consent',
    metaDescription:
      'Data minimization, child/guardian consent safeguards, on-device speech protections, and GDPR-style export/deletion controls in AdaptLearn AI.',
    eyebrow: 'Privacy & Ethics',
    heroHeadline: 'Protecting young learners with strict data',
    highlightWord: 'minimization.',
    heroLead:
      'Sensitive reading telemetry and minor learner accounts receive role-based access control, explicit opt-in research gates, audit logs, and personal data export/deletion endpoints.',
    annotation: 'Consent before collection, always.',
    primaryCta: { label: 'Manage Student Profile', href: '/student/profile' },
    sections: [
      {
        badge: '01 · Core Privacy Controls',
        heading: 'Built-in technical safeguards across MongoDB & APIs',
        body: 'Users control research cohort participation explicitly via researchConsentOptIn and speechRecognitionConsent flags.',
        bullets: [
          'Researcher endpoints strictly strip PII and filter exclusively to researchConsentOptIn: true profiles',
          'Password hashes use bcrypt; refresh sessions enforce token hashing & revocation',
          'Audit logs track sensitive data exports, account deletions, and ML version changes',
        ],
        noteTitle: 'Your Data Controls',
        noteText: 'Export JSON records or trigger account deletion cleanly under /student/profile.',
        ground: 'paper',
      },
    ],
  },

  terms: {
    slug: 'terms',
    title: 'Terms of Educational Use',
    metaDescription:
      'Terms governing responsible educational usage of AdaptLearn AI across student, educator, and research accounts.',
    eyebrow: 'Platform Terms',
    heroHeadline: 'Responsible educational guidelines for',
    highlightWord: 'every role.',
    heroLead:
      'AdaptLearn AI empowers learners, teachers, and researchers to evaluate adaptive educational workflows without substituting clinical assessment.',
    annotation: 'Designed for transparent research & instruction.',
    primaryCta: { label: 'Review Privacy Controls', href: '/privacy' },
    sections: [
      {
        badge: '01 · Permitted Educational Scope',
        heading: 'Supporting teachers and learners safely',
        body: 'AI-generated chapters, simplified rewrites, hints, and ML recommendations serve strictly as educational aids subject to teacher oversight and student preference.',
        bullets: [
          'Zero medical diagnostic interpretation permitted from telemetry',
          'Educators respect role-based confidentiality of assigned cohort analytics',
          'Public dataset usage complies with original CLEAR / ETDD70 attribution licenses',
        ],
        noteTitle: 'Educational Integrity',
        noteText: 'Model outputs always include confidence levels and limitation disclosures.',
        ground: 'white',
      },
    ],
  },

  'accessibility-statement': {
    slug: 'accessibility-statement',
    title: 'Accessibility Statement',
    metaDescription:
      'AdaptLearn AI commitment to WCAG 2.2 AA compliance, keyboard accessibility, reduced motion, and neurodiverse reading ergonomics.',
    eyebrow: 'WCAG 2.2 AA Pledge',
    heroHeadline: 'Measurable standards for readable,',
    highlightWord: 'inclusive UI.',
    heroLead:
      'Every interactive control, Reading Studio overlay, navigation drawer, and data chart is engineered with semantic markup, keyboard shortcuts, high contrast, and motion safeguards.',
    annotation: 'Tested continuously with Playwright & Chrome.',
    primaryCta: { label: 'Adjust Preferences', href: '/student/preferences' },
    sections: [
      {
        badge: '01 · Accessibility Checklist',
        heading: 'Key technical accommodations implemented',
        body: 'We maintain both global Reading Comfort preferences and per-page structural keyboard support.',
        bullets: [
          'Full Escape-key closing & body scroll locking on overlays/drawers',
          'Configurable Lexend and OpenDyslexic font faces, letter/word spacing & line height',
          'GSAP & CSS respect OS prefers-reduced-motion as well as the toolbar reduced-motion toggle',
        ],
        noteTitle: 'Continuous QA',
        noteText: 'Headless Chrome audits verify color contrast and zero runtime accessibility regressions.',
        ground: 'blue',
      },
    ],
  },

  changelog: {
    slug: 'changelog',
    title: 'Platform Changelog',
    metaDescription:
      'Release notes tracking AdaptLearn AI upgrades across Footing editorial UI, MongoDB migration, ML models A-D, and SHAP explainability.',
    eyebrow: 'Release Journal',
    heroHeadline: 'How the platform has evolved across',
    highlightWord: 'iterations.',
    heroLead:
      'From initial prototype to full 21-collection MongoDB Atlas persistence, 4-model FastAPI MLOps, and the Footing-inspired editorial transformation.',
    annotation: 'Built systematically, tested end-to-end.',
    primaryCta: { label: 'Open MLOps Versions', href: '/training' },
    sections: [
      {
        badge: 'v3.0 · Current',
        heading: 'Footing-Inspired Learning Journal & GSAP Motion Transformation',
        body: 'Introduced Paper/White/Ink/Blue/Marker-Yellow color grounds, Gabarito + Kalam + Lexend typography system, richer multi-category navigation with mobile drawer, and 13-section editorial storytelling alongside all live ML/MongoDB integrations.',
        bullets: [
          'Added GSAP ScrollTrigger & React lifecycle-safe animations with reduced-motion bypass',
          'Wired Model A CLEAR readability scoring inside Educator chapter authoring and Research probes',
          'Added Model D temporal reading trajectory forecasting with SHAP driver attributions',
          'Expanded full site architecture covering Student sub-views, FAQ, Methodology, and Governance pages',
        ],
        noteTitle: 'Architecture Integrity',
        noteText: 'Zero fake mock data—every student, educator, and research endpoint hits real APIs & MongoDB.',
        ground: 'paper',
      },
    ],
  },
};
