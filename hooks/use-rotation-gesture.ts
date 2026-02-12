"use client";

import { useEffect, useRef, useCallback, type RefObject } from "react";
import { angleFromCenter, angularDelta } from "@/lib/gestures/rotation";

interface UseRotationGestureOptions {
  onRotate: (deltaRadians: number) => void;
  onGestureStart: () => void;
  onGestureEnd: (angularVelocity: number) => void;
  enabled?: boolean;
}

export function useRotationGesture(
  elementRef: RefObject<HTMLElement | null>,
  {
    onRotate,
    onGestureStart,
    onGestureEnd,
    enabled = true,
  }: UseRotationGestureOptions
) {
  const previousAngleRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastDeltaRef = useRef(0);
  const trackingRef = useRef(false);

  // Store callbacks in refs to avoid re-attaching listeners
  const onRotateRef = useRef(onRotate);
  const onGestureStartRef = useRef(onGestureStart);
  const onGestureEndRef = useRef(onGestureEnd);
  onRotateRef.current = onRotate;
  onGestureStartRef.current = onGestureStart;
  onGestureEndRef.current = onGestureEnd;

  const getCenter = useCallback((el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || !enabled) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const center = getCenter(el);
      previousAngleRef.current = angleFromCenter(
        center.x,
        center.y,
        touch.clientX,
        touch.clientY
      );
      lastTimeRef.current = performance.now();
      lastDeltaRef.current = 0;
      trackingRef.current = true;
      onGestureStartRef.current();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!trackingRef.current) return;
      e.preventDefault();

      const touch = e.touches[0];
      const center = getCenter(el);
      const currentAngle = angleFromCenter(
        center.x,
        center.y,
        touch.clientX,
        touch.clientY
      );

      const delta = angularDelta(previousAngleRef.current, currentAngle);
      previousAngleRef.current = currentAngle;

      const now = performance.now();
      const elapsed = now - lastTimeRef.current;
      lastTimeRef.current = now;
      lastDeltaRef.current = elapsed > 0 ? delta / elapsed : 0;

      onRotateRef.current(delta);
    };

    const handleTouchEnd = () => {
      if (!trackingRef.current) return;
      trackingRef.current = false;
      onGestureEndRef.current(lastDeltaRef.current);
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);
    el.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
      el.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [elementRef, enabled, getCenter]);
}
