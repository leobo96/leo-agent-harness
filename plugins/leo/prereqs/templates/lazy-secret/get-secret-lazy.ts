// Serves aws-lambda-hono-sst: bind a secret only if every invocation needs it; otherwise load it lazily at first use.

/** Memoizes the first successful fetch; a failed fetch is retried on the next call. */
export function createLazySecret(fetchSecret: () => Promise<string>): () => Promise<string> {
  let pending: Promise<string> | undefined;

  return () => {
    pending ??= fetchSecret().catch((error: unknown) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}

// TODO(ask): the secret store (SSM, Secrets Manager, env) and parameter path; build one per secret:
// export const getStripeKey = createLazySecret(() => ssm.getParameter("/app/stripe-key"));
