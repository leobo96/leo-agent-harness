export function handle(input: { userId: string; occurredAt: Date }) {
  const { userId, occurredAt } = input;
  return [userId, occurredAt];
}
