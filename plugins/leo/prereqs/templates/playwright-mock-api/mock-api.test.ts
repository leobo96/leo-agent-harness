import { describe, expect, it } from "vitest";
import { interceptCommand, mockApi, toRoutePattern } from "./mock-api";

type Handler = (route: StubRoute) => Promise<void>;

class StubRoute {
  fulfilled: Record<string, unknown> | null = null;
  fellBack = false;

  constructor(
    private readonly method: string,
    private readonly postData?: unknown,
  ) {}

  request() {
    return { method: () => this.method, postDataJSON: () => this.postData };
  }

  async fulfill(options: Record<string, unknown>) {
    this.fulfilled = options;
  }

  async fallback() {
    this.fellBack = true;
  }
}

class StubPage {
  readonly routes: { pattern: RegExp; handler: Handler }[] = [];

  async route(pattern: RegExp, handler: Handler) {
    this.routes.push({ pattern, handler });
  }
}

function firstRoute(page: StubPage) {
  const [first] = page.routes;
  if (first === undefined) throw new Error("no route registered");
  return first;
}

function asPage(stub: StubPage): Parameters<typeof mockApi>[0] {
  // The stub implements only the Page.route surface the helpers use.
  return stub as never;
}

describe("toRoutePattern", () => {
  it("matches the pathname on any non-localhost host", () => {
    const pattern = toRoutePattern("https://api.example.com/orders");
    expect(pattern.test("https://other.host/orders")).toBe(true);
    expect(pattern.test("https://other.host/orders?page=2")).toBe(true);
    expect(pattern.test("http://localhost:3000/orders")).toBe(false);
  });

  it("does not match a longer path or a page route", () => {
    const pattern = toRoutePattern("https://api.example.com/orders");
    expect(pattern.test("https://other.host/orders/1")).toBe(false);
    expect(pattern.test("https://other.host/my-orders")).toBe(false);
  });

  it("accepts a relative path on any host, localhost included", () => {
    const pattern = toRoutePattern("/settings");
    expect(pattern.test("http://localhost:3000/settings")).toBe(true);
  });

  it("escapes regex characters in the path", () => {
    const pattern = toRoutePattern("https://api.example.com/v1.0/items");
    expect(pattern.test("https://h/v1.0/items")).toBe(true);
    expect(pattern.test("https://h/v1x0/items")).toBe(false);
  });

  it("throws on an empty url", () => {
    expect(() => toRoutePattern("")).toThrow("MockRoute.url is empty");
  });
});

describe("mockApi", () => {
  it("fulfills a matching GET with JSON", async () => {
    const page = new StubPage();
    await mockApi(asPage(page), [{ url: "https://api.x.com/a", body: { ok: 1 } }]);
    const route = new StubRoute("GET");
    await firstRoute(page).handler(route);
    expect(route.fulfilled).toEqual({
      status: 200,
      contentType: "application/json",
      body: '{"ok":1}',
    });
  });

  it("falls back when the method differs", async () => {
    const page = new StubPage();
    await mockApi(asPage(page), [{ url: "https://api.x.com/a", body: {} }]);
    const route = new StubRoute("POST");
    await firstRoute(page).handler(route);
    expect(route.fellBack).toBe(true);
    expect(route.fulfilled).toBeNull();
  });

  it("honours status, headers, a RegExp url and an explicit method", async () => {
    const page = new StubPage();
    await mockApi(asPage(page), [
      { url: /\/orders\/\d+$/, method: "DELETE", status: 204, body: null, headers: { etag: "1" } },
    ]);
    expect(firstRoute(page).pattern.test("https://h/orders/12")).toBe(true);
    const route = new StubRoute("DELETE");
    await firstRoute(page).handler(route);
    expect(route.fulfilled).toMatchObject({ status: 204, headers: { etag: "1" }, body: "null" });
  });

  it("waits for delayMs and for holdUntil before fulfilling", async () => {
    const page = new StubPage();
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await mockApi(asPage(page), [
      { url: "https://api.x.com/a", delayMs: 20, holdUntil: gate, body: {} },
    ]);
    const route = new StubRoute("GET");
    const started = Date.now();
    const pending = firstRoute(page).handler(route);
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(route.fulfilled).toBeNull();
    release();
    await pending;
    expect(route.fulfilled).not.toBeNull();
    expect(Date.now() - started).toBeGreaterThanOrEqual(19);
  });
});

describe("interceptCommand", () => {
  it("captures the body of the POST whose command matches", async () => {
    const page = new StubPage();
    const captured = await interceptCommand(asPage(page), /\/commands$/, "create-order");
    const route = new StubRoute("POST", { command: "create-order", data: { n: 1 } });
    await firstRoute(page).handler(route);
    expect(captured.payload).toEqual({ command: "create-order", data: { n: 1 } });
    expect(route.fulfilled).toMatchObject({
      status: 200,
      body: JSON.stringify({ status: "ok", command: "create-order" }),
    });
  });

  it("ignores a different command but still answers it", async () => {
    const page = new StubPage();
    const captured = await interceptCommand(asPage(page), /\/commands$/, "create-order");
    const route = new StubRoute("POST", { command: "delete-order" });
    await firstRoute(page).handler(route);
    expect(captured.payload).toBeNull();
    expect(route.fulfilled).not.toBeNull();
  });

  it("falls back on a non-POST request", async () => {
    const page = new StubPage();
    const captured = await interceptCommand(asPage(page), /\/commands$/, "create-order");
    const route = new StubRoute("GET");
    await firstRoute(page).handler(route);
    expect(route.fellBack).toBe(true);
    expect(captured.payload).toBeNull();
  });

  it("tolerates a POST with no JSON body", async () => {
    const page = new StubPage();
    const captured = await interceptCommand(asPage(page), /\/commands$/, "create-order");
    const route = new StubRoute("POST", null);
    await firstRoute(page).handler(route);
    expect(captured.payload).toBeNull();
  });
});
