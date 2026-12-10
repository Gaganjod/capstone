import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    // Structured JSON log line (never includes Authorization headers, bodies, or credentials)
    if (process.env.NODE_ENV !== 'test') {
      console.log(
        JSON.stringify({
          level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
          requestId,
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          durationMs,
          timestamp: new Date().toISOString(),
        })
      );
    }
  });

  next();
}
