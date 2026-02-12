import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAudioPlayback } from "@/hooks/use-audio-playback";

// Mock HTMLAudioElement
const mockAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  currentTime: 0,
  duration: 30,
  paused: true,
  playbackRate: 1,
};

vi.stubGlobal(
  "Audio",
  vi.fn(function () {
    return mockAudio;
  })
);

describe("useAudioPlayback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAudio.currentTime = 0;
    mockAudio.duration = 30;
    mockAudio.paused = true;
    mockAudio.playbackRate = 1;
    mockAudio.play.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns no-op state when voiceNoteUrl is null", () => {
    const { result } = renderHook(() => useAudioPlayback(null));
    const [state] = result.current;

    expect(state.currentTime).toBe(0);
    expect(state.duration).toBe(0);
    expect(state.isPlaying).toBe(false);
  });

  it("creates Audio element with the provided URL", () => {
    renderHook(() => useAudioPlayback("https://test.com/audio.mp3"));
    expect(Audio).toHaveBeenCalledWith("https://test.com/audio.mp3");
  });

  it("uses knownDuration as initial duration", () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3", 45)
    );
    expect(result.current[0].duration).toBe(45);
  });

  it("updates duration on loadedmetadata when finite", () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3", 45)
    );

    const loadedMetadataCall = mockAudio.addEventListener.mock.calls.find(
      (call: [string, () => void]) => call[0] === "loadedmetadata"
    );
    expect(loadedMetadataCall).toBeDefined();

    act(() => {
      loadedMetadataCall[1]();
    });

    // Browser reported 30, which is finite — should update
    expect(result.current[0].duration).toBe(30);
  });

  it("ignores Infinity duration from loadedmetadata", () => {
    mockAudio.duration = Infinity;

    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3", 45)
    );

    const loadedMetadataCall = mockAudio.addEventListener.mock.calls.find(
      (call: [string, () => void]) => call[0] === "loadedmetadata"
    );

    act(() => {
      loadedMetadataCall[1]();
    });

    // Should keep knownDuration since browser reported Infinity
    expect(result.current[0].duration).toBe(45);
  });

  it("play returns true on success and sets isPlaying", async () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3")
    );

    let playResult: boolean | undefined;
    await act(async () => {
      playResult = await result.current[1].play();
    });

    expect(playResult).toBe(true);
    expect(mockAudio.play).toHaveBeenCalled();
    expect(result.current[0].isPlaying).toBe(true);
  });

  it("play returns false on rejection and keeps isPlaying false", async () => {
    mockAudio.play.mockRejectedValue(new Error("NotAllowedError"));

    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3")
    );

    let playResult: boolean | undefined;
    await act(async () => {
      playResult = await result.current[1].play();
    });

    expect(playResult).toBe(false);
    expect(result.current[0].isPlaying).toBe(false);
  });

  it("pause sets isPlaying to false", async () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3")
    );

    await act(async () => {
      await result.current[1].play();
    });

    act(() => {
      result.current[1].pause();
    });

    expect(mockAudio.pause).toHaveBeenCalled();
    expect(result.current[0].isPlaying).toBe(false);
  });

  it("seek clamps time to valid range", () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3", 30)
    );

    act(() => {
      result.current[1].seek(50); // Over duration
    });

    expect(mockAudio.currentTime).toBe(30);

    act(() => {
      result.current[1].seek(-5); // Negative
    });

    expect(mockAudio.currentTime).toBe(0);
  });

  it("setPlaybackRate clamps between 0.25 and 4", () => {
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3")
    );

    act(() => {
      result.current[1].setPlaybackRate(10);
    });

    expect(mockAudio.playbackRate).toBe(4);
    expect(result.current[0].playbackRate).toBe(4);
  });

  it("applyTimeDelta adjusts currentTime within bounds", () => {
    mockAudio.currentTime = 10;
    const { result } = renderHook(() =>
      useAudioPlayback("https://test.com/audio.mp3", 30)
    );

    act(() => {
      result.current[1].applyTimeDelta(5);
    });

    expect(mockAudio.currentTime).toBe(15);
    expect(result.current[0].currentTime).toBe(15);

    act(() => {
      result.current[1].applyTimeDelta(-20); // Would go below 0
    });

    expect(mockAudio.currentTime).toBe(0);
  });
});
