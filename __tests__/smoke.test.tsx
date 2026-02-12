import { describe, it, expect } from "vitest";

describe("Smoke test", () => {
  it("should pass a basic sanity check", () => {
    expect(true).toBe(true);
  });

  it("should have vitest globals available", () => {
    expect(describe).toBeDefined();
    expect(it).toBeDefined();
    expect(expect).toBeDefined();
  });
});
