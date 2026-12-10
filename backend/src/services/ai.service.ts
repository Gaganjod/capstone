import crypto from 'crypto';
import axios from 'axios';
import { z } from 'zod';
import { ENV } from '../config/env';
import {
  AIInteractionModel,
  CourseModel,
  LessonModel,
  QuestionModel,
} from '../models';
import { SEED_LESSONS } from '../config/seedLessonsCatalog';
import { BadRequestError } from '../middleware/error.middleware';

const PROMPT_VERSION = 'v2.1.0';
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];

// Bounded in-memory TTL cache for deterministic prompt responses
interface CacheEntry {
  value: unknown;
  expiresAt: number;
}
const responseCache = new Map<string, CacheEntry>();

function getCached<T>(key: string): T | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached(key: string, value: unknown, ttlMs = 10 * 60 * 1000): void {
  if (responseCache.size >= 100) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  responseCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

const UNSAFE_TERMS = ['self-harm', 'suicide', 'explicit violence', 'pornography', 'hate speech'];

function isAgeAppropriate(text: string): boolean {
  const lower = text.toLowerCase();
  return !UNSAFE_TERMS.some((term) => lower.includes(term));
}

// Strict Zod schemas for structured GenAI JSON validation
const SimplifyResponseSchema = z.object({
  simplifiedText: z.string().min(15).max(8000),
  bulletPoints: z.array(z.string().min(4).max(300)).min(1).max(6),
});

const VocabResponseSchema = z.object({
  term: z.string().min(1).max(80),
  simpleDefinition: z.string().min(5).max(500),
  syllableBreakdown: z.string().min(1).max(120),
  exampleSentence: z.string().min(5).max(300),
  memoryTip: z.string().min(4).max(300),
});

const GeneratedQuestionSchema = z.object({
  questionText: z.string().min(8).max(400),
  options: z.array(z.string().min(1).max(240)).length(4),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().min(8).max(800),
  simplifiedExplanation: z.string().min(6).max(400),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  concept: z.string().min(2).max(100),
});

const GeneratedQuestionsArraySchema = z.array(GeneratedQuestionSchema).min(1).max(5);

const GeneratedChapterSchema = z.object({
  title: z.string().min(5).max(180),
  summary: z.string().min(10).max(500),
  category: z.string().min(2).max(80),
  content: z.string().min(60).max(4500),
  simplifiedContent: z.string().min(40).max(3500),
  vocabularyGlossary: z
    .array(
      z.object({
        term: z.string().min(1).max(60),
        simpleDefinition: z.string().min(5).max(300),
        example: z.string().min(5).max(300),
      })
    )
    .min(1)
    .max(6),
  questions: z.array(GeneratedQuestionSchema).min(2).max(5),
});

function shuffleQuestionOptions<T extends { options: string[]; correctAnswer: number }>(questions: T[]) {
  return questions.map((q) => {
    const indexed = q.options.map((opt, idx) => ({
      text: opt,
      isCorrect: idx === q.correctAnswer,
    }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    const newCorrectIdx = indexed.findIndex((item) => item.isCorrect);
    return {
      ...q,
      options: indexed.map((item) => item.text),
      correctAnswer: newCorrectIdx >= 0 ? newCorrectIdx : 0,
    };
  });
}

async function callGeminiJSON<T>(
  prompt: string,
  schema: z.ZodSchema<T>,
  maxOutputTokens = 1400
): Promise<{
  parsed: T;
  modelUsed: string;
  usage: { promptTokens?: number; completionTokens?: number; totalTokens?: number };
  latencyMs: number;
} | null> {
  const apiKey = ENV.GEMINI_API_KEY;
  if (!apiKey) return null;

  const startedAt = Date.now();
  for (const modelName of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.6,
              maxOutputTokens,
              responseMimeType: 'application/json',
            },
          },
          { timeout: 15000 }
        );

        const parts = res.data?.candidates?.[0]?.content?.parts || [];
        const rawText =
          parts.find((p: any) => !p?.thought && typeof p?.text === 'string')?.text ??
          parts[parts.length - 1]?.text;
        if (!rawText || !isAgeAppropriate(rawText)) continue;

        const parsedJson = JSON.parse(rawText);
        const validated = schema.parse(parsedJson);
        const usageMeta = res.data?.usageMetadata || {};

        return {
          parsed: validated,
          modelUsed: modelName,
          usage: {
            promptTokens: usageMeta.promptTokenCount || 0,
            completionTokens: usageMeta.candidatesTokenCount || 0,
            totalTokens: usageMeta.totalTokenCount || 0,
          },
          latencyMs: Date.now() - startedAt,
        };
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 404 || status === 400) break; // Try next model
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    }
  }
  return null;
}

export class AIService {
  static async logAIInteraction(params: {
    studentId?: string | null;
    userId?: string | null;
    promptType:
      | 'SIMPLIFY_TEXT'
      | 'GENERATE_HINT'
      | 'EXPLAIN_CONCEPT'
      | 'EXPLAIN_VOCABULARY'
      | 'GENERATE_QUESTION'
      | 'GENERATE_QUESTIONS'
      | 'GENERATE_CHAPTER'
      | 'PERSONALIZED_FEEDBACK';
    inputContent: string;
    outputContent: string;
    modelUsed: string;
    provider: 'gemini' | 'fallback';
    tokenUsage?: { promptTokens?: number; completionTokens?: number; totalTokens?: number };
    latencyMs?: number;
    cached?: boolean;
  }) {
    return AIInteractionModel.create({
      studentId: params.studentId || null,
      userId: params.userId || null,
      promptType: params.promptType,
      promptVersion: PROMPT_VERSION,
      inputContent: params.inputContent.slice(0, 19000),
      outputContent: params.outputContent.slice(0, 29000),
      modelUsed: params.modelUsed,
      provider: params.provider,
      tokenUsage: params.tokenUsage || {},
      latencyMs: params.latencyMs || 0,
      cached: Boolean(params.cached),
      moderationPassed: true,
    });
  }

  static async simplifyText(params: {
    text: string;
    readingLevel?: string;
    studentId?: string;
    userId?: string;
  }) {
    const cleanInput = params.text.trim();
    if (!isAgeAppropriate(cleanInput)) {
      throw new BadRequestError('Input flagged by content moderation policy');
    }

    const cacheKey = `simplify:${crypto.createHash('sha1').update(cleanInput).digest('hex')}`;
    const cached = getCached<any>(cacheKey);
    if (cached) {
      await this.logAIInteraction({
        studentId: params.studentId,
        userId: params.userId,
        promptType: 'SIMPLIFY_TEXT',
        inputContent: cleanInput,
        outputContent: cached.simplifiedText,
        modelUsed: cached.modelUsed,
        provider: cached.provider,
        cached: true,
      });
      return { ...cached, cached: true };
    }

    const prompt = `Rewrite the following educational passage into dyslexia-friendly plain English (${
      params.readingLevel || 'Intermediate'
    }). Use short active sentences, clear structure, and avoid confusing idioms while preserving exact facts.
Passage: """${cleanInput.slice(0, 3500)}"""
Return strict JSON: { "simplifiedText": "...", "bulletPoints": ["...", "..."] }`;

    const gemini = await callGeminiJSON(prompt, SimplifyResponseSchema, 900);
    if (gemini) {
      const payload = {
        originalText: cleanInput,
        simplifiedText: gemini.parsed.simplifiedText,
        bulletPoints: gemini.parsed.bulletPoints,
        readingEaseGain: 'Gemini Dyslexia-Friendly Rewrite',
        provider: 'gemini' as const,
        modelUsed: gemini.modelUsed,
        promptVersion: PROMPT_VERSION,
      };
      setCached(cacheKey, payload);
      await this.logAIInteraction({
        studentId: params.studentId,
        userId: params.userId,
        promptType: 'SIMPLIFY_TEXT',
        inputContent: cleanInput,
        outputContent: payload.simplifiedText,
        modelUsed: gemini.modelUsed,
        provider: 'gemini',
        tokenUsage: gemini.usage,
        latencyMs: gemini.latencyMs,
      });
      return payload;
    }

    // Controlled fallback rule simplifier
    const simplifiedText = cleanInput
      .replace(/consists of interacting organisms/gi, 'is a group of living things working together')
      .replace(/photosynthesis/gi, 'making plant food from sunlight')
      .replace(/bioluminescence/gi, 'natural light made by animals')
      .replace(/consequently/gi, 'so')
      .replace(/subsequently/gi, 'then')
      .replace(/utilize/gi, 'use')
      .replace(/predominantly/gi, 'mostly');

    const payload = {
      originalText: cleanInput,
      simplifiedText,
      bulletPoints: [
        'Shortened technical phrases into everyday language',
        'Highlighted clear cause-and-effect wording',
      ],
      readingEaseGain: 'Controlled Fallback Simplifier',
      provider: 'fallback' as const,
      modelUsed: 'rule-simplifier-v1',
      promptVersion: PROMPT_VERSION,
    };
    setCached(cacheKey, payload);
    await this.logAIInteraction({
      studentId: params.studentId,
      userId: params.userId,
      promptType: 'SIMPLIFY_TEXT',
      inputContent: cleanInput,
      outputContent: simplifiedText,
      modelUsed: 'rule-simplifier-v1',
      provider: 'fallback',
    });
    return payload;
  }

  static async explainVocabulary(params: {
    word: string;
    contextSentence?: string;
    studentId?: string;
    userId?: string;
  }) {
    const cleanWord = params.word.replace(/[^\w\s-]/g, '').trim();
    if (!cleanWord) throw new BadRequestError('Word parameter is required');

    const cacheKey = `vocab:${cleanWord.toLowerCase()}`;
    const cached = getCached<any>(cacheKey);
    if (cached) return { ...cached, cached: true };

    const prompt = `You are a supportive reading tutor for students with dyslexia.
Explain the word "${cleanWord}" used in context: "${(params.contextSentence || '').slice(0, 400)}".
Return strict JSON:
{
  "term": "${cleanWord}",
  "simpleDefinition": "1 clear sentence",
  "syllableBreakdown": "syl-la-bles",
  "exampleSentence": "Short everyday sentence using the word",
  "memoryTip": "Short phonetic or visual cue"
}`;

    const gemini = await callGeminiJSON(prompt, VocabResponseSchema, 400);
    if (gemini) {
      const payload = {
        word: cleanWord,
        pronunciationHint: gemini.parsed.memoryTip,
        ...gemini.parsed,
        provider: 'gemini',
        modelUsed: gemini.modelUsed,
      };
      setCached(cacheKey, payload);
      await this.logAIInteraction({
        studentId: params.studentId,
        userId: params.userId,
        promptType: 'EXPLAIN_VOCABULARY',
        inputContent: cleanWord,
        outputContent: JSON.stringify(gemini.parsed),
        modelUsed: gemini.modelUsed,
        provider: 'gemini',
        tokenUsage: gemini.usage,
        latencyMs: gemini.latencyMs,
      });
      return payload;
    }

    const syllables =
      cleanWord.length > 5
        ? `${cleanWord.slice(0, Math.ceil(cleanWord.length / 2))}-${cleanWord.slice(
            Math.ceil(cleanWord.length / 2)
          )}`
        : cleanWord;
    const payload = {
      word: cleanWord,
      term: cleanWord,
      simpleDefinition: `"${cleanWord}" is an important vocabulary word from this reading passage.`,
      syllableBreakdown: syllables,
      exampleSentence: params.contextSentence || `Look at how "${cleanWord}" fits in this sentence.`,
      memoryTip: `Break it into parts ("${syllables}") and listen with bimodal audio.`,
      pronunciationHint: `Break into parts: ${syllables}`,
      provider: 'fallback',
      modelUsed: 'vocab-fallback-v1',
    };
    setCached(cacheKey, payload);
    return payload;
  }

  static async generateHint(questionText: string, concept: string, errorCount: number = 1) {
    const hints = [
      `Focus on the clue about '${concept}'. Which action in the passage matches this question?`,
      `Try listening to the highlighted sentence with Bimodal Audio at 0.75x speed.`,
      `Narrow down the options by removing the choices that aren't mentioned in the story.`,
    ];
    return {
      hintText: hints[Math.min(Math.max(0, errorCount - 1), hints.length - 1)],
      concept,
      hintLevel: errorCount,
    };
  }

  static async generateExplanation(
    concept: string,
    studentAnswer: string,
    _correctAnswer: string
  ) {
    return {
      explanationText: `Nice effort! Let's review how '${concept}' appears in the passage so the key clue stands out clearly.`,
      concept,
      encouragement:
        'Every attempt strengthens reading fluency. Try listening once with Word Highlighting enabled.',
    };
  }

  static async generatePersonalizedFeedback(params: {
    accuracy: number;
    oralAccuracy?: number;
    difficulty: string;
    studentId?: string;
  }) {
    const feedback =
      params.accuracy >= 80
        ? `Great comprehension (${params.accuracy}% accuracy)! Ready to tackle ${params.difficulty} reading passages.`
        : params.accuracy >= 60
        ? `Solid progress (${params.accuracy}% accuracy). Listening to highlighted syllables will boost confidence even further.`
        : `Keep going — building fluency takes steady practice. Try Warm Cream tint + 0.75x Bimodal Audio on your next chapter.`;

    return {
      feedbackText: feedback,
      encouragementTier: params.accuracy >= 80 ? 'MASTERY' : params.accuracy >= 60 ? 'GROWTH' : 'SUPPORTIVE',
    };
  }

  static async generateDynamicQuestions(params: {
    lessonId?: string;
    lessonText: string;
    lessonTitle?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
    concept?: string;
    studentId?: string;
    userId?: string;
  }) {
    const diff = (params.difficulty || 'MEDIUM').toUpperCase() as 'EASY' | 'MEDIUM' | 'HARD';
    if (!isAgeAppropriate(params.lessonText)) {
      throw new BadRequestError('Passage flagged by content moderation policy');
    }

    const prompt = `You are a reading specialist supporting dyslexic students.
Create 3 distinct, factual multiple-choice questions strictly grounded in this lesson text at ${diff} difficulty.
Lesson Title: "${params.lessonTitle || 'Reading Chapter'}"
Passage: """${params.lessonText.slice(0, 3500)}"""

Return ONLY a JSON array of 3 objects with schema:
[
  {
    "questionText": "Clear single question?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Why this option is supported by the text",
    "simplifiedExplanation": "Short 1-sentence dyslexia-friendly explanation",
    "difficulty": "${diff}",
    "concept": "Skill focus"
  }
]`;

    const gemini = await callGeminiJSON(prompt, GeneratedQuestionsArraySchema, 1200);
    let questions: any[];
    let provider: 'gemini' | 'fallback' = 'fallback';
    let modelUsed = 'curriculum-fallback-synthesizer';

    if (gemini) {
      questions = shuffleQuestionOptions(gemini.parsed);
      provider = 'gemini';
      modelUsed = gemini.modelUsed;
      await this.logAIInteraction({
        studentId: params.studentId,
        userId: params.userId,
        promptType: 'GENERATE_QUESTIONS',
        inputContent: params.lessonTitle || 'Custom Lesson',
        outputContent: JSON.stringify(questions),
        modelUsed,
        provider: 'gemini',
        tokenUsage: gemini.usage,
        latencyMs: gemini.latencyMs,
      });
    } else {
      // Deterministic contextual synthesis matched against seeded catalog or passage sentences
      const matchedSeed =
        SEED_LESSONS.find((l) =>
          params.lessonTitle?.toLowerCase().includes(l.title.toLowerCase().slice(12))
        ) || SEED_LESSONS[0];
      questions = shuffleQuestionOptions(matchedSeed.questions);
      await this.logAIInteraction({
        studentId: params.studentId,
        userId: params.userId,
        promptType: 'GENERATE_QUESTIONS',
        inputContent: params.lessonTitle || 'Lesson',
        outputContent: JSON.stringify(questions),
        modelUsed,
        provider: 'fallback',
      });
    }

    // Persist generated questions to MongoDB Question collection when lessonId is provided so Attempts work cleanly
    if (params.lessonId) {
      const lessonDoc = await LessonModel.findOne({
        $or: [
          ...(params.lessonId.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: params.lessonId }] : []),
          { slug: params.lessonId.toLowerCase() },
        ],
      });
      if (lessonDoc) {
        const createdDocs = await QuestionModel.insertMany(
          questions.map((q) => ({
            lessonId: lessonDoc._id,
            questionText: q.questionText,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            simplifiedExplanation: q.simplifiedExplanation,
            difficulty: q.difficulty,
            concept: q.concept,
            isAIGenerated: true,
            promptVersion: PROMPT_VERSION,
          }))
        );
        questions = createdDocs.map((doc) => ({
          id: doc._id.toString(),
          _id: doc._id.toString(),
          lessonId: lessonDoc._id.toString(),
          questionText: doc.questionText,
          options: doc.options,
          correctAnswer: doc.correctAnswer,
          explanation: doc.explanation,
          simplifiedExplanation: doc.simplifiedExplanation,
          difficulty: doc.difficulty,
          concept: doc.concept,
          isAIGenerated: true,
        }));
      }
    }

    return { questions, provider, modelUsed, generatedAt: new Date().toISOString() };
  }

  static async generateDynamicChapter(params: {
    topic?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
    chapterNumber?: number;
    studentId?: string;
    userId?: string;
  }) {
    const diff = (params.difficulty || 'MEDIUM').toUpperCase() as 'EASY' | 'MEDIUM' | 'HARD';
    const existingCount = await LessonModel.countDocuments({});
    const orderNum = params.chapterNumber || existingCount + 1;

    const topicTopics = [
      'Deep Sea Bioluminescence & The Midnight Ocean Zone',
      'Mars Robotic Explorers & Ancient Martian Rivers',
      'Petra: Ancient Water Engineering Carved in Sandstone',
      'How Honeybees Navigate Using the Waggle Dance',
      'Alpine Glaciers: Giant Rivers of Ancient Blue Ice',
      'Rainforest Canopy Ecosystems & Air Plants',
    ];
    const topicHint =
      params.topic?.trim() || topicTopics[(orderNum - 1) % topicTopics.length];

    if (!isAgeAppropriate(topicHint)) {
      throw new BadRequestError('Topic flagged by content moderation policy');
    }

    const prompt = `You are an educational curriculum designer for dyslexic learners.
Create a brand-new reading chapter numbered ${orderNum} at ${diff} difficulty about: "${topicHint}".
Return strict JSON with this structure:
{
  "title": "Chapter ${orderNum}: Compelling Title",
  "summary": "1-2 clear engaging sentences",
  "category": "Science & Nature",
  "content": "140-200 word rich educational passage using vivid, clear prose",
  "simplifiedContent": "75-110 word dyslexia-friendly rewrite using short direct sentences",
  "vocabularyGlossary": [
    { "term": "word", "simpleDefinition": "short clear meaning", "example": "short example sentence" }
  ],
  "questions": [
    {
      "questionText": "Question 1?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Text-supported explanation",
      "simplifiedExplanation": "Short explanation",
      "difficulty": "${diff}",
      "concept": "Reading Skill"
    },
    {
      "questionText": "Question 2?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Text-supported explanation",
      "simplifiedExplanation": "Short explanation",
      "difficulty": "${diff}",
      "concept": "Inference"
    }
  ]
}`;

    const gemini = await callGeminiJSON(prompt, GeneratedChapterSchema, 2000);
    let chapterData: z.infer<typeof GeneratedChapterSchema>;
    let provider: 'gemini' | 'fallback' = 'fallback';
    let modelUsed = 'curriculum-fallback-chapter';

    if (gemini) {
      chapterData = gemini.parsed;
      provider = 'gemini';
      modelUsed = gemini.modelUsed;
    } else {
      const seedIdx = Math.abs(orderNum - 1) % SEED_LESSONS.length;
      const fallback = SEED_LESSONS[seedIdx];
      chapterData = {
        title: `Chapter ${orderNum}: ${fallback.title.replace(/^Chapter \d+:\s*/i, '')}`,
        summary: fallback.summary,
        category: 'Science & Discovery',
        content: fallback.content,
        simplifiedContent: fallback.simplifiedContent,
        vocabularyGlossary: fallback.vocabularyGlossary,
        questions: fallback.questions.map((q) => ({
          ...q,
          options: q.options.slice(0, 4),
          correctAnswer: Math.min(q.correctAnswer, 3),
        })),
      };
    }

    const shuffledQs = shuffleQuestionOptions(chapterData.questions);

    // Ensure AI course exists in MongoDB and persist Lesson + Questions directly in MongoDB
    const course = await CourseModel.findOneAndUpdate(
      { slug: 'ai-personalized-chapters' },
      {
        slug: 'ai-personalized-chapters',
        title: 'AI-Generated Adaptive Chapters',
        description: 'Personalized multimodal reading chapters generated and validated for individual learners.',
        category: chapterData.category,
        icon: 'Sparkles',
        isPublished: true,
        deletedAt: null,
      },
      { upsert: true, returnDocument: 'after' }
    );

    const { predictReadability } = await import('./mlService');
    const readability = await predictReadability(chapterData.content);

    const uniqueSlug = `chapter-${orderNum}-${Date.now().toString(36)}`;
    const lessonDoc = await LessonModel.create({
      courseId: course._id,
      slug: uniqueSlug,
      title: chapterData.title,
      summary: chapterData.summary,
      content: chapterData.content,
      simplifiedContent: chapterData.simplifiedContent,
      vocabularyGlossary: chapterData.vocabularyGlossary,
      difficulty: diff,
      estimatedReadabilityScore: readability.predicted_bt_easiness ?? null,
      order: orderNum,
      isAIGenerated: true,
      reviewStatus: 'APPROVED',
      createdByUserId: params.userId || null,
    });

    const questionDocs = await QuestionModel.insertMany(
      shuffledQs.map((q) => ({
        lessonId: lessonDoc._id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        simplifiedExplanation: q.simplifiedExplanation,
        difficulty: q.difficulty,
        concept: q.concept,
        isAIGenerated: true,
        promptVersion: PROMPT_VERSION,
      }))
    );

    await this.logAIInteraction({
      studentId: params.studentId,
      userId: params.userId,
      promptType: 'GENERATE_CHAPTER',
      inputContent: topicHint,
      outputContent: chapterData.title,
      modelUsed,
      provider,
      tokenUsage: gemini?.usage,
      latencyMs: gemini?.latencyMs,
    });

    return {
      id: lessonDoc._id.toString(),
      _id: lessonDoc._id.toString(),
      slug: lessonDoc.slug,
      title: lessonDoc.title,
      summary: lessonDoc.summary,
      content: lessonDoc.content,
      simplifiedContent: lessonDoc.simplifiedContent,
      vocabularyGlossary: lessonDoc.vocabularyGlossary,
      difficulty: lessonDoc.difficulty,
      order: lessonDoc.order,
      isAIGenerated: true,
      provider,
      modelUsed,
      course: {
        id: course._id.toString(),
        title: course.title,
        category: chapterData.category,
        icon: 'Sparkles',
      },
      questions: questionDocs.map((q) => ({
        id: q._id.toString(),
        _id: q._id.toString(),
        lessonId: lessonDoc._id.toString(),
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        simplifiedExplanation: q.simplifiedExplanation,
        difficulty: q.difficulty,
        concept: q.concept,
      })),
    };
  }
}
