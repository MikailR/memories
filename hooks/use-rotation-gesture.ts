"use client";

import { useEffect, useRef, useCallback, type RefObject } from "react";
import { angleFromCenter, angularDelta } from "@/lib/gestures/rotation";

interface UseRotationGestureOptions {
  onRotate: (deltaRadians: number) => void;
  onGestureStart: () => void;
  onGestureEnd: (angularVelocity: number) => void;
  onTap?: () => void;
  enabled?: boolean;
}

const TAP_THRESHOLD = 0.05; // ~3 degrees in radians

export function useRotationGesture(
  elementRef: RefObject<HTMLElement | null>,
  {
    onRotate,
    onGestureStart,
    onGestureEnd,
    onTap,
    enabled = true,
  }: UseRotationGestureOptions
) {
  const previousAngleRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastDeltaRef = useRef(0);
  const trackingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const cumulativeDeltaRef = useRef(0);

  // Store callbacks in refs to avoid re-attaching listeners
  const onRotateRef = useRef(onRotate);
  const onGestureStartRef = useRef(onGestureStart);
  const onGestureEndRef = useRef(onGestureEnd);
  const onTapRef = useRef(onTap);
  onRotateRef.current = onRotate;
  onGestureStartRef.current = onGestureStart;
  onGestureEndRef.current = onGestureEnd;
  onTapRef.current = onTap;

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

    // --- Shared gesture logic ---
    function startGesture(clientX: number, clientY: number) {
      const center = getCenter(el!);
      previousAngleRef.current = angleFromCenter(
        center.x,
        center.y,
        clientX,
        clientY
      );
      lastTimeRef.current = performance.now();
      lastDeltaRef.current = 0;
      trackingRef.current = true;
      hasMovedRef.current = false;
      cumulativeDeltaRef.current = 0;
    }

    function moveGesture(clientX: number, clientY: number) {
      if (!trackingRef.current) return;

      const center = getCenter(el!);
      const currentAngle = angleFromCenter(
        center.x,
        center.y,
        clientX,
        clientY
      );

      const delta = angularDelta(previousAngleRef.current, currentAngle);
      previousAngleRef.current = currentAngle;

      const now = performance.now();
      const elapsed = now - lastTimeRef.current;
      lastTimeRef.current = now;
      lastDeltaRef.current = elapsed > 0 ? delta / elapsed : 0;

      cumulativeDeltaRef.current += Math.abs(delta);

      if (!hasMovedRef.current && cumulativeDeltaRef.current >= TAP_THRESHOLD) {
        hasMovedRef.current = true;
        onGestureStartRef.current();
      }

      if (hasMovedRef.current) {
        onRotateRef.current(delta);
      }
    }

    function endGesture() {
      if (!trackingRef.current) return;
      trackingRef.current = false;

      if (!hasMovedRef.current) {
        // No significant movement — treat as a tap
        onTapRef.current?.();
      } else {
        onGestureEndRef.current(lastDeltaRef.current);
      }
    }

    // --- Touch handlers ---
    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      startGesture(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!trackingRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      moveGesture(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.stopPropagation();
      endGesture();
    };

    // --- Mouse handlers ---
    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      startGesture(e.clientX, e.clientY);
      // Attach move/up to window so dragging outside element still works
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!trackingRef.current) return;
      e.preventDefault();
      moveGesture(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      endGesture();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);
    el.addEventListener("touchcancel", handleTouchEnd);
    el.addEventListener("mousedown", handleMouseDown);

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
      el.removeEventListener("touchcancel", handleTouchEnd);
      el.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [elementRef, enabled, getCenter]);
}
