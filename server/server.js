import express from 'express';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI must be set in server/.env');
}

const port = Number(process.env.PORT || 5000);
const client = new MongoClient(mongoUri);
const app = express();
let database;
let orders;

app.use(express.json({ limit: '16kb' }));

app.get('/api/health', async (_request, response) => {
  try {
    await database.command({ ping: 1 });
    response.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('MongoDB health check failed:', error.message);
    response.status(503).json({ error: 'Database is unavailable' });
  }
});

app.post('/api/orders', async (request, response) => {
  const { customer, product, quantity } = request.body ?? {};
  const validCustomer =
    customer &&
    ['name', 'email', 'address', 'phone'].every(
      (field) => typeof customer[field] === 'string' && customer[field].trim().length > 0,
    );
  const validProduct =
    product &&
    ['id', 'title', 'image', 'price'].every(
      (field) => typeof product[field] === 'string' && product[field].trim().length > 0,
    );

  if (!validCustomer || !validProduct || !Number.isSafeInteger(quantity) || quantity < 1) {
    response.status(400).json({ error: 'Valid customer, product, and quantity are required' });
    return;
  }

  const order = {
    customer: {
      name: customer.name.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),
      phone: customer.phone.trim(),
    },
    product: {
      id: product.id.trim(),
      title: product.title.trim(),
      image: product.image.trim(),
      price: product.price.trim(),
    },
    quantity,
    createdAt: new Date(),
  };

  try {
    const result = await orders.insertOne(order);
    response.status(201).json({ ...order, id: result.insertedId.toString() });
  } catch (error) {
    console.error('Failed to save order to MongoDB:', error.message);
    response.status(500).json({ error: 'Could not save your order. Please try again.' });
  }
});

async function startServer() {
  await client.connect();
  database = process.env.MONGODB_DB
    ? client.db(process.env.MONGODB_DB)
    : client.db();
  await database.command({ ping: 1 });
  orders = database.collection('orders');

  app.listen(port, () => {
    console.log(`API listening on port ${port}; MongoDB connected`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the API server:', error.message);
  process.exitCode = 1;
});