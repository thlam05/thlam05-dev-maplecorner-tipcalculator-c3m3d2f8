import type { Server } from "node:http";
import express from "express";
import { afterEach, describe, expect, it, vi } from "vitest";

function stubListen() {
  const ports: number[] = [];
  vi.spyOn(express.application, "listen").mockImplementation(((port: number, cb: () => void) => {
    ports.push(port);
    cb();
    return {} as Server;
  }) as never);
  return ports;
}

describe("server entry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("listens on PORT and announces it", async () => {
    const ports = stubListen();
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.stubEnv("PORT", "5123");

    await import("./index");

    expect(ports).toEqual([5123]);
    expect(log).toHaveBeenCalledWith("API listening on http://localhost:5123");
  });

  it("defaults to port 5000", async () => {
    const ports = stubListen();
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    delete process.env.PORT;

    await import("./index");

    expect(ports).toEqual([5000]);
  });
});
