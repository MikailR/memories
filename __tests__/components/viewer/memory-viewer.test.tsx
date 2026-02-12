import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryViewer } from "@/components/viewer/memory-viewer";
import { mockMemories } from "@/__tests__/helpers/supabase-mock";

// Mock Audio
const mockAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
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
    // Should have the first memory's image
    const images = screen.getAllByAltText("Memory");
    expect(images.length).toBeGreaterThan(0);
  });

  it("shows instruction text when memory has voice note", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(
      screen.getByText("turn clockwise to hear the memory")
    ).toBeTruthy();
  });

  it("does not show instruction when no voice note", () => {
    render(
      <MemoryViewer {...defaultProps} initialIndex={1} />
    ); // mem-2 has no voice note
    expect(
      screen.queryByText("turn clockwise to hear the memory")
    ).toBeNull();
  });

  it("shows turntable as disabled when no voice note", () => {
    render(
      <MemoryViewer {...defaultProps} initialIndex={1} />
    );
    const turntable = screen.getByLabelText("Turntable");
    expect(turntable.className).toContain("opacity-40");
  });

  it("toggles auto-play on vinyl tap", async () => {
    const user = userEvent.setup();
    render(<MemoryViewer {...defaultProps} />);

    // Tap vinyl to start auto-play
    await user.click(screen.getByLabelText("Vinyl record"));
    expect(mockAudio.play).toHaveBeenCalledTimes(1);

    // Instruction should disappear
    expect(
      screen.queryByText("turn clockwise to hear the memory")
    ).toBeNull();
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
    render(
      <MemoryViewer {...defaultProps} onDelete={onDelete} />
    );

    await user.click(screen.getByLabelText("Delete memory"));
    await user.click(screen.getByText("Delete"));

    expect(onDelete).toHaveBeenCalledWith("mem-1");
  });

  it("shows time indicator for memory with voice note", () => {
    render(<MemoryViewer {...defaultProps} />);
    // With currentTime=0 and duration=0 (state before loadedmetadata)
    expect(screen.getByLabelText("Playback time")).toBeTruthy();
  });

  it("displays carousel with correct item count", () => {
    render(<MemoryViewer {...defaultProps} />);
    expect(screen.getByLabelText("Memory carousel")).toBeTruthy();
    expect(screen.getByLabelText("Memory 1 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Memory 3 of 3")).toBeTruthy();
  });
});
