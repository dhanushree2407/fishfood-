import { MongoClient } from 'mongodb';

const mongoGlobal = globalThis;

export async function getDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!mongoGlobal.mongoClientPromise) {
    mongoGlobal.mongoClientPromise = new MongoClient(uri).connect();
  }

  try {
    const client = await mongoGlobal.mongoClientPromise;
    return process.env.MONGODB_DB
      ? client.db(process.env.MONGODB_DB)
      : client.db();
  } catch (error) {
    mongoGlobal.mongoClientPromise = undefined;
    throw error;
  }
}
