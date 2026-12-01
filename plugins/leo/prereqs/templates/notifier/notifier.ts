// Serves react-query-and-forms: mutations use one shared notifier for success/error toasts, never a hand-rolled toast.

export interface Notifier {
  success(message: string): void;
  error(message: string): void;
}

// TODO(ask): implement Notifier over the repo's toast library and expose it through a context hook.
export class RecordingNotifier implements Notifier {
  readonly successes: string[] = [];
  readonly errors: string[] = [];

  success(message: string): void {
    this.successes.push(message);
  }

  error(message: string): void {
    this.errors.push(message);
  }
}
