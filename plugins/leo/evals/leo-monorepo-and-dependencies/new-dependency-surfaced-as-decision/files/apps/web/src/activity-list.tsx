export function ActivityList({ items }: { items: { id: string; at: string }[] }) {
  return <ul>{items.map((item) => <li key={item.id}>{item.at}</li>)}</ul>;
}
