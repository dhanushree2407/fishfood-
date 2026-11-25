import { getDatabase } from '../server/mongodb.js';
import { insertOrder, OrderValidationError } from '../server/order-service.js';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const database = await getDatabase();
    const savedOrder = await insertOrder(database, request.body);
    return response.status(201).json(savedOrder);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return response.status(400).json({ error: error.message });
    }

    console.error('Failed to save order:', error.message);
    return response.status(500).json({ error: 'Could not save your order. Please try again.' });
  }
}
