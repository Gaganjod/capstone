import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(180),
  password: z.string().min(6).max(128),
  role: z.enum(['STUDENT', 'TEACHER', 'RESEARCHER']).optional(),
  age: z.number().int().min(4).max(99).optional(),
  gradeLevel: z.string().max(40).optional(),
  dyslexiaSeverity: z.enum(['MILD', 'MODERATE', 'SEVERE']).optional(),
  school: z.string().max(140).optional(),
  consentAccepted: z.boolean().default(true),
  guardianEmail: z.string().email().optional().or(z.literal('')),
  guardianConsentVerified: z.boolean().optional(),
  researchConsentOptIn: z.boolean().optional(),
  speechRecognitionConsent: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const clerkExchangeSchema = z.object({
  clerkToken: z.string().min(20),
  role: z.enum(['STUDENT', 'TEACHER', 'RESEARCHER']).optional(),
  email: z.string().email().optional(),
  name: z.string().min(1).max(120).optional(),
  researchConsentOptIn: z.boolean().optional(),
  speechRecognitionConsent: z.boolean().optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export const consentUpdateSchema = z.object({
  consentAccepted: z.boolean().optional(),
  researchConsentOptIn: z.boolean().optional(),
  speechRecognitionConsent: z.boolean().optional(),
  guardianConsentVerified: z.boolean().optional(),
  guardianEmail: z.string().email().optional(),
});

export const accessibilityUpdateSchema = z.object({
  studentId: z.string().optional(),
  fontSize: z.enum(['small', 'medium', 'large', 'extra-large']).optional(),
  fontFamily: z.enum(['OpenDyslexic', 'Lexend', 'Inter', 'System']).optional(),
  letterSpacing: z.enum(['normal', 'wide', 'extra-wide']).optional(),
  wordSpacing: z.enum(['normal', 'wide', 'extra-wide']).optional(),
  lineSpacing: z.enum(['normal', 'comfortable', 'large']).optional(),
  readingWidth: z.enum(['narrow', 'comfortable', 'wide']).optional(),
  pageTint: z.enum(['default', 'cream', 'sage', 'blue', 'night']).optional(),
  readingSpeed: z.number().min(0.5).max(2.0).optional(),
  audioAutoPlay: z.boolean().optional(),
  highlightReading: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  focusOverlay: z.boolean().optional(),
  lineFocus: z.boolean().optional(),
  paragraphFocus: z.boolean().optional(),
  reducedMotion: z.boolean().optional(),
  theme: z.enum(['light', 'dark']).optional(),
});

export const goalsUpdateSchema = z.object({
  dailyGoalMinutes: z.number().int().min(5).max(180).optional(),
  weeklyChapterGoal: z.number().int().min(1).max(20).optional(),
});

export const attemptCreateSchema = z.object({
  studentId: z.string().min(1),
  lessonId: z.string().min(1),
  questionId: z.string().min(1),
  chosenOption: z.number().int().min(0).max(10),
  isCorrect: z.boolean(),
  responseTimeMs: z.number().min(0).max(600000).default(5000),
  modalityUsed: z.enum(['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT']).default('AUDIO_TEXT'),
  hintUsed: z.boolean().default(false),
  retryCount: z.number().int().min(0).default(0),
  engineType: z.enum(['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE']).default('ML_ADAPTIVE'),
});

export const readingSessionSchema = z.object({
  studentId: z.string().min(1),
  lessonId: z.string().min(1),
  modalityUsed: z.enum(['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT']).optional(),
  readingSpeed: z.number().min(0.5).max(2.0).optional(),
  pageTint: z.enum(['default', 'cream', 'sage', 'blue', 'night']).optional(),
  simplifiedModeUsed: z.boolean().optional(),
  lineFocusUsed: z.boolean().optional(),
  durationSeconds: z.number().min(0).max(7200).optional(),
  wordsTotal: z.number().int().min(0).optional(),
  wordsMatched: z.number().int().min(0).optional(),
  oralAccuracy: z.number().min(0).max(100).optional(),
  wordsPerMinute: z.number().min(0).max(400).optional(),
  missedWords: z.array(z.string().max(60)).max(50).optional(),
  speechConsentGiven: z.boolean().optional(),
  completed: z.boolean().optional(),
  engineType: z.enum(['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE']).default('ML_ADAPTIVE'),
});

export const readingAccuracySchema = z.object({
  readingAccuracy: z.number().min(0).max(100),
  wordsPerMinute: z.number().min(1).max(400).optional(),
  lessonId: z.string().optional(),
  speechConsentGiven: z.boolean().default(true),
});

export const assessmentSubmitSchema = z.object({
  studentId: z.string().min(1),
  readingScore: z.number().min(0).max(100),
  comprehensionScore: z.number().min(0).max(100),
  averageResponseTimeMs: z.number().min(100).max(300000),
  errorCount: z.number().int().min(0).max(100),
});

export const createLessonSchema = z.object({
  courseId: z.string().optional(),
  title: z.string().min(3).max(220),
  summary: z.string().min(5).max(600),
  content: z.string().min(20).max(20000),
  simplifiedContent: z.string().max(20000).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  order: z.number().int().min(1).optional(),
  vocabularyGlossary: z
    .array(
      z.object({
        term: z.string().min(1).max(80),
        simpleDefinition: z.string().min(2).max(400),
        example: z.string().max(400).optional(),
      })
    )
    .max(25)
    .optional(),
  questions: z
    .array(
      z.object({
        questionText: z.string().min(5).max(600),
        options: z.array(z.string().min(1)).min(2).max(6),
        correctAnswer: z.number().int().min(0).max(5),
        explanation: z.string().min(3).max(1000),
        simplifiedExplanation: z.string().max(600).optional(),
        difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
        concept: z.string().max(120).optional(),
      })
    )
    .optional(),
});

export const simplifySchema = z.object({
  text: z.string().min(10).max(10000),
  readingLevel: z.string().max(40).optional(),
  studentId: z.string().optional(),
});

export const vocabExplainSchema = z.object({
  word: z.string().min(1).max(80),
  contextSentence: z.string().max(600).optional(),
  studentId: z.string().optional(),
});

export const generateQuestionsSchema = z.object({
  lessonId: z.string().optional(),
  lessonText: z.string().min(15).max(15000),
  lessonTitle: z.string().max(220).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  concept: z.string().max(100).optional(),
  studentId: z.string().optional(),
});

export const generateChapterSchema = z.object({
  topic: z.string().max(200).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  chapterNumber: z.number().int().min(1).max(500).optional(),
  studentId: z.string().optional(),
});

export const createExperimentSchema = z.object({
  name: z.string().min(3).max(180),
  hypothesis: z.string().min(10).max(600),
  description: z.string().min(10).max(1500),
  enginesCompared: z
    .array(z.enum(['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE']))
    .min(2)
    .max(3)
    .default(['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE']),
});

export const registerDatasetSchema = z.object({
  name: z.string().min(2).max(160),
  sourceName: z.string().min(2).max(200),
  sourceUrl: z.string().min(4).max(400),
  license: z.string().min(2).max(120),
  permittedUsage: z.string().min(4).max(600),
  mlTask: z.enum([
    'READABILITY_REGRESSION',
    'MODALITY_CLASSIFICATION',
    'DIFFICULTY_CLASSIFICATION',
    'PERFORMANCE_PREDICTION',
    'EYE_TRACKING_BENCHMARK',
  ]),
  featureSchema: z.array(z.string()).max(100),
  recordCount: z.number().int().min(0),
  participantCount: z.number().int().min(0).default(0),
  storagePath: z.string().min(1),
  isSimulated: z.boolean().default(false),
});

export const trainModelSchema = z.object({
  mlTask: z
    .enum([
      'READABILITY_REGRESSION',
      'MODALITY_CLASSIFICATION',
      'DIFFICULTY_CLASSIFICATION',
      'PERFORMANCE_PREDICTION',
      'EYE_TRACKING_BENCHMARK',
    ])
    .default('MODALITY_CLASSIFICATION'),
  modelType: z.enum(['auto', 'xgboost', 'gbc', 'random_forest']).default('xgboost'),
  nSamples: z.number().int().min(50).max(20000).optional(),
  seed: z.number().int().min(0).optional(),
  datasetId: z.string().optional(),
});

export const predictReadabilitySchema = z.object({
  text: z.string().min(20).max(20000),
});
