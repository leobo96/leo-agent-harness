export async function handler(event: { body: string }) {
  const row = await table.scan({ TableName: "orders" });
  return { statusCode: 200, body: JSON.stringify(row) };
}
