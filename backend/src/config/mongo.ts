import mongoose, { ClientSession } from 'mongoose';
import { ENV } from './env';

let transactionsSupportedCache: boolean | null = null;

/**
 * Connects Mongoose to MongoDB (`adaptlearn_ai` database by default) and detects
 * replica-set/mongos transaction capability once.
 */
export async function connectMongo(uri: string = ENV.MONGODB_URI): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    dbName: 'adaptlearn_ai',
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 20,
  });

  await detectTransactionSupport();
  return mongoose;
}

export async function detectTransactionSupport(): Promise<boolean> {
  if (transactionsSupportedCache !== null) {
    return transactionsSupportedCache;
  }
  try {
    const db = mongoose.connection.db;
    if (!db) {
      transactionsSupportedCache = false;
      return false;
    }
    const hello = await db.admin().command({ hello: 1 });
    transactionsSupportedCache = Boolean(hello.setName || hello.msg === 'isdbgrid');
  } catch {
    transactionsSupportedCache = false;
  }
  return transactionsSupportedCache;
}

export async function disconnectMongo(): Promise<void> {
  transactionsSupportedCache = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function pingMongo(): Promise<{ ok: boolean; dbName: string; transactionsSupported: boolean }> {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return { ok: false, dbName: 'adaptlearn_ai', transactionsSupported: false };
    }
    const res = await mongoose.connection.db.admin().command({ ping: 1 });
    const txSupported = await detectTransactionSupport();
    return {
      ok: res.ok === 1,
      dbName: mongoose.connection.db.databaseName,
      transactionsSupported: txSupported,
    };
  } catch {
    return { ok: false, dbName: 'adaptlearn_ai', transactionsSupported: false };
  }
}

/**
 * Runs multi-step database work inside a MongoDB ACID transaction when connected to a
 * replica set / Atlas cluster, or runs directly on standalone local instances.
 */
export async function withOptionalTransaction<T>(
  work: (session: ClientSession | undefined) => Promise<T>
): Promise<T> {
  const txSupported = await detectTransactionSupport();
  if (!txSupported) {
    return work(undefined);
  }

  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
