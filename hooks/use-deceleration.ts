"use client";

import { useCallback, useRef } from "react";

interface UseDecelerationOptions {
  friction?: number;
  stopThreshold?: number;
  onTick: (deltaRadians: number, velocity: number) => void;
  onComplete: () => void;
}

const DEFAULT_FRICTION = 0.95;
const DEFAULT_STOP_THRESHOLD = 0.0001; // rad/ms

export function useDeceleration({
  friction = DEFAULT_FRICTION,
  stopThreshold = DEFAULT_STOP_THRESHOLD,
  onTick,
  onComplete,
}: UseDecelerationOptions) {
  const rafRef = useRef<number>(0);
  const velocityRef = useRef(0);
  const lastTimeRef = useRef(0);
  const activeRef = useRef(false);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    activeRef.current = false;
    velocityRef.current = 0;
  }, []);

  const start = useCallback(
    (initialVelocity: number) => {
      // Cancel any existing loop
      cancelAnimationFrame(rafRef.current);

      velocityRef.current = initialVelocity;
      lastTimeRef.current = performance.now();
      activeRef.current = true;

      const tick = (now: number) => {
        if (!activeRef.current) return;

        const elapsed = now - lastTimeRef.current;
        lastTimeRef.current = now;

        // Apply friction
        velocityRef.current *= friction;

        // Check if below threshold
        if (Math.abs(velocityRef.current) < stopThreshold) {
          activeRef.current = false;
          velocityRef.current = 0;
          onComplete();
          return;
        }

        // Calculate delta for this frame
        const delta = velocityRef.current * elapsed;
        onTick(delta, velocityRef.current);

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [friction, stopThreshold, onTick, onComplete]
  );

  return { start, stop, isActive: () => activeRef.current };
}
