export class OrderValidationError extends Error {}

export async function insertOrder(database, body) {
  const { customer, product, quantity } = body ?? {};
  const validCustomer =
    customer &&
    ['name', 'email', 'address', 'phone'].every(
      (field) => typeof customer[field] === 'string' && customer[field].trim().length > 0,
    );
  const validProduct =
    product &&
    ['id', 'title', 'image'].every(
      (field) => typeof product[field] === 'string' && product[field].trim().length > 0,
    ) &&
    (typeof product.price === 'string' || typeof product.price === 'number') &&
    String(product.price).trim().length > 0;

  if (!validCustomer || !validProduct || !Number.isSafeInteger(quantity) || quantity < 1) {
    throw new OrderValidationError('Valid customer, product, and quantity are required.');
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
      price: String(product.price).trim(),
    },
    quantity,
    status: 'Pending',
    createdAt: new Date(),
  };

  const result = await database.collection('orders').insertOne(order);
  return {
    success: true,
    message: 'Order saved successfully!',
    order: { ...order, id: result.insertedId.toString() },
  };
}
