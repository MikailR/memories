import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryViewer } from "@/components/viewer/memory-viewer";
import { mockMemories } from "@/__tests__/helpers/supabase-mock";

// Mock Audio — track event listeners so we can fire 'ended'
const audioListeners: Record<string, ((...args: unknown[]) => void)[]> = {};

const mockAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  addEventListener: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (!audioListeners[event]) audioListeners[event] = [];
    audioListeners[event].push(handler);
  }),
  removeEventListener: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (audioListeners[event]) {
      audioListeners[event] = audioListeners[event].filter((h) => h !== handler);
    }
  }),
  currentTime: 0,
  duration: 12.5,
  paused: true,
  playbackRate: 1,
};

function fireAudioEvent(event: string) {
  (audioListeners[event] || []).forEach((h) => h());
}

vi.stubGlobal(
  "Audio",
  vi.fn(function () {
    return mockAudio;
  })
);

// Mock rAF
let rafCallbacks: ((time: number) => void)[] = [];
let rafId = 0;

describe("MemoryViewer", () => {
  const defaultProps = {
    memories: mockMemories,
    initialIndex: 0,
    onClose: vi.fn(),
    onDelete: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    rafCallbacks = [];
    rafId = 0;
    mockAudio.currentTime = 0;
    mockAudio.duration = 12.5;
    mockAudio.paused = true;
    mockAudio.play.mockResolvedValue(undefined);
    // Clear tracked audio listeners
    Object.keys(audioListeners).forEach((k) => delete audioListeners[k]);

    vi.stubGlobal("requestAnimationFrame", (cb: (time: number) => void) => {
      rafCallbacks.push(cb);
      return ++rafId;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders with the correct initial memory", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(screen.getByLabelText("Memory viewer")).toBeTruthy();
    expect(screen.getByLabelText("Turntable")).toBeTruthy();
    const images = screen.getAllByAltText("Memory");
    expect(images.length).toBeGreaterThan(0);
  });

  it("shows instruction text when memory has voice note", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(screen.getByText("tap to play / pause")).toBeTruthy();
    expect(screen.getByText("rotate to scrub through")).toBeTruthy();
  });

  it("does not show instruction when no voice note", () => {
    render(<MemoryViewer {...defaultProps} initialIndex={1} />);
    expect(screen.queryByText("tap to play / pause")).toBeNull();
    expect(screen.queryByText("rotate to scrub through")).toBeNull();
  });

  it("shows turntable as disabled when no voice note", () => {
    render(<MemoryViewer {...defaultProps} initialIndex={1} />);
    const turntable = screen.getByLabelText("Turntable");
    expect(turntable.className).toContain("opacity-40");
  });

  it("toggles auto-play on vinyl tap", async () => {
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    await user.click(screen.getByLabelText("Vinyl record"));

    await waitFor(() => {
      expect(mockAudio.play).toHaveBeenCalledTimes(1);
    });

    // Instruction overlay should fade out (opacity-0 class, not removed from DOM)
    // The overlay div is the parent of the text elements
    const overlayDiv = screen.getByText("tap to play / pause").parentElement!;
    expect(overlayDiv.className).toContain("opacity-0");
  });

  it("does not start spinning when play is rejected", async () => {
    mockAudio.play.mockRejectedValue(new Error("NotAllowedError"));
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    await user.click(screen.getByLabelText("Vinyl record"));

    await waitFor(() => {
      expect(mockAudio.play).toHaveBeenCalledTimes(1);
    });

    // Tonearm should remain at rest
    expect(screen.getByLabelText("Tonearm resting")).toBeTruthy();
  });

  it("calls onClose when back button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MemoryViewer {...defaultProps} onClose={onClose} />);

    await user.click(screen.getByLabelText("Back to collection"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows delete confirmation modal", async () => {
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    await user.click(screen.getByLabelText("Delete memory"));
    expect(
      screen.getByText("Are you sure you want to delete this memory? This cannot be undone.")
    ).toBeTruthy();
  });

  it("deletes memory on confirm", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(<MemoryViewer {...defaultProps} onDelete={onDelete} />);

    await user.click(screen.getByLabelText("Delete memory"));
    await user.click(screen.getByText("Delete"));

    expect(onDelete).toHaveBeenCalledWith("mem-1");
  });

  it("shows time indicator for memory with voice note", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(screen.getByLabelText("Playback time")).toBeTruthy();
    // Should use knownDuration (12.5s from mock) not browser duration
    const timeEl = screen.getByLabelText("Playback time");
    expect(timeEl.textContent).toBe("0:00 / 0:12");
  });

  it("displays carousel with correct item count", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(screen.getByLabelText("Memory carousel")).toBeTruthy();
    expect(screen.getByLabelText("Memory 1 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Memory 3 of 3")).toBeTruthy();
  });

  it("shows instruction overlay on turntable with blur effect", () => {
    render(<MemoryViewer {...defaultProps} />);

    // Instruction text should be present inside the turntable area
    const overlayDiv = screen.getByText("tap to play / pause").parentElement!;
    expect(overlayDiv.className).toContain("absolute");
    expect(overlayDiv.className).toContain("opacity-100");

    // The turntable wrapper should be blurred when instruction shows
    const turntableWrapper = screen.getByLabelText("Turntable").parentElement!;
    expect(turntableWrapper.style.filter).toBe("blur(3px)");
    expect(turntableWrapper.style.opacity).toBe("0.4");
  });

  it("stops auto-play when audio finishes naturally", async () => {
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    // Start auto-play
    await user.click(screen.getByLabelText("Vinyl record"));
    await waitFor(() => {
      expect(mockAudio.play).toHaveBeenCalledTimes(1);
    });

    // Verify tonearm is in play position
    expect(screen.getByLabelText("Tonearm playing")).toBeTruthy();

    // Simulate audio ending naturally
    mockAudio.paused = true;
    fireAudioEvent("ended");

    // Turntable should stop — tonearm returns to rest
    await waitFor(() => {
      expect(screen.getByLabelText("Tonearm resting")).toBeTruthy();
    });

    // cancelAnimationFrame should have been called to stop the spin loop
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it("does not show delete button when onDelete is omitted", () => {
    render(
      <MemoryViewer
        memories={mockMemories}
        initialIndex={0}
        onClose={vi.fn()}
      />
    );
    expect(screen.queryByLabelText("Delete memory")).toBeNull();
  });

  // --- Scrub gesture helper ---
  function simulateScrub(vinyl: HTMLElement) {
    // Mock getBoundingClientRect for rotation math — center at (100, 100)
    vinyl.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
    });

    const perfNow = vi.fn().mockReturnValue(0);
    vi.stubGlobal("performance", { now: perfNow });

    // mousedown at right edge of vinyl (200, 100)
    vinyl.dispatchEvent(
      new MouseEvent("mousedown", { clientX: 200, clientY: 100, bubbles: true })
    );

    // mousemove with large displacement to exceed TAP_THRESHOLD → fires onGestureStart
    perfNow.mockReturnValue(16);
    window.dispatchEvent(
      new MouseEvent("mousemove", { clientX: 200, clientY: 200, bubbles: true })
    );

    // mouseup → fires onGestureEnd
    window.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  }

  it("resumes auto-play after scrub during playback", async () => {
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    // Start auto-play via tap
    await user.click(screen.getByLabelText("Vinyl record"));
    await waitFor(() => {
      expect(mockAudio.play).toHaveBeenCalledTimes(1);
    });

    // Verify tonearm is playing
    expect(screen.getByLabelText("Tonearm playing")).toBeTruthy();

    // Reset play mock to track the resume call
    mockAudio.play.mockClear();

    // Simulate a scrub gesture (mousedown → significant mousemove → mouseup)
    const vinyl = screen.getByLabelText("Vinyl record");
    simulateScrub(vinyl);

    // After scrub ends, auto-play should resume — play() called again
    await waitFor(() => {
      expect(mockAudio.play).toHaveBeenCalledTimes(1);
    });
  });

  it("stays paused after scrub when not playing", () => {
    render(<MemoryViewer {...defaultProps} />);

    // Do NOT start auto-play — viewer is in idle/paused state
    expect(mockAudio.play).not.toHaveBeenCalled();

    // Simulate a scrub gesture
    const vinyl = screen.getByLabelText("Vinyl record");
    simulateScrub(vinyl);

    // play() should NOT have been called — stays paused
    expect(mockAudio.play).not.toHaveBeenCalled();

    // Tonearm should remain at rest
    expect(screen.getByLabelText("Tonearm resting")).toBeTruthy();
  });

  it("instruction reappears after 20s of inactivity", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<MemoryViewer {...defaultProps} />);

    // Initially visible
    const overlayDiv = screen.getByText("tap to play / pause").parentElement!;
    expect(overlayDiv.className).toContain("opacity-100");

    // Start playback (hides instruction)
    await user.click(screen.getByLabelText("Vinyl record"));
    await waitFor(() => {
      expect(overlayDiv.className).toContain("opacity-0");
    });

    // Stop playback (starts inactivity timer)
    await user.click(screen.getByLabelText("Vinyl record"));
    await waitFor(() => {
      expect(mockAudio.pause).toHaveBeenCalled();
    });

    // After 19s, still hidden
    vi.advanceTimersByTime(19_000);
    expect(overlayDiv.className).toContain("opacity-0");

    // After 20s total, instruction reappears
    vi.advanceTimersByTime(1_000);
    await waitFor(() => {
      expect(overlayDiv.className).toContain("opacity-100");
    });

    vi.useRealTimers();
  });
});
