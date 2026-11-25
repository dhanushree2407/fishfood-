
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function saveOrder(order) {
  const response = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(order),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Order submission failed");
  }

  return data;
}
