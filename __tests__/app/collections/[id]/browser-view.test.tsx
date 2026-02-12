import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserView } from "@/app/(main)/collections/[id]/browser-view";
import {
  mockCollection,
  mockMemories,
} from "@/__tests__/helpers/supabase-mock";

// Mock server actions
vi.mock("@/app/(main)/collections/[id]/actions", () => ({
  shareCollection: vi.fn().mockResolvedValue({ error: null, shareUrl: "/share/abc" }),
  deleteMemory: vi.fn().mockResolvedValue({ error: null }),
}));

// Mock next/link
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));

// Mock toast
vi.mock("@/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

// Mock Audio
vi.stubGlobal(
  "Audio",
  vi.fn(function () {
    return {
      play: vi.fn().mockResolvedValue(undefined),
      pause: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      currentTime: 0,
      duration: 12.5,
      paused: true,
      playbackRate: 1,
    };
  })
);

// Mock rAF
vi.stubGlobal("requestAnimationFrame", (cb: () => void) => setTimeout(cb, 0));
vi.stubGlobal("cancelAnimationFrame", vi.fn());

describe("BrowserView with Viewer", () => {
  it("renders the memory grid with clickable memories", () => {
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    // All memory images should render
    const images = screen.getAllByAltText("Memory");
    expect(images).toHaveLength(3);

    // Grid buttons should be clickable
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
  });

  it("opens viewer when a memory is clicked", async () => {
    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    // Click first memory in the grid (the polaroid cards are buttons)
    const memoryButtons = screen
      .getAllByRole("button")
      .filter((btn) =>
        btn.querySelector("img")
      );
    await user.click(memoryButtons[0]);

    // Viewer should be open
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();
    expect(screen.getByLabelText("Turntable")).toBeTruthy();
    expect(screen.getByLabelText("Back to collection")).toBeTruthy();
  });

  it("closes viewer when back button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    // Open viewer
    const memoryButtons = screen
      .getAllByRole("button")
      .filter((btn) =>
        btn.querySelector("img")
      );
    await user.click(memoryButtons[0]);
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();

    // Close viewer
    await user.click(screen.getByLabelText("Back to collection"));
    expect(screen.queryByLabelText("Memory viewer")).toBeNull();
  });
});
