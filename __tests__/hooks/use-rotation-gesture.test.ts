import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useRotationGesture } from "@/hooks/use-rotation-gesture";

describe("useRotationGesture", () => {
  let element: HTMLDivElement;
  const listeners: Record<string, EventListener> = {};

  beforeEach(() => {
    element = document.createElement("div");
    // Mock getBoundingClientRect — center at (100, 100)
    element.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
    });

    // Capture listeners
    const origAdd = element.addEventListener.bind(element);
    vi.spyOn(element, "addEventListener").mockImplementation(
      (type: string, handler: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) => {
        listeners[type] = handler as EventListener;
        origAdd(type, handler, options);
      }
    );

    vi.stubGlobal("performance", { now: vi.fn().mockReturnValue(0) });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.keys(listeners).forEach((k) => delete listeners[k]);
  });

  function createTouchEvent(type: string, clientX: number, clientY: number) {
    return new TouchEvent(type, {
      touches: type === "touchend" ? [] : [{ clientX, clientY, identifier: 0 } as Touch],
      cancelable: true,
    });
  }

  it("attaches touch listeners to the element", () => {
    const ref = { current: element };
    renderHook(() =>
      useRotationGesture(ref, {
        onRotate: vi.fn(),
        onGestureStart: vi.fn(),
        onGestureEnd: vi.fn(),
      })
    );

    expect(listeners["touchstart"]).toBeDefined();
    expect(listeners["touchmove"]).toBeDefined();
    expect(listeners["touchend"]).toBeDefined();
  });

  it("fires onGestureStart on touchstart", () => {
    const ref = { current: element };
    const onGestureStart = vi.fn();
    renderHook(() =>
      useRotationGesture(ref, {
        onRotate: vi.fn(),
        onGestureStart,
        onGestureEnd: vi.fn(),
      })
    );

    element.dispatchEvent(createTouchEvent("touchstart", 200, 100));
    expect(onGestureStart).toHaveBeenCalledTimes(1);
  });

  it("fires onRotate on touchmove with angular delta", () => {
    const ref = { current: element };
    const onRotate = vi.fn();
    (performance.now as ReturnType<typeof vi.fn>).mockReturnValue(0);

    renderHook(() =>
      useRotationGesture(ref, {
        onRotate,
        onGestureStart: vi.fn(),
        onGestureEnd: vi.fn(),
      })
    );

    // Start at right (angle = 0)
    element.dispatchEvent(createTouchEvent("touchstart", 200, 100));

    // Move to below-right (angle ≈ π/4)
    (performance.now as ReturnType<typeof vi.fn>).mockReturnValue(16);
    element.dispatchEvent(createTouchEvent("touchmove", 200, 200));

    expect(onRotate).toHaveBeenCalled();
    // Delta should be positive (clockwise in screen coords)
    expect(onRotate.mock.calls[0][0]).toBeGreaterThan(0);
  });

  it("fires onGestureEnd with velocity on touchend", () => {
    const ref = { current: element };
    const onGestureEnd = vi.fn();
    (performance.now as ReturnType<typeof vi.fn>).mockReturnValue(0);

    renderHook(() =>
      useRotationGesture(ref, {
        onRotate: vi.fn(),
        onGestureStart: vi.fn(),
        onGestureEnd,
      })
    );

    element.dispatchEvent(createTouchEvent("touchstart", 200, 100));

    (performance.now as ReturnType<typeof vi.fn>).mockReturnValue(16);
    element.dispatchEvent(createTouchEvent("touchmove", 200, 200));

    element.dispatchEvent(createTouchEvent("touchend", 0, 0));

    expect(onGestureEnd).toHaveBeenCalledTimes(1);
    expect(typeof onGestureEnd.mock.calls[0][0]).toBe("number");
  });

  it("does not attach listeners when disabled", () => {
    const addSpy = vi.spyOn(element, "addEventListener");
    const ref = { current: element };
    renderHook(() =>
      useRotationGesture(ref, {
        onRotate: vi.fn(),
        onGestureStart: vi.fn(),
        onGestureEnd: vi.fn(),
        enabled: false,
      })
    );

    // No touch listeners should be added (addEventListener spy calls should be 0)
    const touchCalls = addSpy.mock.calls.filter(
      (call) =>
        call[0] === "touchstart" ||
        call[0] === "touchmove" ||
        call[0] === "touchend"
    );
    expect(touchCalls).toHaveLength(0);
  });
});
