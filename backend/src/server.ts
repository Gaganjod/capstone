import app from './app';
import { ENV } from './config/env';
import { connectMongo, disconnectMongo } from './config/mongo';

async function bootstrap() {
  try {
    await connectMongo();
    console.log('✅ Connected to MongoDB (adaptlearn_ai)');
  } catch (err) {
    console.error('❌ MongoDB initial connection failed:', (err as Error)?.message);
    process.exit(1);
  }

  const server = app.listen(ENV.PORT, () => {
    console.log(`🚀 AdaptLearn AI Backend v2 running on port ${ENV.PORT} [${ENV.NODE_ENV}]`);
    console.log(`📚 OpenAPI Docs: http://localhost:${ENV.PORT}/api/docs`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}, closing HTTP server & MongoDB...`);
    server.close(async () => {
      await disconnectMongo();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
