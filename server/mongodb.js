import { MongoClient } from 'mongodb';

const mongoGlobal = globalThis;

export async function getDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!mongoGlobal.mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
    });
    mongoGlobal.mongoClientPromise = client.connect();
  }

  try {
    const client = await mongoGlobal.mongoClientPromise;
    const databaseName = process.env.MONGODB_DB?.trim() || 'foodapp';
    return client.db(databaseName);
  } catch (error) {
    mongoGlobal.mongoClientPromise = undefined;
    throw error;
  }
}