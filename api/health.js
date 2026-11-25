import { getDatabase } from '../server/mongodb.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const database = await getDatabase();
    await database.command({ ping: 1 });
    return response.json({
      status: 'ok',
      database: database.databaseName,
    });
  } catch (error) {
    console.error('MongoDB health check failed:', error.message);
    return response.status(503).json({ error: 'MongoDB is unavailable' });
  }
}
