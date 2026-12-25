import fs from "node:fs";
import request from "supertest";
import { HealthSchema } from "@scaffold/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.js";

describe("createApp HTTP behaviour", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.spyOn(fs, "existsSync").mockReturnValue(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("returns 404 for an unknown /api route when there is no client dist", async () => {
    const res = await request(createApp()).get("/api/does-not-exist");
    expect(res.status).toBe(404);
  });

  it("returns 400 for a malformed JSON body without leaking a stack trace", async () => {
    const res = await request(createApp())
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send('{"broken":');
    expect(res.status).toBe(400);
    expect(res.text).not.toMatch(/\n\s+at /);
    expect(res.text).not.toContain("SyntaxError");
  });

  it("sets helmet headers and hides x-powered-by", async () => {
    const res = await request(createApp()).get("/api/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("validates the health body against HealthSchema", async () => {
    const res = await request(createApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(HealthSchema.safeParse(res.body).success).toBe(true);
  });

  it("does not rate limit /api/health", async () => {
    const app = createApp();
    for (let i = 0; i < 305; i++) {
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.headers["ratelimit"]).toBeUndefined();
    }
  });

  it("answers 429 with RateLimit headers after 300 non-health requests", async () => {
    const app = createApp();
    for (let i = 0; i < 300; i++) {
      const res = await request(app).get("/api/nope");
      expect(res.status).toBe(404);
    }
    const limited = await request(app).get("/api/nope");
    expect(limited.status).toBe(429);
    expect(limited.headers["ratelimit"]).toBeDefined();
    expect(limited.headers["ratelimit-policy"]).toBeDefined();
  });
});
