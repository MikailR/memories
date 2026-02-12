"use client";

import { useRef, useState, useEffect, useCallback, type ReactNode } from "react";

interface PolaroidCarouselProps {
  currentIndex: number;
  onIndexChange: (index: number) => void;
  itemCount: number;
  children: (index: number) => ReactNode;
}

const SWIPE_THRESHOLD = 50; // px
const PEEK_WIDTH = 40; // px visible of adjacent items

export function PolaroidCarousel({
  currentIndex,
  onIndexChange,
  itemCount,
  children,
}: PolaroidCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartRef = useRef(0);
  const dragOffsetRef = useRef(0); // ref mirror for touchend closure
  const trackingRef = useRef(false);

  // Store latest props in refs for stable touchend handler
  const currentIndexRef = useRef(currentIndex);
  const itemCountRef = useRef(itemCount);
  const onIndexChangeRef = useRef(onIndexChange);
  currentIndexRef.current = currentIndex;
  itemCountRef.current = itemCount;
  onIndexChangeRef.current = onIndexChange;

  const handleTouchStart = useCallback((e: TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
    trackingRef.current = true;
    dragOffsetRef.current = 0;
    setDragOffset(0);
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!trackingRef.current) return;
    const dx = e.touches[0].clientX - touchStartRef.current;
    dragOffsetRef.current = dx;
    setDragOffset(dx);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!trackingRef.current) return;
    trackingRef.current = false;

    const offset = dragOffsetRef.current;
    const idx = currentIndexRef.current;
    const count = itemCountRef.current;

    if (offset < -SWIPE_THRESHOLD && idx < count - 1) {
      onIndexChangeRef.current(idx + 1);
    } else if (offset > SWIPE_THRESHOLD && idx > 0) {
      onIndexChangeRef.current(idx - 1);
    }

    dragOffsetRef.current = 0;
    setDragOffset(0);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener("touchstart", handleTouchStart, { passive: true });
    el.addEventListener("touchmove", handleTouchMove, { passive: true });
    el.addEventListener("touchend", handleTouchEnd);

    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden"
      style={{ padding: `0 ${PEEK_WIDTH}px` }}
      aria-label="Memory carousel"
      role="region"
    >
      <div
        className="flex transition-transform duration-300 ease-out"
        style={{
          transform: `translateX(calc(-${currentIndex * 100}% + ${dragOffset}px))`,
        }}
      >
        {Array.from({ length: itemCount }, (_, i) => (
          <div
            key={i}
            className="w-full min-w-0 shrink-0 px-2"
            aria-label={`Memory ${i + 1} of ${itemCount}`}
          >
            {children(i)}
          </div>
        ))}
      </div>
    </div>
  );
}
