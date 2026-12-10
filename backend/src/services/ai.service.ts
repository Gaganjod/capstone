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

const MIN_QUESTIONS_PER_CHAPTER = 5;

const GeneratedQuestionsArraySchema = z.array(GeneratedQuestionSchema).min(MIN_QUESTIONS_PER_CHAPTER).max(8);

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
  questions: z.array(GeneratedQuestionSchema).min(MIN_QUESTIONS_PER_CHAPTER).max(8),
});

const STOPWORDS = new Set([
  'about', 'above', 'after', 'again', 'along', 'among', 'around', 'because', 'before',
  'below', 'between', 'could', 'during', 'every', 'first', 'found', 'great', 'inside',
  'might', 'never', 'other', 'place', 'quite', 'rather', 'right', 'shall', 'should',
  'since', 'small', 'still', 'study', 'their', 'there', 'these', 'thing', 'think',
  'those', 'three', 'through', 'toward', 'under', 'until', 'using', 'water', 'where',
  'which', 'while', 'without', 'would', 'years',
]);

function normalizeQuestionKey(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildPassageGroundedQuestions(params: {
  lessonText: string;
  lessonTitle?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  vocabularyGlossary?: Array<{ term?: string; word?: string; simpleDefinition?: string; example?: string }>;
  existingTexts?: Set<string>;
  neededCount: number;
}): Array<z.infer<typeof GeneratedQuestionSchema>> {
  const diff = params.difficulty || 'MEDIUM';
  const title = (params.lessonTitle || 'Reading Chapter').trim();
  const seen = new Set(params.existingTexts || []);
  const generated: Array<z.infer<typeof GeneratedQuestionSchema>> = [];

  const pushIfUnique = (item: z.infer<typeof GeneratedQuestionSchema>) => {
    const key = normalizeQuestionKey(item.questionText);
    if (!key || seen.has(key) || generated.length >= params.neededCount) return;
    seen.add(key);
    generated.push(item);
  };

  // 1. Glossary-based vocabulary comprehension questions
  const glossary = Array.isArray(params.vocabularyGlossary) ? params.vocabularyGlossary : [];
  for (const g of glossary) {
    if (generated.length >= params.neededCount) break;
    const term = (g.term || g.word || '').trim();
    const def = (g.simpleDefinition || '').trim();
    if (!term || def.length < 6) continue;
    pushIfUnique({
      questionText: `Based on "${title}", what does the key term "${term}" mean?`,
      options: [
        def,
        'A mathematical symbol only used in music',
        'A type of heavy winter storm cloud',
        'A wooden tool used only for painting walls',
      ],
      correctAnswer: 0,
      explanation: `In this passage glossary, "${term}" is defined as: ${def}`,
      simplifiedExplanation: `"${term}" means: ${def}`,
      difficulty: diff,
      concept: 'Contextual Vocabulary',
    });
  }

  // 2. Passage-sentence evidence and cloze comprehension questions
  const sentences = (params.lessonText || '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 35 && s.split(/\s+/).length >= 6);

  const fallbackDistractorPool = [
    'gravity',
    'compass',
    'mountain',
    'lantern',
    'harbor',
    'desert',
    'glacier',
    'crystal',
    'horizon',
    'bridge',
  ];

  // Collect passage candidate content words for realistic cloze distractors
  const passageContentWords = Array.from(
    new Set(
      (params.lessonText || '')
        .toLowerCase()
        .match(/\b[a-z]{5,14}\b/g) || []
    )
  ).filter((w) => !STOPWORDS.has(w));

  for (const sentence of sentences) {
    if (generated.length >= params.neededCount) break;
    const wordsInSentence = sentence.match(/\b[a-z]{5,14}\b/gi) || [];
    const targetWord = wordsInSentence.find((w) => !STOPWORDS.has(w.toLowerCase()));
    if (!targetWord) continue;

    const blanked = sentence.replace(new RegExp(`\\b${targetWord}\\b`), '_____');
    if (blanked === sentence) continue;

    const lowerTarget = targetWord.toLowerCase();
    const distractors = [
      ...passageContentWords.filter((w) => w !== lowerTarget),
      ...fallbackDistractorPool.filter((w) => w !== lowerTarget),
    ].slice(0, 3);

    if (distractors.length < 3) continue;

    pushIfUnique({
      questionText: `Which word from the reading passage best completes this sentence: "${blanked}"?`,
      options: [targetWord, ...distractors],
      correctAnswer: 0,
      explanation: `The passage explicitly writes: "${sentence}"`,
      simplifiedExplanation: `The exact word used in the sentence is "${targetWord}".`,
      difficulty: diff,
      concept: 'Contextual Comprehension',
    });
  }

  // 3. Direct passage-evidence questions if still short
  for (let i = 0; i < sentences.length && generated.length < params.neededCount; i++) {
    const s = sentences[i];
    pushIfUnique({
      questionText: `Which detail is directly supported by passage part ${i + 1} of "${title}"?`,
      options: [
        s.length > 180 ? `${s.slice(0, 177)}...` : s,
        'Submarines must always turn off sonar in deep caves',
        'All deserts receive heavy snow every week of the year',
        'Ancient clocks operated exclusively using radio waves',
      ],
      correctAnswer: 0,
      explanation: `The passage directly states this detail in sentence ${i + 1}.`,
      simplifiedExplanation: 'That detail comes straight from this reading chapter.',
      difficulty: diff,
      concept: 'Textual Evidence',
    });
  }

  // 4. General topic reflection checks as a last safety net
  const topicPrompts = [
    {
      q: `What is a helpful reading strategy when reviewing unfamiliar parts of "${title}"?`,
      opts: [
        'Use bimodal audio and tap difficult words for syllable definitions',
        'Skip every paragraph that has more than five words',
        'Disable line focus and read as fast as possible without pausing',
        'Ignore every clue inside the text passage',
      ],
      exp: 'Combining synchronized audio, vocabulary lookup, and careful re-reading improves comprehension.',
      simp: 'Listening with audio and tapping tricky words helps unlock the meaning.',
      concept: 'Metacognitive Strategy',
    },
    {
      q: `Why should you check both main ideas and supporting details in "${title}"?`,
      opts: [
        'Supporting details explain how and why the chapter ideas work',
        'Supporting details replace the title completely',
        'Details always contradict the main passage',
        'Details are only decorative and unrelated to questions',
      ],
      exp: 'Supporting facts connect specific evidence in the passage to the main concept.',
      simp: 'Details in the story explain why the main idea is true.',
      concept: 'Main Idea & Details',
    },
  ];
  for (const tp of topicPrompts) {
    if (generated.length >= params.neededCount) break;
    pushIfUnique({
      questionText: tp.q,
      options: tp.opts,
      correctAnswer: 0,
      explanation: tp.exp,
      simplifiedExplanation: tp.simp,
      difficulty: diff,
      concept: tp.concept,
    });
  }

  return shuffleQuestionOptions(generated);
}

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

  static ensureMinimumQuestions(
    existingQuestions: any[],
    context: {
      lessonText: string;
      lessonTitle?: string;
      difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
      vocabularyGlossary?: Array<{ term?: string; word?: string; simpleDefinition?: string; example?: string }>;
    },
    minCount = MIN_QUESTIONS_PER_CHAPTER
  ) {
    const diff = (context.difficulty || 'MEDIUM').toUpperCase() as 'EASY' | 'MEDIUM' | 'HARD';
    const seen = new Set<string>();
    const deduped: any[] = [];
    for (const q of existingQuestions || []) {
      const key = normalizeQuestionKey(q?.questionText || '');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(q);
    }
    if (deduped.length >= minCount) return deduped;

    const extras = buildPassageGroundedQuestions({
      lessonText: context.lessonText,
      lessonTitle: context.lessonTitle,
      difficulty: diff,
      vocabularyGlossary: context.vocabularyGlossary,
      existingTexts: seen,
      neededCount: minCount - deduped.length,
    });
    return [...deduped, ...extras];
  }

  static async ensureLessonHasMinimumQuestions(lesson: any, existingQuestions: any[], minCount = MIN_QUESTIONS_PER_CHAPTER) {
    const current = Array.isArray(existingQuestions) ? existingQuestions : [];
    if (current.length >= minCount) return current;

    const seen = new Set(current.map((q: any) => normalizeQuestionKey(q.questionText || '')));
    const missing = buildPassageGroundedQuestions({
      lessonText: lesson.content || lesson.simplifiedContent || '',
      lessonTitle: lesson.title,
      difficulty: (lesson.difficulty || 'MEDIUM') as 'EASY' | 'MEDIUM' | 'HARD',
      vocabularyGlossary: lesson.vocabularyGlossary,
      existingTexts: seen,
      neededCount: minCount - current.length,
    });

    if (missing.length === 0) return current;

    const insertedDocs = await QuestionModel.insertMany(
      missing.map((q) => ({
        lessonId: lesson._id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        simplifiedExplanation: q.simplifiedExplanation,
        difficulty: q.difficulty,
        concept: q.concept,
        isAIGenerated: Boolean(lesson.isAIGenerated),
        promptVersion: PROMPT_VERSION,
      }))
    );

    return [
      ...current,
      ...insertedDocs.map((doc) => ({
        ...doc.toObject(),
        id: doc._id.toString(),
      })),
    ];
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
Create at least ${MIN_QUESTIONS_PER_CHAPTER} distinct (5 recommended), factual multiple-choice questions strictly grounded in this lesson text at ${diff} difficulty, covering recall, vocabulary-in-context, cause-and-effect, specific detail, and inference.
Lesson Title: "${params.lessonTitle || 'Reading Chapter'}"
Passage: """${params.lessonText.slice(0, 3500)}"""

Return ONLY a JSON array of 5 objects with schema:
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

    const gemini = await callGeminiJSON(prompt, GeneratedQuestionsArraySchema, 2400);
    let questions: any[];
    let provider: 'gemini' | 'fallback' = 'fallback';
    let modelUsed = 'curriculum-fallback-synthesizer';

    if (gemini) {
      questions = AIService.ensureMinimumQuestions(
        shuffleQuestionOptions(gemini.parsed),
        {
          lessonText: params.lessonText,
          lessonTitle: params.lessonTitle,
          difficulty: diff,
        },
        MIN_QUESTIONS_PER_CHAPTER
      );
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
      // Synthesize passage-grounded questions directly from the active lesson text
      questions = AIService.ensureMinimumQuestions(
        [],
        {
          lessonText: params.lessonText,
          lessonTitle: params.lessonTitle,
          difficulty: diff,
        },
        MIN_QUESTIONS_PER_CHAPTER
      );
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
IMPORTANT: The "questions" array MUST contain at least ${MIN_QUESTIONS_PER_CHAPTER} distinct multiple-choice questions (exactly 5 recommended) grounded in the passage, covering (1) Literal Recall, (2) Contextual Vocabulary, (3) Detail Reasoning, (4) Cause & Effect, and (5) Main Idea / Inference.
Return strict JSON with this structure:
{
  "title": "Chapter ${orderNum}: Compelling Title",
  "summary": "1-2 clear engaging sentences",
  "category": "Science & Nature",
  "content": "150-220 word rich educational passage using vivid, clear prose",
  "simplifiedContent": "80-115 word dyslexia-friendly rewrite using short direct sentences",
  "vocabularyGlossary": [
    { "term": "word", "simpleDefinition": "short clear meaning", "example": "short example sentence" },
    { "term": "second term", "simpleDefinition": "short clear meaning", "example": "short example sentence" }
  ],
  "questions": [
    {
      "questionText": "Question 1?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Text-supported explanation",
      "simplifiedExplanation": "Short explanation",
      "difficulty": "${diff}",
      "concept": "Literal Recall"
    }
  ]
}`;

    const gemini = await callGeminiJSON(prompt, GeneratedChapterSchema, 3400);
    let chapterData: z.infer<typeof GeneratedChapterSchema>;
    let provider: 'gemini' | 'fallback' = 'fallback';
    let modelUsed = 'curriculum-fallback-chapter';

    if (gemini) {
      chapterData = {
        ...gemini.parsed,
        questions: AIService.ensureMinimumQuestions(
          gemini.parsed.questions,
          {
            lessonText: gemini.parsed.content,
            lessonTitle: gemini.parsed.title,
            difficulty: diff,
            vocabularyGlossary: gemini.parsed.vocabularyGlossary,
          },
          MIN_QUESTIONS_PER_CHAPTER
        ),
      };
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
        questions: AIService.ensureMinimumQuestions(
          fallback.questions.map((q) => ({
            ...q,
            options: q.options.slice(0, 4),
            correctAnswer: Math.min(q.correctAnswer, 3),
          })),
          {
            lessonText: fallback.content,
            lessonTitle: fallback.title,
            difficulty: diff,
            vocabularyGlossary: fallback.vocabularyGlossary,
          },
          MIN_QUESTIONS_PER_CHAPTER
        ),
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
