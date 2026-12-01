export function mapOrder(row: { id?: string }) {
  return { id: row.id!.trim() };
}
