import { getDatabase } from '../server/mongodb.js';
import { insertOrder, OrderValidationError } from '../server/order-service.js';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = request.body;
    if (typeof body === 'string') body = JSON.parse(body);

    const database = await getDatabase();
    const savedOrder = await insertOrder(database, body);
    return response.status(201).json(savedOrder);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return response.status(400).json({ error: error.message });
    }

    console.error('Failed to save order:', error);
    return response.status(500).json({
      error: 'Could not save your order. Please try again.',
    });
  }
}