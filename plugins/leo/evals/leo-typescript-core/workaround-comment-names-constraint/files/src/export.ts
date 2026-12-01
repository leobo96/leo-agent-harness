export function sortRows(rows: Row[]) {
  return rows.sort((first, second) => first.id - second.id);
}
