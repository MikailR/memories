import { describe, it, expect, vi, beforeEach } from "vitest";
import { analyzeWaveform } from "@/lib/audio/waveform";

describe("analyzeWaveform", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns ~100 normalized amplitude values", async () => {
    const channelData = new Float32Array(44100);
    for (let i = 0; i < channelData.length; i++) {
      channelData[i] = Math.sin((2 * Math.PI * 440 * i) / 44100);
    }

    const mockAudioBuffer = {
      getChannelData: vi.fn().mockReturnValue(channelData),
      numberOfChannels: 1,
      length: 44100,
      sampleRate: 44100,
      duration: 1,
    };

    vi.stubGlobal(
      "OfflineAudioContext",
      vi.fn(function () {
        return { decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer) };
      })
    );

    const buffer = new ArrayBuffer(100);
    const result = await analyzeWaveform(buffer);

    expect(result).toHaveLength(100);
    result.forEach((val) => {
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(1);
    });
    expect(result.some((v) => v === 1)).toBe(true);
  });

  it("returns empty array if decoding fails", async () => {
    vi.stubGlobal(
      "OfflineAudioContext",
      vi.fn(function () {
        return {
          decodeAudioData: vi
            .fn()
            .mockRejectedValue(new Error("Invalid audio")),
        };
      })
    );

    const buffer = new ArrayBuffer(100);
    const result = await analyzeWaveform(buffer);

    expect(result).toEqual([]);
  });

  it("returns empty array for very short audio", async () => {
    const channelData = new Float32Array(10);
    channelData.fill(0.5);

    const mockAudioBuffer = {
      getChannelData: vi.fn().mockReturnValue(channelData),
      numberOfChannels: 1,
      length: 10,
      sampleRate: 44100,
      duration: 0.0002,
    };

    vi.stubGlobal(
      "OfflineAudioContext",
      vi.fn(function () {
        return { decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer) };
      })
    );

    const buffer = new ArrayBuffer(100);
    const result = await analyzeWaveform(buffer);

    expect(result).toEqual([]);
  });

  it("handles silent audio (all zeros)", async () => {
    const channelData = new Float32Array(44100);
    channelData.fill(0);

    const mockAudioBuffer = {
      getChannelData: vi.fn().mockReturnValue(channelData),
      numberOfChannels: 1,
      length: 44100,
      sampleRate: 44100,
      duration: 1,
    };

    vi.stubGlobal(
      "OfflineAudioContext",
      vi.fn(function () {
        return { decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer) };
      })
    );

    const buffer = new ArrayBuffer(100);
    const result = await analyzeWaveform(buffer);

    expect(result).toHaveLength(100);
    result.forEach((val) => {
      expect(val).toBe(0);
    });
  });
});
