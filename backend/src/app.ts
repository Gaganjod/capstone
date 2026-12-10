import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { ENV } from './config/env';
import { pingMongo } from './config/mongo';
import { swaggerSpec } from './config/swagger';
import routes from './routes';
import { requestLoggerMiddleware } from './middleware/logger.middleware';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();

// Security & HTTP hardening
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no origin) or allowlisted origins
      if (!origin || ENV.CORS_ORIGINS.includes(origin) || ENV.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS policy`));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(requestLoggerMiddleware);

// Rate Limiting (bypassed only in automated unit tests if NODE_ENV=test)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => ENV.NODE_ENV === 'test',
  message: { error: 'Too many requests, please try again later.', code: 'RATE_LIMITED' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => ENV.NODE_ENV === 'test',
  message: { error: 'Too many authentication attempts, please slow down.', code: 'AUTH_RATE_LIMITED' },
});

app.use('/api', apiLimiter);
app.use(['/api/auth', '/api/v1/auth'], authLimiter);

// Health Check (Supports /, /health, /api/health, and /api/v1/health)
app.get(['/health', '/api/health', '/api/v1/health'], async (_req, res) => {
  const mongoStatus = await pingMongo();
  res.status(mongoStatus.ok ? 200 : 503).json({
    status: mongoStatus.ok ? 'healthy' : 'degraded',
    service: 'AdaptLearn AI Express Backend API v2',
    database: mongoStatus,
    timestamp: new Date().toISOString(),
  });
});

// Swagger / OpenAPI Documentation
app.get(['/api/openapi.json', '/api/v1/openapi.json'], (_req, res) => {
  res.json(swaggerSpec);
});
app.use(['/api/docs', '/api/v1/docs'], swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Versioned REST API + backward-compatible /api alias
app.use('/api/v1', routes);
app.use('/api', routes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
    code: 'ROUTE_NOT_FOUND',
  });
});

// Centralized Exception Handler
app.use(errorMiddleware);

export default app;
