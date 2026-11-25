import express from 'express';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { getDatabase } from './mongodb.js';
import { insertOrder, OrderValidationError } from './order-service.js';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const port = Number(process.env.PORT || 5000);
const app = express();
let database;

app.use(express.json({ limit: '16kb' }));

app.get('/api/health', async (_request, response) => {
  try {
    await database.command({ ping: 1 });
    response.json({ status: 'ok', database: database.databaseName });
  } catch (error) {
    console.error('MongoDB health check failed:', error.message);
    response.status(503).json({ error: 'MongoDB is unavailable' });
  }
});

app.post('/api/orders', async (request, response) => {
  try {
    const savedOrder = await insertOrder(database, request.body);
    response.status(201).json(savedOrder);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      response.status(400).json({ error: error.message });
      return;
    }

    console.error('Failed to save order:', error.message);
    response.status(500).json({ error: 'Could not save your order. Please try again.' });
  }
});

async function startServer() {
  database = await getDatabase();
  await database.command({ ping: 1 });

  app.listen(port, () => {
    console.log(`API running on port ${port}; MongoDB connected to ${database.databaseName}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the API server:', error.message);
  process.exitCode = 1;
});
