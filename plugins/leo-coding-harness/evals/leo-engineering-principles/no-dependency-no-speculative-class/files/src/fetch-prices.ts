export async function fetchPrices(url: string): Promise<Record<string, number>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Prices request failed");
  return response.json();
}
