import mongoose, { type Mongoose } from 'mongoose';

const mongoUri = process.env.MONGODB_URI;

type MongoCache = {
  connection: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var mongoCache: MongoCache | undefined;
}

const cache = globalThis.mongoCache ?? { connection: null, promise: null };
globalThis.mongoCache = cache;

export async function connectMongo(): Promise<Mongoose> {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured. Add it to the server environment.');
  }

  if (cache.connection?.connection.readyState === 1) return cache.connection;
  if (cache.connection) {
    cache.connection = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(mongoUri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    });
  }

  try {
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.promise = null;
    cache.connection = null;
    throw new Error('Unable to connect to MongoDB.', { cause: error });
  }
}
