export class Subscription {
  private constructor(private readonly state: { id: string; cancelledAt: string | undefined }) {}

  static rehydrate(state: { id: string; cancelledAt: string | undefined }) {
    return new Subscription(state);
  }

  isCancelled(): boolean {
    return this.state.cancelledAt != null;
  }

  cancel(at: string): void {
    this.state.cancelledAt = at;
  }

  toSnapshot() {
    return { ...this.state };
  }
}
