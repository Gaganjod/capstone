import test from 'node:test';
import assert from 'node:assert/strict';

import {
  registerSchema,
  clerkExchangeSchema,
  assessmentSubmitSchema,
  createLessonSchema,
  accessibilityUpdateSchema,
  trainModelSchema,
} from '../dist/validators/schemas.js';
import {
  parsePagination,
  formatPaginatedResult,
  boundArray,
  isValidObjectId,
} from '../dist/utils/mongoHelpers.js';
import { SEED_LESSONS } from '../dist/config/seedLessonsCatalog.js';
import { AIService } from '../dist/services/ai.service.js';

test('registerSchema validates student input and rejects invalid age or short password', () => {
  const valid = registerSchema.parse({
    name: 'Test Student',
    email: 'student@example.edu',
    password: 'Password123!',
    role: 'STUDENT',
    age: 14,
  });
  assert.equal(valid.role, 'STUDENT');
  assert.equal(valid.consentAccepted, true);

  assert.throws(() =>
    registerSchema.parse({
      name: 'X',
      email: 'not-an-email',
      password: '123',
    })
  );
});

test('assessmentSubmitSchema enforces valid accuracy and latency bounds', () => {
  const ok = assessmentSubmitSchema.parse({
    studentId: '65f0a1b2c3d4e5f6a7b8c9d0',
    readingScore: 72,
    comprehensionScore: 80,
    averageResponseTimeMs: 4200,
    errorCount: 2,
  });
  assert.equal(ok.readingScore, 72);

  assert.throws(() =>
    assessmentSubmitSchema.parse({
      studentId: '1',
      readingScore: 145,
      comprehensionScore: 50,
      averageResponseTimeMs: 10,
      errorCount: -1,
    })
  );
});

test('accessibilityUpdateSchema accepts Section 6 typography tokens', () => {
  const res = accessibilityUpdateSchema.parse({
    fontFamily: 'OpenDyslexic',
    wordSpacing: 'extra-wide',
    readingWidth: 'narrow',
    paragraphFocus: true,
    pageTint: 'sage',
  });
  assert.equal(res.fontFamily, 'OpenDyslexic');
  assert.equal(res.paragraphFocus, true);
});

test('createLessonSchema and trainModelSchema validate task and difficulty enums', () => {
  const lesson = createLessonSchema.parse({
    title: 'Solar Wind & Magnetosphere',
    summary: 'How Earth shields life from charged solar particles.',
    content: 'Earth surrounds itself with an invisible magnetic field that deflects harmful particles.',
    difficulty: 'MEDIUM',
  });
  assert.equal(lesson.difficulty, 'MEDIUM');

  const train = trainModelSchema.parse({
    mlTask: 'READABILITY_REGRESSION',
    modelType: 'auto',
    nSamples: 4724,
    seed: 42,
  });
  assert.equal(train.mlTask, 'READABILITY_REGRESSION');
});

test('mongoHelpers pagination, bounded arrays, and ObjectId checks behave safely', () => {
  const p = parsePagination('2', '15', 50);
  assert.deepEqual(p, { page: 2, limit: 15, skip: 15 });

  const paged = formatPaginatedResult(['a', 'b'], 22, 2, 10);
  assert.equal(paged.meta.totalPages, 3);
  assert.equal(paged.meta.hasNext, true);
  assert.equal(paged.meta.hasPrev, true);

  assert.deepEqual(boundArray([1, 2, 3, 4, 5], 3), [1, 2, 3]);
  assert.equal(isValidObjectId('65f0a1b2c3d4e5f6a7b8c9d0'), true);
  assert.equal(isValidObjectId('lesson-1'), false);
});

test('clerkExchangeSchema validates Clerk token payload and rejects short/invalid tokens', () => {
  const valid = clerkExchangeSchema.parse({
    clerkToken: 'header.payload_with_sufficient_length.signature',
    role: 'STUDENT',
    email: 'learner@adaptlearn.ai',
    name: 'Alex Learner',
  });
  assert.equal(valid.role, 'STUDENT');
  assert.equal(valid.email, 'learner@adaptlearn.ai');

  assert.throws(() =>
    clerkExchangeSchema.parse({
      clerkToken: 'too-short',
      role: 'STUDENT',
    })
  );

  assert.throws(() =>
    clerkExchangeSchema.parse({
      clerkToken: 'header.payload_with_sufficient_length.signature',
      role: 'ADMIN',
    })
  );
});

test('every seeded chapter has at least 5 questions and ensureMinimumQuestions expands short sets to 5', () => {
  for (const lesson of SEED_LESSONS) {
    assert.ok(
      Array.isArray(lesson.questions) && lesson.questions.length >= 5,
      `${lesson.slug} has fewer than 5 seeded questions (${lesson.questions?.length})`
    );
    for (const q of lesson.questions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctAnswer >= 0 && q.correctAnswer < 4);
    }
  }

  const expanded = AIService.ensureMinimumQuestions(
    [
      {
        questionText: 'Where do Mars rovers search for ancient water clues?',
        options: ['Inside craters and dry riverdeltas', 'Under Earth oceans', 'Inside clouds', 'On moons of Saturn'],
        correctAnswer: 0,
        explanation: 'Rovers explore craters and dried channels.',
        simplifiedExplanation: 'Rovers search craters and dry riverbeds.',
        difficulty: 'MEDIUM',
        concept: 'Detail Retrieval',
      },
    ],
    {
      lessonTitle: 'Chapter 8: Rovers on Mars',
      lessonText:
        'Robotic rovers roll slowly across the rusty surface of Mars searching for signs of ancient water. Cameras capture layered sedimentary rocks inside deep craters that once held flowing rivers.',
      difficulty: 'MEDIUM',
    },
    5
  );
  assert.ok(expanded.length >= 5, `Expected >= 5 questions, got ${expanded.length}`);
  for (const q of expanded) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctAnswer >= 0 && q.correctAnswer < 4);
  }
});
