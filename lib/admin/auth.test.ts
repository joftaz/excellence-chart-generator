import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkLogin, newSessionToken, validToken } from "./auth";

beforeEach(() => {
  process.env.ADMIN_USER = "team";
  process.env.ADMIN_PASSWORD = "secret-pass";
  process.env.ADMIN_SESSION_SECRET = "x".repeat(32);
});
afterEach(() => {
  delete process.env.ADMIN_USER;
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_SESSION_SECRET;
});

describe("admin auth", () => {
  it("accepts only the right user and password", () => {
    expect(checkLogin("team", "secret-pass")).toBe(true);
    expect(checkLogin("team", "wrong")).toBe(false);
    expect(checkLogin("other", "secret-pass")).toBe(false);
    expect(checkLogin("", "")).toBe(false);
  });
  it("signs the session and rejects tampered or expired tokens", () => {
    const token = newSessionToken();
    expect(validToken(token)).toBe(true);
    expect(validToken(token.replace(/.$/, "0"))).toBe(false);
    expect(validToken(`1.${token.split(".")[1]}`)).toBe(false);
    expect(validToken(undefined)).toBe(false);
  });
  it("is closed when not configured", () => {
    delete process.env.ADMIN_PASSWORD;
    expect(checkLogin("team", "secret-pass")).toBe(false);
  });
});
