import pinoHttp from "pino-http";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "./app";

vi.mock("pino-http", () => ({
  default: vi.fn(() => (_req: unknown, _res: unknown, next: () => void) => next()),
}));

type Serializers = {
  req: (req: Record<string, unknown>) => { id: unknown; method: unknown; url: string };
  res: (res: { statusCode: number }) => { statusCode: number };
};

function serializers(): Serializers {
  createApp();
  const calls = vi.mocked(pinoHttp).mock.calls;
  const options = calls[calls.length - 1][0] as unknown as { serializers: Serializers };
  return options.serializers;
}

describe("request log serializers", () => {
  it("keeps the id, method and path of the original url and drops the query string", () => {
    const { req } = serializers();
    expect(req({ id: 7, method: "GET", originalUrl: "/api/health?token=secret", url: "/health" })).toEqual({
      id: 7,
      method: "GET",
      url: "/api/health",
    });
  });

  it("falls back to url when there is no original url", () => {
    const { req } = serializers();
    expect(req({ id: 1, method: "POST", url: "/plain?a=1" }).url).toBe("/plain");
  });

  it("logs only the status code of a response", () => {
    const { res } = serializers();
    expect(res({ statusCode: 204, ...{ headers: { "set-cookie": "sid=1" } } })).toEqual({ statusCode: 204 });
  });
});
