import { describe, it, expect } from "vitest";
import {
  angleFromCenter,
  angularDelta,
  angularVelocityToPlaybackRate,
  angularDeltaToTimeDelta,
} from "@/lib/gestures/rotation";

describe("angleFromCenter", () => {
  it("returns 0 for a point directly to the right", () => {
    expect(angleFromCenter(100, 100, 200, 100)).toBe(0);
  });

  it("returns π/2 for a point directly below", () => {
    expect(angleFromCenter(100, 100, 100, 200)).toBeCloseTo(Math.PI / 2);
  });

  it("returns -π/2 for a point directly above", () => {
    expect(angleFromCenter(100, 100, 100, 0)).toBeCloseTo(-Math.PI / 2);
  });
});

describe("angularDelta", () => {
  it("returns positive delta for clockwise rotation", () => {
    const delta = angularDelta(0, 0.5);
    expect(delta).toBeCloseTo(0.5);
  });

  it("returns negative delta for counter-clockwise rotation", () => {
    const delta = angularDelta(0.5, 0);
    expect(delta).toBeCloseTo(-0.5);
  });

  it("handles wraparound from π to -π correctly", () => {
    // Going from just below π to just above -π is a small clockwise step
    const delta = angularDelta(Math.PI - 0.1, -(Math.PI - 0.1));
    expect(delta).toBeCloseTo(0.2);
  });

  it("handles wraparound from -π to π correctly", () => {
    // Going from just above -π to just below π is a small counter-clockwise step
    const delta = angularDelta(-(Math.PI - 0.1), Math.PI - 0.1);
    expect(delta).toBeCloseTo(-0.2);
  });
});

describe("angularVelocityToPlaybackRate", () => {
  it("returns 0 for very small velocities", () => {
    expect(angularVelocityToPlaybackRate(0.00001)).toBe(0);
  });

  it("returns ~1x for 0.002 rad/ms", () => {
    expect(angularVelocityToPlaybackRate(0.002)).toBeCloseTo(1);
  });

  it("caps at 3x for high velocities", () => {
    expect(angularVelocityToPlaybackRate(0.1)).toBe(3);
  });

  it("returns negative rate for negative velocity", () => {
    const rate = angularVelocityToPlaybackRate(-0.002);
    expect(rate).toBeCloseTo(-1);
  });
});

describe("angularDeltaToTimeDelta", () => {
  it("maps one full rotation to total duration", () => {
    expect(angularDeltaToTimeDelta(2 * Math.PI, 60)).toBeCloseTo(60);
  });

  it("maps half rotation to half duration", () => {
    expect(angularDeltaToTimeDelta(Math.PI, 60)).toBeCloseTo(30);
  });

  it("returns 0 when duration is 0", () => {
    expect(angularDeltaToTimeDelta(Math.PI, 0)).toBe(0);
  });

  it("returns negative delta for negative rotation", () => {
    expect(angularDeltaToTimeDelta(-Math.PI, 60)).toBeCloseTo(-30);
  });
});
