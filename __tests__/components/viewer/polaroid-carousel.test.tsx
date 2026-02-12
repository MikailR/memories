import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { PolaroidCarousel } from "@/components/viewer/polaroid-carousel";

function simulateSwipe(element: HTMLElement, startX: number, endX: number) {
  act(() => {
    element.dispatchEvent(
      new TouchEvent("touchstart", {
        touches: [{ clientX: startX, clientY: 100, identifier: 0 } as Touch],
      })
    );
  });
  act(() => {
    element.dispatchEvent(
      new TouchEvent("touchmove", {
        touches: [{ clientX: endX, clientY: 100, identifier: 0 } as Touch],
      })
    );
  });
  act(() => {
    element.dispatchEvent(new TouchEvent("touchend"));
  });
}

describe("PolaroidCarousel", () => {
  it("renders all items", () => {
    render(
      <PolaroidCarousel currentIndex={0} onIndexChange={vi.fn()} itemCount={3}>
        {(i) => <div data-testid={`item-${i}`}>Item {i}</div>}
      </PolaroidCarousel>
    );
    expect(screen.getByTestId("item-0")).toBeTruthy();
    expect(screen.getByTestId("item-1")).toBeTruthy();
    expect(screen.getByTestId("item-2")).toBeTruthy();
  });

  it("has carousel role and label", () => {
    render(
      <PolaroidCarousel currentIndex={0} onIndexChange={vi.fn()} itemCount={2}>
        {(i) => <div>Item {i}</div>}
      </PolaroidCarousel>
    );
    expect(screen.getByLabelText("Memory carousel")).toBeTruthy();
  });

  it("labels each memory with its position", () => {
    render(
      <PolaroidCarousel currentIndex={0} onIndexChange={vi.fn()} itemCount={3}>
        {(i) => <div>Item {i}</div>}
      </PolaroidCarousel>
    );
    expect(screen.getByLabelText("Memory 1 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Memory 2 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Memory 3 of 3")).toBeTruthy();
  });

  it("calls onIndexChange on touch swipe left (next)", () => {
    const onIndexChange = vi.fn();
    const { container } = render(
      <PolaroidCarousel
        currentIndex={0}
        onIndexChange={onIndexChange}
        itemCount={3}
      >
        {(i) => <div>Item {i}</div>}
      </PolaroidCarousel>
    );

    const carousel = container.firstChild as HTMLElement;
    simulateSwipe(carousel, 200, 140); // swipe left, dx = -60

    expect(onIndexChange).toHaveBeenCalledWith(1);
  });

  it("does not go below 0 on swipe right at first item", () => {
    const onIndexChange = vi.fn();
    const { container } = render(
      <PolaroidCarousel
        currentIndex={0}
        onIndexChange={onIndexChange}
        itemCount={3}
      >
        {(i) => <div>Item {i}</div>}
      </PolaroidCarousel>
    );

    const carousel = container.firstChild as HTMLElement;
    simulateSwipe(carousel, 100, 200); // swipe right, dx = +100

    expect(onIndexChange).not.toHaveBeenCalled();
  });
});
