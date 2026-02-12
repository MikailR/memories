import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { AudioUploader } from "@/components/memory/audio-uploader";

describe("AudioUploader", () => {
  it("renders file input button", () => {
    render(<AudioUploader onAudioSelected={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /choose audio file/i })
    ).toBeInTheDocument();
  });

  it("shows accepted formats text", () => {
    render(<AudioUploader onAudioSelected={vi.fn()} />);

    expect(screen.getByText(/mp3, m4a, wav, ogg, webm/i)).toBeInTheDocument();
  });

  it("shows error for audio over 60 seconds", async () => {
    const user = userEvent.setup();

    // Mock AudioContext to return >60s duration
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function () {
        return {
          decodeAudioData: vi.fn().mockResolvedValue({ duration: 90 }),
        };
      })
    );

    render(<AudioUploader onAudioSelected={vi.fn()} />);

    const fileInput = screen.getByLabelText(/select audio file/i);
    const file = new File(["audio"], "long.mp3", { type: "audio/mpeg" });

    await user.upload(fileInput, file);

    expect(
      await screen.findByText(/60 seconds or shorter/i)
    ).toBeInTheDocument();
  });

  it("calls onAudioSelected for valid audio", async () => {
    const user = userEvent.setup();
    const onAudioSelected = vi.fn();

    vi.stubGlobal(
      "AudioContext",
      vi.fn(function () {
        return {
          decodeAudioData: vi.fn().mockResolvedValue({ duration: 30 }),
        };
      })
    );

    render(<AudioUploader onAudioSelected={onAudioSelected} />);

    const fileInput = screen.getByLabelText(/select audio file/i);
    const file = new File(["audio"], "voice.mp3", { type: "audio/mpeg" });

    await user.upload(fileInput, file);

    expect(onAudioSelected).toHaveBeenCalledWith(file, 30);
  });
});
