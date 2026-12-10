import bcrypt from 'bcryptjs';
import { connectMongo, disconnectMongo, withOptionalTransaction } from '../config/mongo';
import { SEED_COURSES, SEED_LESSONS } from '../config/seedLessonsCatalog';
import {
  UserModel,
  StudentProfileModel,
  TeacherProfileModel,
  LearnerStateModel,
  AccessibilityPreferenceModel,
  CourseModel,
  LessonModel,
  QuestionModel,
  AssessmentModel,
  AttemptModel,
  ReadingSessionModel,
  RecommendationModel,
  RecommendationExplanationModel,
  DatasetModel,
  TrainingRunModel,
  ModelVersionModel,
  ModelMetricModel,
  ExperimentModel,
  ExperimentSessionModel,
  AIInteractionModel,
  AuditLogModel,
} from '../models';

async function syncAllIndexes() {
  const models = [
    UserModel,
    StudentProfileModel,
    TeacherProfileModel,
    LearnerStateModel,
    AccessibilityPreferenceModel,
    CourseModel,
    LessonModel,
    QuestionModel,
    AssessmentModel,
    AttemptModel,
    ReadingSessionModel,
    RecommendationModel,
    RecommendationExplanationModel,
    DatasetModel,
    TrainingRunModel,
    ModelVersionModel,
    ModelMetricModel,
    ExperimentModel,
    ExperimentSessionModel,
    AIInteractionModel,
    AuditLogModel,
  ];

  for (const model of models) {
    await model.syncIndexes();
  }
}

export async function runSeedMongo() {
  await connectMongo();
  console.log('🔗 Connected to MongoDB database: adaptlearn_ai');
  await syncAllIndexes();
  console.log('📑 Synchronized indexes across all 21 collections');

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Seed Courses & Lessons (canonical 3 courses + 6 chapters + questions)
  const courseMap = new Map<string, any>();
  for (const courseItem of SEED_COURSES) {
    const course = await CourseModel.findOneAndUpdate(
      { slug: courseItem.slug },
      { ...courseItem, isPublished: true, deletedAt: null },
      { upsert: true, returnDocument: 'after' }
    );
    courseMap.set(courseItem.slug, course);
  }

  const lessonMap = new Map<string, any>();
  const questionMap = new Map<string, any[]>();
  for (const lessonItem of SEED_LESSONS) {
    const course = courseMap.get(lessonItem.courseSlug);
    const lesson = await LessonModel.findOneAndUpdate(
      { slug: lessonItem.slug },
      {
        courseId: course._id,
        slug: lessonItem.slug,
        title: lessonItem.title,
        summary: lessonItem.summary,
        content: lessonItem.content,
        simplifiedContent: lessonItem.simplifiedContent,
        vocabularyGlossary: lessonItem.vocabularyGlossary,
        difficulty: lessonItem.difficulty,
        estimatedReadabilityScore: lessonItem.estimatedReadabilityScore,
        order: lessonItem.order,
        isAIGenerated: false,
        reviewStatus: 'APPROVED',
        deletedAt: null,
      },
      { upsert: true, returnDocument: 'after' }
    );
    lessonMap.set(lessonItem.slug, lesson);

    const savedQuestions = [];
    for (const q of lessonItem.questions) {
      const qDoc = await QuestionModel.findOneAndUpdate(
        { lessonId: lesson._id, questionText: q.questionText },
        {
          lessonId: lesson._id,
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          simplifiedExplanation: q.simplifiedExplanation,
          difficulty: q.difficulty,
          concept: q.concept,
          isAIGenerated: false,
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after' }
      );
      savedQuestions.push(qDoc);
    }
    questionMap.set(lessonItem.slug, savedQuestions);
  }

  // 2. Seed Educators, Researcher & Admin
  const staffDefs = [
    {
      name: 'Dr. Sarah Jenkins',
      email: 'teacher@adaptlearn.edu',
      role: 'TEACHER' as const,
      school: 'Horizon Inclusive Academy',
      department: 'Cognitive & Special Education',
    },
    {
      name: 'Prof. Marcus Vance',
      email: 'marcus.vance@adaptlearn.edu',
      role: 'TEACHER' as const,
      school: 'Beacon Hill Learning Center',
      department: 'Educational Neurodiversity Research',
    },
    {
      name: 'Dr. Elena Rostova',
      email: 'researcher@adaptlearn.edu',
      role: 'RESEARCHER' as const,
    },
    {
      name: 'Platform Administrator',
      email: 'admin@adaptlearn.edu',
      role: 'ADMIN' as const,
    },
  ];

  let teacherUserDoc: any = null;
  for (const s of staffDefs) {
    const userDoc = await UserModel.findOneAndUpdate(
      { email: s.email },
      {
        name: s.name,
        email: s.email,
        passwordHash,
        role: s.role,
        consentAccepted: true,
        consentTimestamp: new Date(),
        guardianConsentRequired: false,
        guardianConsentVerified: true,
        deletedAt: null,
      },
      { upsert: true, returnDocument: 'after' }
    );

    if (s.role === 'TEACHER') {
      if (!teacherUserDoc) teacherUserDoc = userDoc;
      await TeacherProfileModel.findOneAndUpdate(
        { userId: userDoc._id },
        {
          userId: userDoc._id,
          school: s.school || 'AdaptLearn Academy',
          department: s.department || 'Special Education',
          cohortNames: ['Grade 4-6 Multimodal Literacy Cohort'],
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after' }
      );
    }
  }

  // 3. Seed 10 Demo Students cleanly inside optional transaction helper
  const studentSeed = [
    { name: 'Alex Morgan', email: 'alex@student.edu', age: 11, grade: 'Grade 5', severity: 'MODERATE', accuracy: 68, comp: 74, audio: 86, text: 58, respTime: 6200, streak: 3 },
    { name: 'Maya Lin', email: 'maya@student.edu', age: 10, grade: 'Grade 4', severity: 'SEVERE', accuracy: 52, comp: 65, audio: 88, text: 44, respTime: 9400, streak: 5 },
    { name: 'Jordan Hayes', email: 'jordan@student.edu', age: 12, grade: 'Grade 6', severity: 'MILD', accuracy: 82, comp: 88, audio: 91, text: 79, respTime: 4800, streak: 7 },
    { name: 'Sam Taylor', email: 'sam@student.edu', age: 11, grade: 'Grade 5', severity: 'MODERATE', accuracy: 64, comp: 70, audio: 82, text: 56, respTime: 7100, streak: 2 },
    { name: 'Chloe Bennett', email: 'chloe@student.edu', age: 9, grade: 'Grade 3', severity: 'SEVERE', accuracy: 48, comp: 60, audio: 84, text: 41, respTime: 10200, streak: 1 },
    { name: 'Ethan Rivera', email: 'ethan@student.edu', age: 12, grade: 'Grade 6', severity: 'MILD', accuracy: 85, comp: 90, audio: 92, text: 82, respTime: 4100, streak: 9 },
    { name: "Liam O'Connor", email: 'liam@student.edu', age: 10, grade: 'Grade 4', severity: 'MODERATE', accuracy: 70, comp: 76, audio: 85, text: 63, respTime: 6500, streak: 4 },
    { name: 'Zoe Washington', email: 'zoe@student.edu', age: 11, grade: 'Grade 5', severity: 'MILD', accuracy: 79, comp: 84, audio: 89, text: 74, respTime: 5300, streak: 6 },
    { name: 'Noah Miller', email: 'noah@student.edu', age: 13, grade: 'Grade 7', severity: 'SEVERE', accuracy: 56, comp: 68, audio: 86, text: 49, respTime: 8900, streak: 2 },
    { name: 'Emma Watson', email: 'emma@student.edu', age: 10, grade: 'Grade 4', severity: 'MODERATE', accuracy: 72, comp: 78, audio: 87, text: 66, respTime: 5900, streak: 4 },
  ];

  const seededStudents: any[] = [];
  for (let i = 0; i < studentSeed.length; i++) {
    const s = studentSeed[i];
    const studentProfile = await withOptionalTransaction(async (session) => {
      const userDoc = await UserModel.findOneAndUpdate(
        { email: s.email },
        {
          name: s.name,
          email: s.email,
          passwordHash,
          role: 'STUDENT',
          consentAccepted: true,
          consentTimestamp: new Date(),
          guardianConsentRequired: s.age < 13,
          guardianConsentVerified: true,
          guardianEmail: `guardian.${s.email}`,
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after', session }
      );

      const profile = await StudentProfileModel.findOneAndUpdate(
        { userId: userDoc._id },
        {
          userId: userDoc._id,
          age: s.age,
          gradeLevel: s.grade,
          readingLevel:
            s.severity === 'SEVERE' ? 'Emerging' : s.severity === 'MODERATE' ? 'Intermediate' : 'Advanced',
          dyslexiaSeverity: s.severity,
          dailyGoalMinutes: 20,
          weeklyChapterGoal: 3,
          currentStreakDays: s.streak,
          longestStreakDays: Math.max(s.streak, 7),
          lastLearningDate: new Date(),
          achievements: [
            { code: 'FIRST_CHAPTER', title: 'First Chapter Completed', earnedAt: new Date() },
            { code: 'BIMODAL_EXPLORER', title: 'Bimodal Audio Explorer', earnedAt: new Date() },
          ],
          anonymizedResearchId: `ANON-STU-${String(i + 1).padStart(3, '0')}`,
          researchConsentOptIn: true,
          speechRecognitionConsent: true,
          guardianConsentStatus: s.age < 13 ? 'VERIFIED' : 'NOT_REQUIRED',
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after', session }
      );

      const audioDiff = s.audio - s.text;
      const modality = audioDiff > 15 ? 'AUDIO_TEXT' : audioDiff > 5 ? 'HIGHLIGHTED_TEXT' : 'TEXT';
      const difficulty = s.accuracy < 60 ? 'EASY' : s.accuracy > 80 ? 'HARD' : 'MEDIUM';

      await LearnerStateModel.findOneAndUpdate(
        { studentId: profile._id },
        {
          studentId: profile._id,
          readingAccuracy: s.accuracy,
          comprehensionScore: s.comp,
          averageResponseTime: s.respTime,
          errorRate: Math.round((1 - s.accuracy / 100) * 100) / 100,
          audioPerformance: s.audio,
          textPerformance: s.text,
          currentDifficulty: difficulty,
          preferredModality: modality,
          pacingMode: s.respTime > 8000 ? 'SLOWER' : 'STANDARD',
          feedbackStrategy: s.severity === 'SEVERE' ? 'ENCOURAGING_ELABORATE' : 'CONCEPTUAL_HINT',
          engagementScore: 86.0,
          recentPerformanceTrend: s.accuracy >= 65 ? 'IMPROVING' : 'STABLE',
          attemptHistoryCount: 4,
          readingSessionCount: 2,
        },
        { upsert: true, returnDocument: 'after', session }
      );

      await AccessibilityPreferenceModel.findOneAndUpdate(
        { studentId: profile._id },
        {
          studentId: profile._id,
          fontSize: s.severity === 'SEVERE' ? 'large' : 'medium',
          fontFamily: 'Lexend',
          letterSpacing: 'wide',
          wordSpacing: 'wide',
          lineSpacing: 'comfortable',
          readingWidth: 'comfortable',
          pageTint: 'cream',
          readingSpeed: s.respTime > 8000 ? 0.75 : 1.0,
          audioAutoPlay: true,
          highlightReading: true,
          highContrast: false,
          focusOverlay: false,
          lineFocus: false,
          paragraphFocus: false,
          reducedMotion: false,
          theme: 'light',
        },
        { upsert: true, returnDocument: 'after', session }
      );

      return profile;
    });

    seededStudents.push({ profile: studentProfile, meta: s });
  }

  // 4. Seed Assessments, Reading Sessions, Attempts & Recommendations for Alex & cohort
  const alexEntry = seededStudents[0];
  const lesson1 = lessonMap.get('lesson-1');
  const lesson2 = lessonMap.get('lesson-2');
  const l1Questions = questionMap.get('lesson-1') || [];

  const existingAssessments = await AssessmentModel.countDocuments({ studentId: alexEntry.profile._id });
  if (existingAssessments === 0) {
    await AssessmentModel.create({
      studentId: alexEntry.profile._id,
      title: 'Initial Multimodal Reading & Comprehension Screening',
      description: 'Baseline literacy calibration measuring decoding pace and bimodal comfort.',
      targetLevel: 'Intermediate Screening',
      readingAccuracy: 68,
      comprehensionScore: 74,
      averageResponseTimeMs: 6200,
      errorCount: 3,
      recommendedDifficulty: 'MEDIUM',
      recommendedModality: 'AUDIO_TEXT',
      recommendedPacing: 'STANDARD',
      completedAt: new Date(Date.now() - 86400000 * 3),
    });
  }

  const existingReadingSessions = await ReadingSessionModel.countDocuments({
    studentId: alexEntry.profile._id,
  });
  if (existingReadingSessions === 0 && lesson1 && lesson2) {
    await ReadingSessionModel.create([
      {
        studentId: alexEntry.profile._id,
        lessonId: lesson1._id,
        modalityUsed: 'AUDIO_TEXT',
        readingSpeed: 1.0,
        pageTint: 'cream',
        simplifiedModeUsed: false,
        lineFocusUsed: true,
        durationSeconds: 185,
        wordsTotal: 64,
        wordsMatched: 58,
        oralAccuracy: 90.6,
        wordsPerMinute: 78,
        missedWords: ['nestled', 'melodies'],
        speechConsentGiven: true,
        audioUploaded: false,
        completed: true,
        startedAt: new Date(Date.now() - 86400000 * 2),
        endedAt: new Date(Date.now() - 86400000 * 2 + 185000),
      },
      {
        studentId: alexEntry.profile._id,
        lessonId: lesson2._id,
        modalityUsed: 'AUDIO_TEXT',
        readingSpeed: 0.75,
        pageTint: 'sage',
        simplifiedModeUsed: true,
        lineFocusUsed: true,
        durationSeconds: 210,
        wordsTotal: 52,
        wordsMatched: 46,
        oralAccuracy: 88.5,
        wordsPerMinute: 72,
        missedWords: ['photosynthesis'],
        speechConsentGiven: true,
        audioUploaded: false,
        completed: true,
        startedAt: new Date(Date.now() - 86400000),
        endedAt: new Date(Date.now() - 86400000 + 210000),
      },
    ]);
  }

  const existingAttempts = await AttemptModel.countDocuments({ studentId: alexEntry.profile._id });
  if (existingAttempts === 0 && lesson1 && l1Questions.length >= 2) {
    await AttemptModel.create([
      {
        studentId: alexEntry.profile._id,
        lessonId: lesson1._id,
        questionId: l1Questions[0]._id,
        chosenOption: l1Questions[0].correctAnswer,
        isCorrect: true,
        responseTimeMs: 5400,
        modalityUsed: 'AUDIO_TEXT',
        hintUsed: false,
        retryCount: 0,
        engineType: 'ML_ADAPTIVE',
        timestamp: new Date(Date.now() - 86400000 * 2),
      },
      {
        studentId: alexEntry.profile._id,
        lessonId: lesson1._id,
        questionId: l1Questions[1]._id,
        chosenOption: l1Questions[1].correctAnswer,
        isCorrect: true,
        responseTimeMs: 6100,
        modalityUsed: 'AUDIO_TEXT',
        hintUsed: true,
        retryCount: 1,
        engineType: 'ML_ADAPTIVE',
        timestamp: new Date(Date.now() - 86400000),
      },
    ]);
  }

  // 5. Seed Datasets, TrainingRun, ModelVersion, ModelMetric (clear provenance)
  const dataset = await DatasetModel.findOneAndUpdate(
    { name: 'clear-corpus-readability-v1' },
    {
      name: 'clear-corpus-readability-v1',
      sourceName: 'CommonLit Ease of Readability (CLEAR) Corpus',
      sourceUrl: 'https://github.com/scrosseye/CLEAR-Corpus',
      license: 'CC BY-NC-SA 4.0 (Attribution-NonCommercial-ShareAlike)',
      permittedUsage:
        'Non-commercial research & educational Model A text readability benchmarking (BT_easiness regression).',
      mlTask: 'READABILITY_REGRESSION',
      featureSchema: [
        'word_count',
        'sentence_count',
        'paragraph_count',
        'avg_word_length',
        'avg_sentence_length',
        'long_word_ratio',
        'short_word_ratio',
        'syllables_per_word',
        'polysyllable_ratio',
        'type_token_ratio',
        'comma_per_sentence',
        'fk_grade_intrinsic',
      ],
      recordCount: 4724,
      participantCount: 0,
      datasetVersion: 'clear-final-v1',
      storagePath: 'ml-service/data/external/clear_corpus_clean.csv',
      validationStatus: 'VALIDATED',
      validationSummary: { verifiedCount: 4724, sha256: 'e87a19a29c12a441e0c4f11a4e49897ff24ac7dff240ee7397283a050a902cc7' },
      isSimulated: false,
      deletedAt: null,
    },
    { upsert: true, returnDocument: 'after' }
  );

  await DatasetModel.findOneAndUpdate(
    { name: 'etdd70-eye-tracking-benchmark' },
    {
      name: 'etdd70-eye-tracking-benchmark',
      sourceName: 'ETDD70 Eye-Tracking Dyslexia Dataset (Zenodo 17513247)',
      sourceUrl: 'https://zenodo.org/records/17513247',
      license: 'CC BY 4.0',
      permittedUsage:
        'Isolated eye-tracking diagnostic/feature benchmark only; never mapped to adaptive modality labels.',
      mlTask: 'EYE_TRACKING_BENCHMARK',
      featureSchema: ['fixation_count', 'mean_fixation_duration', 'regression_rate', 'saccade_amplitude'],
      recordCount: 70,
      participantCount: 70,
      datasetVersion: 'zenodo-17513247',
      storagePath: 'ml-service/data/external/etdd70/dyslexia_class_label.csv',
      validationStatus: 'VALIDATED',
      validationSummary: { language: 'Czech', groups: '35 dyslexic / 35 control' },
      isSimulated: false,
      deletedAt: null,
    },
    { upsert: true, returnDocument: 'after' }
  );

  const demoCohortDataset = await DatasetModel.findOneAndUpdate(
    { name: 'adaptlearn-demo-learner-telemetry' },
    {
      name: 'adaptlearn-demo-learner-telemetry',
      sourceName: 'AdaptLearn Consented Session Telemetry (Demo Seed Cohort)',
      sourceUrl: 'internal://adaptlearn_ai/reading_sessions',
      license: 'Internal Research Consent Protocol',
      permittedUsage: 'Demonstration telemetry baseline for adaptive modality & difficulty models.',
      mlTask: 'MODALITY_CLASSIFICATION',
      featureSchema: [
        'readingAccuracy',
        'comprehensionScore',
        'averageResponseTime',
        'errorRate',
        'audioPerformance',
        'textPerformance',
        'recentPerformance',
      ],
      recordCount: 300,
      participantCount: 10,
      datasetVersion: 'v1.0-demo',
      storagePath: 'ml-service/data/raw/data.json',
      validationStatus: 'VALIDATED',
      validationSummary: { participantSplitRequired: true, warning: 'Demo seed cohort' },
      isSimulated: true,
      deletedAt: null,
    },
    { upsert: true, returnDocument: 'after' }
  );

  const trainingRun = await TrainingRunModel.findOneAndUpdate(
    { datasetId: demoCohortDataset._id, mlflowRunId: 'seed-baseline-run-001' },
    {
      datasetId: demoCohortDataset._id,
      mlTask: 'MODALITY_CLASSIFICATION',
      modelType: 'xgboost',
      status: 'COMPLETED',
      config: { splitStrategy: 'GroupKFold', cvFolds: 5, seed: 42 },
      mlflowRunId: 'seed-baseline-run-001',
      startedAt: new Date(Date.now() - 60000),
      completedAt: new Date(),
      triggeredByUserId: teacherUserDoc?._id || null,
    },
    { upsert: true, returnDocument: 'after' }
  );

  const modelVersion = await ModelVersionModel.findOneAndUpdate(
    { versionTag: 'v2.0.0-modality-baseline' },
    {
      trainingRunId: trainingRun._id,
      datasetId: demoCohortDataset._id,
      mlTask: 'MODALITY_CLASSIFICATION',
      versionTag: 'v2.0.0-modality-baseline',
      modelType: 'xgboost',
      artifactPath: 'ml-service/models/artifacts/modality_xgb.pkl',
      featureSchema: demoCohortDataset.featureSchema,
      randomSeed: 42,
      isActive: true,
      deploymentStatus: 'DEPLOYED',
      mlflowRunId: 'seed-baseline-run-001',
      trainedAt: new Date(),
    },
    { upsert: true, returnDocument: 'after' }
  );

  const existingMetricsCount = await ModelMetricModel.countDocuments({
    modelVersionId: modelVersion._id,
  });
  if (existingMetricsCount === 0) {
    await ModelMetricModel.create({
      modelVersionId: modelVersion._id,
      mlTask: 'MODALITY_CLASSIFICATION',
      splitType: 'initial_seed_reference',
      accuracy: 0.9,
      precisionMacro: 0.89,
      recallMacro: 0.88,
      f1Macro: 0.885,
      rocAuc: 0.94,
      cvMean: 0.89,
      cvStd: 0.03,
      confusionMatrix: [
        [18, 2, 0],
        [1, 24, 1],
        [0, 2, 12],
      ],
      featureImportances: {
        audioPerformance: 0.34,
        readingAccuracy: 0.28,
        textPerformance: 0.16,
        averageResponseTime: 0.11,
        comprehensionScore: 0.06,
        errorRate: 0.05,
      },
      evaluatedAt: new Date(),
    });
  }

  // 6. Seed Recommendations & SHAP Explanations
  const existingRecs = await RecommendationModel.countDocuments({
    studentId: alexEntry.profile._id,
  });
  if (existingRecs === 0) {
    const rec = await RecommendationModel.create({
      studentId: alexEntry.profile._id,
      targetDifficulty: 'MEDIUM',
      targetModality: 'AUDIO_TEXT',
      targetPacing: 'STANDARD',
      targetFeedback: 'ENCOURAGING_ELABORATE',
      engineType: 'ML_ADAPTIVE',
      confidence: 0.87,
      modelVersionId: modelVersion._id,
    });

    await RecommendationExplanationModel.create({
      recommendationId: rec._id,
      featureImportances: {
        readingAccuracy: 0.36,
        audioPerformance: 0.29,
        averageResponseTime: 0.18,
        comprehensionScore: 0.11,
        errorRate: 0.06,
      },
      shapValues: {
        readingAccuracy: 0.36,
        audioPerformance: 0.29,
        averageResponseTime: 0.18,
        comprehensionScore: 0.11,
        errorRate: 0.06,
      },
      baseValue: 0.33,
      predictedClassIndex: 1,
      predictedClassLabel: 'AUDIO_TEXT',
      whatWasRecommended: 'Audio + Text (Bimodal) at MEDIUM difficulty with STANDARD pacing',
      whyRecommended:
        'Alex achieved +28% higher accuracy with bimodal audio support (86%) compared to text-only reading (58%).',
      naturalLanguageReasoning:
        'Audio + Text modality was recommended because Alex performed 28% higher during bimodal activities, and reading accuracy (68%) benefits from synchronized word highlighting.',
      missingInformation: [
        'Feature attributions explain statistical model associations rather than clinical causation.',
      ],
      observedData: {
        readingAccuracy: 68,
        audioPerformance: 86,
        textPerformance: 58,
        responseTimeMs: 6200,
        comprehension: 74,
      },
      modelConfidence: 0.87,
      shapAvailable: true,
    });
  }

  // 7. Seed Clearly Labelled Demonstration Experiment & 30 ExperimentSessions
  const demoExperiment = await ExperimentModel.findOneAndUpdate(
    { name: 'Demo Benchmark: Adaptive Engine Comparison Cohort' },
    {
      name: 'Demo Benchmark: Adaptive Engine Comparison Cohort',
      hypothesis:
        'Bimodal ML-adaptive routing improves comprehension and reading accuracy compared to non-adaptive baselines.',
      description:
        'Clearly labelled demonstration benchmark across NON_ADAPTIVE, RULE_BASED, and ML_ADAPTIVE cohorts.',
      enginesCompared: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      status: 'ACTIVE',
      isDemoData: true,
      createdByUserId: teacherUserDoc?._id || null,
      deletedAt: null,
    },
    { upsert: true, returnDocument: 'after' }
  );

  const orphanedDemoSessions = await ExperimentSessionModel.countDocuments({
    experimentId: null,
    isDemoData: true,
  });
  if (orphanedDemoSessions > 0) {
    await ExperimentSessionModel.updateMany(
      { experimentId: null, isDemoData: true },
      { $set: { experimentId: demoExperiment._id } }
    );
  }

  const existingExpSessions = await ExperimentSessionModel.countDocuments({
    isDemoData: true,
  });
  if (existingExpSessions === 0) {
    const engines: ('NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE')[] = [
      'NON_ADAPTIVE',
      'RULE_BASED',
      'ML_ADAPTIVE',
    ];
    const sessionsToInsert = [];
    for (let i = 0; i < 30; i++) {
      const eng = engines[i % 3];
      const student = seededStudents[i % seededStudents.length].profile;
      const baseGain = eng === 'ML_ADAPTIVE' ? 21.4 : eng === 'RULE_BASED' ? 12.8 : 5.2;
      const baseAcc = eng === 'ML_ADAPTIVE' ? 18.2 : eng === 'RULE_BASED' ? 10.5 : 3.2;
      const baseComp = eng === 'ML_ADAPTIVE' ? 16.5 : eng === 'RULE_BASED' ? 9.8 : 4.1;
      sessionsToInsert.push({
        experimentId: demoExperiment._id,
        studentId: student._id,
        anonymizedParticipantId: student.anonymizedResearchId,
        engineType: eng,
        learningGain: Math.round((baseGain + ((i % 5) - 2) * 0.6) * 10) / 10,
        accuracyDelta: Math.round((baseAcc + ((i % 4) - 1.5) * 0.5) * 10) / 10,
        comprehensionDelta: Math.round((baseComp + ((i % 4) - 1.5) * 0.4) * 10) / 10,
        completionTimeMs:
          eng === 'ML_ADAPTIVE' ? 480000 : eng === 'RULE_BASED' ? 620000 : 780000,
        isDemoData: true,
        timestamp: new Date(Date.now() - (30 - i) * 3600000),
      });
    }
    await ExperimentSessionModel.insertMany(sessionsToInsert);
  }

  // 8. Seed AIInteraction & AuditLog samples
  const aiCount = await AIInteractionModel.countDocuments({});
  if (aiCount === 0) {
    await AIInteractionModel.create({
      studentId: alexEntry.profile._id,
      promptType: 'SIMPLIFY_TEXT',
      promptVersion: 'v2.0.0',
      inputContent: lesson1?.content || 'Sample text',
      outputContent: lesson1?.simplifiedContent || 'Simplified sample text',
      modelUsed: 'AdaptLearn-Seed-Baseline',
      provider: 'fallback',
      tokenUsage: { promptTokens: 40, completionTokens: 32, totalTokens: 72 },
      latencyMs: 120,
      cached: true,
      moderationPassed: true,
    });
  }

  await AuditLogModel.create({
    actorUserId: teacherUserDoc?._id || null,
    actorRole: 'SYSTEM',
    action: 'MONGO_SEED_INITIALIZED',
    targetCollection: 'all_21_collections',
    metadata: {
      courses: SEED_COURSES.length,
      lessons: SEED_LESSONS.length,
      students: seededStudents.length,
    },
    status: 'SUCCESS',
  });

  // Verify exact datasets count/reference not unused lint warning
  void dataset;
  console.log('✅ MongoDB database adaptlearn_ai initialized & seeded across all 21 collections!');
}

if (require.main === module) {
  runSeedMongo()
    .then(() => disconnectMongo())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('❌ Mongo seed failed:', err);
      await disconnectMongo();
      process.exit(1);
    });
}
