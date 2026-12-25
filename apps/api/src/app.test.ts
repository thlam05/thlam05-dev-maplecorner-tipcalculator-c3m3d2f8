import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app";

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const res = await request(createApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("request log line", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("writes one JSON line with status and duration, without query or cookies", async () => {
    const lines: string[] = [];
    const capture = (fd: number, data: unknown) => {
      if (fd !== 1) return false;
      lines.push(typeof data === "string" ? data : Buffer.from(data as Uint8Array).toString("utf8"));
      return true;
    };
    const realWrite = fs.write;
    const realWriteSync = fs.writeSync;
    // pino writes to fd 1 through sonic-boom, asynchronously via fs.write unless it falls back to writeSync.
    vi.spyOn(fs, "write").mockImplementation(((fd: number, data: unknown, ...rest: unknown[]) => {
      if (!capture(fd, data)) return (realWrite as (...args: unknown[]) => void)(fd, data, ...rest);
      const cb = rest.find((r) => typeof r === "function") as ((err: null, n: number) => void) | undefined;
      cb?.(null, Buffer.byteLength(lines[lines.length - 1]));
    }) as unknown as typeof fs.write);
    vi.spyOn(fs, "writeSync").mockImplementation(((fd: number, data: unknown, ...rest: unknown[]) => {
      if (!capture(fd, data)) return (realWriteSync as (...args: unknown[]) => number)(fd, data, ...rest);
      return Buffer.byteLength(lines[lines.length - 1]);
    }) as typeof fs.writeSync);

    await request(createApp())
      .get("/api/health?token=hidden-query")
      .set("Cookie", "sid=hidden-value")
      .set("Authorization", "Bearer hidden-auth");

    type Entry = { req?: { url?: string }; res?: { statusCode: number }; responseTime?: number };
    const entries = () =>
      lines
        .join("")
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l) as Entry);
    await vi.waitFor(() => {
      expect(entries().some((e) => e.req?.url === "/api/health")).toBe(true);
    });
    const health = entries().filter((e) => e.req?.url === "/api/health");
    expect(health).toHaveLength(1);
    expect(health[0].res?.statusCode).toBe(200);
    expect(typeof health[0].responseTime).toBe("number");
    const line = JSON.stringify(health[0]);
    expect(line).not.toContain("hidden-value");
    expect(line).not.toContain("hidden-query");
    expect(line).not.toContain("hidden-auth");
  });
});

describe("static serving", () => {
  const originalCwd = process.cwd();
  let tmp = "";

  afterEach(() => {
    process.chdir(originalCwd);
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
    tmp = "";
  });

  function layout(withDist: boolean) {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "api-static-"));
    fs.mkdirSync(path.join(tmp, "api"));
    if (withDist) {
      fs.mkdirSync(path.join(tmp, "web", "dist"), { recursive: true });
      fs.writeFileSync(path.join(tmp, "web", "dist", "index.html"), "<html>spa-shell</html>");
      fs.writeFileSync(path.join(tmp, "web", "dist", "app.js"), "export {};");
    }
    process.chdir(path.join(tmp, "api"));
  }

  it("serves built assets and falls back to index.html for unknown routes", async () => {
    layout(true);
    const app = createApp();
    expect((await request(app).get("/app.js")).status).toBe(200);
    const page = await request(app).get("/some/client/route");
    expect(page.status).toBe(200);
    expect(page.text).toContain("spa-shell");
    expect((await request(app).get("/api/health")).body).toEqual({ status: "ok" });
  });

  it("returns 404 for unknown routes when there is no built client", async () => {
    layout(false);
    const res = await request(createApp()).get("/anything");
    expect(res.status).toBe(404);
  });
});
