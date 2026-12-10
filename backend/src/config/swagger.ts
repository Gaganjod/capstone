import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'AdaptLearn AI API',
      version: '2.0.0',
      description:
        'Dynamic Learner Modeling for Multimodal Adaptive Learning Using Explainable AI. Built on Express, TypeScript, MongoDB/Mongoose, FastAPI/XGBoost/SHAP, and Gemini GenAI.',
    },
    servers: [
      { url: '/api/v1', description: 'Version 1 API (Primary)' },
      { url: '/api', description: 'Legacy Compatibility Alias' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registration, login, JWT refresh, consent & logout' },
      { name: 'Privacy', description: 'Consent management, personal export & deletion' },
      { name: 'Students', description: 'Student profiles, goals, learner state & accessibility' },
      { name: 'Teachers', description: 'Educator cohort analytics & report export' },
      { name: 'Courses & Lessons', description: 'Courses, dyslexia chapters & adaptive ordering' },
      { name: 'Assessments & Sessions', description: 'Baseline screening, reading sessions & quiz attempts' },
      { name: 'Recommendations & XAI', description: 'Adaptive recommendations and SHAP explanations' },
      { name: 'Research & Experiments', description: 'Experiment comparison & anonymized dataset export' },
      { name: 'MLOps & Datasets', description: 'Datasets, async model training runs, metrics & rollback' },
      { name: 'GenAI', description: 'Controlled Gemini chapter, question, simplification & feedback endpoints' },
    ],
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options) as Record<string, any>;

// Add concise path index so Swagger UI renders rich interactive endpoints immediately
swaggerSpec.paths = {
  '/health': {
    get: { tags: ['MLOps & Datasets'], summary: 'Check API, MongoDB, and ML service health', responses: { '200': { description: 'Healthy' } } },
  },
  '/auth/register': {
    post: { tags: ['Auth'], summary: 'Register student, teacher, or researcher with consent validation', responses: { '201': { description: 'Registered' } } },
  },
  '/auth/login': {
    post: { tags: ['Auth'], summary: 'Authenticate and receive access + refresh JWT tokens', responses: { '200': { description: 'Authenticated' } } },
  },
  '/auth/refresh': {
    post: { tags: ['Auth'], summary: 'Rotate refresh token and issue new access JWT', responses: { '200': { description: 'Refreshed' } } },
  },
  '/auth/me': {
    get: { tags: ['Auth'], security: [{ BearerAuth: [] }], summary: 'Get authenticated profile & learner state', responses: { '200': { description: 'OK' } } },
  },
  '/privacy/consent': {
    patch: { tags: ['Privacy'], security: [{ BearerAuth: [] }], summary: 'Update speech, research, and guardian consent', responses: { '200': { description: 'Updated' } } },
  },
  '/privacy/export': {
    get: { tags: ['Privacy'], security: [{ BearerAuth: [] }], summary: 'Export personal learner records as JSON', responses: { '200': { description: 'JSON bundle' } } },
  },
  '/privacy/account': {
    delete: { tags: ['Privacy'], security: [{ BearerAuth: [] }], summary: 'Soft-delete user account and revoke sessions', responses: { '200': { description: 'Deleted' } } },
  },
  '/students/{studentId}': {
    get: { tags: ['Students'], security: [{ BearerAuth: [] }], summary: 'Fetch complete student profile, progress, goals, streak, and recommendation', responses: { '200': { description: 'OK' } } },
  },
  '/teachers/dashboard': {
    get: { tags: ['Teachers'], security: [{ BearerAuth: [] }], summary: 'Fetch real MongoDB teacher classroom analytics', responses: { '200': { description: 'OK' } } },
  },
  '/teachers/export': {
    get: { tags: ['Teachers'], security: [{ BearerAuth: [] }], summary: 'Export classroom analytics as CSV or JSON', responses: { '200': { description: 'Export stream' } } },
  },
  '/lessons': {
    get: { tags: ['Courses & Lessons'], summary: 'List paginated chapters filtered by category/difficulty/search', responses: { '200': { description: 'OK' } } },
  },
  '/assessments': {
    post: { tags: ['Assessments & Sessions'], security: [{ BearerAuth: [] }], summary: 'Submit baseline reading assessment and generate initial SHAP recommendation', responses: { '201': { description: 'Created' } } },
  },
  '/reading-sessions': {
    post: { tags: ['Assessments & Sessions'], security: [{ BearerAuth: [] }], summary: 'Persist bimodal reading session and optional consented oral fluency metrics', responses: { '201': { description: 'Recorded' } } },
  },
  '/attempts': {
    post: { tags: ['Assessments & Sessions'], security: [{ BearerAuth: [] }], summary: 'Submit comprehension attempt and update LearnerState EMA', responses: { '201': { description: 'Recorded' } } },
  },
  '/recommendations/{studentId}': {
    get: { tags: ['Recommendations & XAI'], security: [{ BearerAuth: [] }], summary: 'Generate adaptive recommendation and SHAP feature attribution', responses: { '200': { description: 'OK' } } },
  },
  '/experiments/comparison': {
    get: { tags: ['Research & Experiments'], summary: 'Compare NON_ADAPTIVE, RULE_BASED, and ML_ADAPTIVE cohorts with significance stats', responses: { '200': { description: 'OK' } } },
  },
  '/experiments/export': {
    get: { tags: ['Research & Experiments'], security: [{ BearerAuth: [] }], summary: 'Export anonymized experiment cohort telemetry', responses: { '200': { description: 'Anonymized export' } } },
  },
  '/ml/train': {
    post: { tags: ['MLOps & Datasets'], security: [{ BearerAuth: [] }], summary: 'Trigger non-blocking background ML training run', responses: { '202': { description: 'Queued' } } },
  },
  '/genai/chapters': {
    post: { tags: ['GenAI'], security: [{ BearerAuth: [] }], summary: 'Generate schema-validated chapter persisted in MongoDB', responses: { '201': { description: 'Created' } } },
  },
};
