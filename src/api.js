
export async function saveOrder(order) {
  const response = await fetch('/api/orders', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(order),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Order submission failed (${response.status})`);
  }

  if (!data) {
    throw new Error('The orders API returned an invalid response.');
  }

  return data;
}
