import { describe, it, expect, vi, beforeEach } from "vitest";
import { getCroppedImg } from "@/lib/image/crop";

describe("getCroppedImg", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a canvas with crop dimensions and returns a blob", async () => {
    const mockBlob = new Blob(["fake-image"], { type: "image/webp" });
    const mockCtx = {
      drawImage: vi.fn(),
    };
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(mockCtx),
      toBlob: vi.fn().mockImplementation((cb) => cb(mockBlob)),
    };

    vi.spyOn(document, "createElement").mockReturnValue(
      mockCanvas as unknown as HTMLCanvasElement
    );

    // Mock Image constructor
    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: "",
    };
    vi.stubGlobal(
      "Image",
      vi.fn(function () {
        setTimeout(() => mockImg.onload?.(), 0);
        return mockImg;
      })
    );

    const result = await getCroppedImg("data:image/png;base64,abc", {
      x: 10,
      y: 20,
      width: 200,
      height: 200,
    });

    expect(result).toBe(mockBlob);
    expect(mockCanvas.width).toBe(200);
    expect(mockCanvas.height).toBe(200);
    expect(mockCtx.drawImage).toHaveBeenCalledWith(
      mockImg,
      10,
      20,
      200,
      200,
      0,
      0,
      200,
      200
    );
  });

  it("throws if canvas context is null", async () => {
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(null),
      toBlob: vi.fn(),
    };

    vi.spyOn(document, "createElement").mockReturnValue(
      mockCanvas as unknown as HTMLCanvasElement
    );

    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: "",
    };
    vi.stubGlobal(
      "Image",
      vi.fn(function () {
        setTimeout(() => mockImg.onload?.(), 0);
        return mockImg;
      })
    );

    await expect(
      getCroppedImg("data:image/png;base64,abc", {
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      })
    ).rejects.toThrow("Could not get canvas context");
  });
});
