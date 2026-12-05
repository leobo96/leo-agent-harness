export function handle(input: { userId: string; occurredAt: Date }) {
  return [input.userId, input.occurredAt];
}
