// @ts-expect-error Bun exposes this built-in module at test runtime; it is not part of the app type environment.
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  authConfigured,
  createSessionToken,
  matchesAdminPassword,
  sessionSecret,
  verifySessionToken,
} from "../src/lib/auth";

const saved = { p: process.env.ADMIN_PASSWORD, s: process.env.AUTH_SECRET };
const GOOD_SECRET = "test-secret-" + "x".repeat(24);
const GOOD_PASSWORD = "test-password-" + "y".repeat(10);

beforeEach(() => {
  delete process.env.ADMIN_PASSWORD;
  delete process.env.AUTH_SECRET;
});
afterEach(() => {
  if (saved.p === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = saved.p;
  if (saved.s === undefined) delete process.env.AUTH_SECRET;
  else process.env.AUTH_SECRET = saved.s;
});

describe("auth fails closed", () => {
  test("not configured when env is empty", () => {
    expect(authConfigured()).toBe(false);
    expect(sessionSecret()).toBe("");
  });

  test("not configured when only one var is set or values are too short", () => {
    process.env.AUTH_SECRET = GOOD_SECRET;
    expect(authConfigured()).toBe(false);
    process.env.ADMIN_PASSWORD = "short";
    expect(authConfigured()).toBe(false);
    delete process.env.AUTH_SECRET;
    process.env.ADMIN_PASSWORD = GOOD_PASSWORD;
    expect(authConfigured()).toBe(false);
  });

  test("configured only when both are properly set", () => {
    process.env.AUTH_SECRET = GOOD_SECRET;
    process.env.ADMIN_PASSWORD = GOOD_PASSWORD;
    expect(authConfigured()).toBe(true);
    expect(sessionSecret()).toBe(GOOD_SECRET);
  });

  test("no password matches when env is unset", async () => {
    expect(await matchesAdminPassword("")).toBe(false);
    expect(await matchesAdminPassword("anything-at-all-123")).toBe(false);
    expect(await matchesAdminPassword(GOOD_PASSWORD)).toBe(false);
  });

  test("a nonmatching ADMIN_PASSWORD never falls through to a baked-in hash", async () => {
    process.env.AUTH_SECRET = GOOD_SECRET;
    process.env.ADMIN_PASSWORD = GOOD_PASSWORD;
    expect(await matchesAdminPassword(GOOD_PASSWORD)).toBe(true);
    expect(await matchesAdminPassword("wrong-password-123")).toBe(false);
    expect(await matchesAdminPassword("")).toBe(false);
  });

  test("a too-short ADMIN_PASSWORD is not accepted, even typed exactly", async () => {
    process.env.AUTH_SECRET = GOOD_SECRET;
    process.env.ADMIN_PASSWORD = "short";
    expect(await matchesAdminPassword("short")).toBe(false);
  });

  test("sessions cannot be created or verified without a real secret", async () => {
    await expect(createSessionToken("")).rejects.toThrow();
    const token = await createSessionToken(GOOD_SECRET);
    expect(await verifySessionToken(token, GOOD_SECRET)).toBe(true);
    expect(await verifySessionToken(token, "")).toBe(false);
    expect(await verifySessionToken(token, "wrong-secret-" + "z".repeat(16))).toBe(false);
  });
});
