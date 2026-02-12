import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserView } from "@/app/(main)/collections/[id]/browser-view";
import {
  mockCollection,
  mockMemories,
} from "@/__tests__/helpers/supabase-mock";

// Hoist mock variables so they can be referenced in vi.mock factories
const mockToast = vi.hoisted(() => vi.fn());
const mockShareCollection = vi.hoisted(() =>
  vi.fn().mockResolvedValue({ error: null, shareUrl: "/share/abc" })
);

// Mock server actions
vi.mock("@/app/(main)/collections/[id]/actions", () => ({
  shareCollection: mockShareCollection,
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
  useToast: () => ({ toast: mockToast }),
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

afterEach(() => {
  cleanup();
});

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

describe("BrowserView share flow", () => {
  beforeEach(() => {
    mockToast.mockClear();
    mockShareCollection.mockClear();
    mockShareCollection.mockResolvedValue({ error: null, shareUrl: "/share/abc" });
  });

  it("copies share link to clipboard when clipboard API succeeds", async () => {
    const writeTextSpy = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);

    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    const shareButton = screen.getByLabelText("Share collection");
    await user.click(shareButton);

    expect(mockShareCollection).toHaveBeenCalledWith(mockCollection.id);
    expect(writeTextSpy).toHaveBeenCalledWith(
      `${window.location.origin}/share/abc`
    );
    expect(mockToast).toHaveBeenCalledWith(
      "Share link copied to clipboard!",
      "success"
    );

    writeTextSpy.mockRestore();
  });

  it("falls back to Web Share API when clipboard fails", async () => {
    const writeTextSpy = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockRejectedValue(new DOMException("Not allowed", "NotAllowedError"));

    // Web Share API available
    const mockShare = vi.fn().mockResolvedValue(undefined);
    navigator.share = mockShare;

    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    const shareButton = screen.getByLabelText("Share collection");
    await user.click(shareButton);

    expect(mockShare).toHaveBeenCalledWith({
      title: mockCollection.title,
      url: `${window.location.origin}/share/abc`,
    });
    // No toast on Web Share success — share sheet is the confirmation
    expect(mockToast).not.toHaveBeenCalled();

    writeTextSpy.mockRestore();
    // @ts-expect-error — cleaning up mock
    delete navigator.share;
  });

  it("shows URL in toast when both clipboard and Web Share fail", async () => {
    const writeTextSpy = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockRejectedValue(new DOMException("Not allowed", "NotAllowedError"));

    // Web Share not available
    const originalShare = navigator.share;
    // @ts-expect-error — removing navigator.share for test
    navigator.share = undefined;

    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    const shareButton = screen.getByLabelText("Share collection");
    await user.click(shareButton);

    // Fallback: URL shown in toast for manual copy
    expect(mockToast).toHaveBeenCalledWith(
      `${window.location.origin}/share/abc`,
      "info"
    );

    writeTextSpy.mockRestore();
    navigator.share = originalShare;
  });

  it("shows error toast when shareCollection returns an error", async () => {
    mockShareCollection.mockResolvedValueOnce({ error: "Something went wrong" });

    const user = userEvent.setup();
    render(
      <BrowserView collection={mockCollection} memories={mockMemories} />
    );

    const shareButton = screen.getByLabelText("Share collection");
    await user.click(shareButton);

    expect(mockToast).toHaveBeenCalledWith("Something went wrong", "error");
  });
});
