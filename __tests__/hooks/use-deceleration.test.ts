import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDeceleration } from "@/hooks/use-deceleration";

describe("useDeceleration", () => {
  let rafCallbacks: ((time: number) => void)[] = [];
  let rafId = 0;

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;

    vi.stubGlobal("requestAnimationFrame", (cb: (time: number) => void) => {
      rafCallbacks.push(cb);
      return ++rafId;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("performance", { now: vi.fn().mockReturnValue(0) });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function flushFrames(count: number, timeStep = 16) {
    for (let i = 0; i < count; i++) {
      const time = (i + 1) * timeStep;
      (performance.now as ReturnType<typeof vi.fn>).mockReturnValue(time);
      const cbs = [...rafCallbacks];
      rafCallbacks = [];
      cbs.forEach((cb) => cb(time));
    }
  }

  it("calls onTick each frame with delta and velocity", () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() =>
      useDeceleration({ onTick, onComplete, friction: 0.95 })
    );

    act(() => {
      result.current.start(0.01);
    });

    flushFrames(1);

    expect(onTick).toHaveBeenCalledTimes(1);
    // First tick: velocity = 0.01 * 0.95 = 0.0095, delta = 0.0095 * 16
    expect(onTick.mock.calls[0][1]).toBeCloseTo(0.0095);
  });

  it("reduces velocity each frame by friction factor", () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() =>
      useDeceleration({ onTick, onComplete, friction: 0.5 })
    );

    act(() => {
      result.current.start(0.1);
    });

    // Frame 1: velocity = 0.1 * 0.5 = 0.05
    flushFrames(1);
    expect(onTick.mock.calls[0][1]).toBeCloseTo(0.05);

    // Frame 2: velocity = 0.05 * 0.5 = 0.025
    flushFrames(1, 32);
    expect(onTick.mock.calls[1][1]).toBeCloseTo(0.025);
  });

  it("calls onComplete when velocity drops below threshold", () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() =>
      useDeceleration({
        onTick,
        onComplete,
        friction: 0.01, // Aggressive friction — drops fast
        stopThreshold: 0.001,
      })
    );

    act(() => {
      result.current.start(0.005); // Start just above threshold
    });

    // After 1 frame with 0.01 friction: 0.005 * 0.01 = 0.00005 (below 0.001)
    flushFrames(1);

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("stop cancels the loop immediately", () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() =>
      useDeceleration({ onTick, onComplete })
    );

    act(() => {
      result.current.start(0.01);
    });

    act(() => {
      result.current.stop();
    });

    flushFrames(5);

    // onTick should not have been called after stop
    expect(onTick).not.toHaveBeenCalled();
  });

  it("isActive returns correct state", () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() =>
      useDeceleration({ onTick, onComplete })
    );

    expect(result.current.isActive()).toBe(false);

    act(() => {
      result.current.start(0.01);
    });

    expect(result.current.isActive()).toBe(true);

    act(() => {
      result.current.stop();
    });

    expect(result.current.isActive()).toBe(false);
  });
});
