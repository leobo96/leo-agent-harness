// Serves storybook-and-i18n: ONE provider wrapper shared by Storybook and component tests; register every new Context here.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

// TODO(ask): add each app-wide provider (i18n with the real glossary, auth, router, tracking, currency),
// each with a fake value, in the order the real app nests them.
function MockQueryProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: a bare useState(new QueryClient()) builds a client every render and discards the cache.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export function AllProviders({ children }: { children: ReactNode }) {
  return <MockQueryProvider>{children}</MockQueryProvider>;
}

// Storybook: in the preview config use `decorators: [allProvidersDecorator]`.
export function allProvidersDecorator(Story: () => ReactNode) {
  return (
    <AllProviders>
      <Story />
    </AllProviders>
  );
}
