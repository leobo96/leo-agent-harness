// --- helpers ---
// fetch the order
export async function fetchOrder(id: string) {
  // new: null check added
  if (id == null) throw new Error("id required");
  const order = await db.get(id); // get from db
  // previously this used a cache, removed in v2
  return order;
}

// The payments API returns amounts as strings with a trailing space on old orders;
// trim before parsing or Decimal throws.
export function parseAmount(raw: string) {
  // in case this gets called twice
  return new Decimal(raw.trim());
}

/**
 * Loads every order for a customer.
 * We tried a join first but it was too slow, so we page instead.
 * Paging was measured at about 200ms per page on staging in March.
 * Callers should not rely on the order of the result.
 */
export async function listOrders(customerId: string) {
  return db.page(customerId);
}
