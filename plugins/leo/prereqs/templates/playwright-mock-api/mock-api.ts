// Serves testing: the UI suite mocks every external call at the network layer, never in hooks.
import type { Page } from "@playwright/test";

export type MockRoute = {
  /** Full endpoint URL (host is ignored) or a RegExp for dynamic path segments. */
  url: string | RegExp;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  status?: number;
  /** Holds the response this long so a spec can assert the pending state. */
  delayMs?: number;
  /** Holds the response until this settles. */
  holdUntil?: Promise<unknown>;
  body: unknown;
  headers?: Record<string, string>;
};

/** Matches the pathname on any non-localhost host; a short API path like /settings must not swallow the app's own page route. */
export function toRoutePattern(url: string): RegExp {
  if (!url) {
    throw new Error("mockApi: MockRoute.url is empty; was an endpoint constant deleted?");
  }
  const isAbsolute = URL.canParse(url);
  const path = isAbsolute ? new URL(url).pathname : url;
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hostPattern = isAbsolute ? "(?!localhost)[^/]+" : "[^/]+";
  return new RegExp(`://${hostPattern}${escaped}(\\?.*)?$`);
}

export async function mockApi(page: Page, routes: MockRoute[]) {
  for (const route of routes) {
    const method = route.method ?? "GET";
    const pattern =
      route.url instanceof RegExp ? route.url : toRoutePattern(route.url);

    await page.route(pattern, async (handler) => {
      if (handler.request().method() !== method) {
        await handler.fallback();
        return;
      }
      if (route.delayMs != null) {
        await new Promise((resolve) => setTimeout(resolve, route.delayMs));
      }
      if (route.holdUntil != null) await route.holdUntil;
      await handler.fulfill({
        status: route.status ?? 200,
        contentType: "application/json",
        body: JSON.stringify(route.body),
        ...(route.headers != null && { headers: route.headers }),
      });
    });
  }
}

type CapturedCommand = { payload: Record<string, unknown> | null };

/** Captures the body of the POST whose `command` field matches; assert the wire payload, not a side effect. */
export async function interceptCommand(
  page: Page,
  pattern: RegExp,
  command: string,
): Promise<CapturedCommand> {
  const captured: CapturedCommand = { payload: null };

  await page.route(pattern, async (handler) => {
    if (handler.request().method() !== "POST") {
      await handler.fallback();
      return;
    }
    const body = handler.request().postDataJSON();
    if (body?.command === command) captured.payload = body;
    await handler.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ status: "ok", command: body?.command }),
    });
  });

  return captured;
}
