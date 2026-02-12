import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SharedView } from "@/app/share/[token]/shared-view";
import { mockMemories } from "@/__tests__/helpers/supabase-mock";

// Mock Audio
const audioListeners: Record<string, ((...args: unknown[]) => void)[]> = {};

const mockAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  addEventListener: vi.fn(
    (event: string, handler: (...args: unknown[]) => void) => {
      if (!audioListeners[event]) audioListeners[event] = [];
      audioListeners[event].push(handler);
    }
  ),
  removeEventListener: vi.fn(
    (event: string, handler: (...args: unknown[]) => void) => {
      if (audioListeners[event]) {
        audioListeners[event] = audioListeners[event].filter(
          (h) => h !== handler
        );
      }
    }
  ),
  currentTime: 0,
  duration: 12.5,
  paused: true,
  playbackRate: 1,
};

vi.stubGlobal(
  "Audio",
  vi.fn(function () {
    return mockAudio;
  })
);

// Mock rAF
let rafId = 0;

describe("SharedView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rafId = 0;
    mockAudio.currentTime = 0;
    mockAudio.duration = 12.5;
    mockAudio.paused = true;
    mockAudio.play.mockResolvedValue(undefined);
    Object.keys(audioListeners).forEach((k) => delete audioListeners[k]);

    vi.stubGlobal("requestAnimationFrame", () => ++rafId);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders collection title", () => {
    render(<SharedView title="Summer 2024" memories={mockMemories} />);
    expect(screen.getByText("Summer 2024")).toBeTruthy();
  });

  it("renders memory grid images", () => {
    render(<SharedView title="Summer 2024" memories={mockMemories} />);
    const images = screen.getAllByAltText("Memory");
    expect(images).toHaveLength(3);
  });

  it("opens viewer on memory click", async () => {
    const user = userEvent.setup();
    render(<SharedView title="Summer 2024" memories={mockMemories} />);

    // Click the first polaroid card
    const images = screen.getAllByAltText("Memory");
    await user.click(images[0]);

    // Viewer should open
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();
    expect(screen.getByLabelText("Turntable")).toBeTruthy();
  });

  it("does not show delete button in viewer", async () => {
    const user = userEvent.setup();
    render(<SharedView title="Summer 2024" memories={mockMemories} />);

    const images = screen.getAllByAltText("Memory");
    await user.click(images[0]);

    // Viewer should be open but no delete button
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();
    expect(screen.queryByLabelText("Delete memory")).toBeNull();
  });

  it("closes viewer on back", async () => {
    const user = userEvent.setup();
    render(<SharedView title="Summer 2024" memories={mockMemories} />);

    // Open viewer
    const images = screen.getAllByAltText("Memory");
    await user.click(images[0]);
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();

    // Click back
    await user.click(screen.getByLabelText("Back to collection"));
    expect(screen.queryByLabelText("Memory viewer")).toBeNull();
  });

  it("shows empty state for no memories", () => {
    render(<SharedView title="Empty Collection" memories={[]} />);
    expect(screen.getByText("Empty Collection")).toBeTruthy();
    expect(screen.getByText("No memories yet")).toBeTruthy();
  });
});
