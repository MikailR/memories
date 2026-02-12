import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { AudioPreview } from "@/components/memory/audio-preview";

// Mock URL.createObjectURL and revokeObjectURL
vi.stubGlobal("URL", {
  ...URL,
  createObjectURL: vi.fn().mockReturnValue("blob:mock-url"),
  revokeObjectURL: vi.fn(),
});

// Mock Audio constructor
const mockAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  duration: 15,
  currentTime: 0,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
};

vi.stubGlobal(
  "Audio",
  vi.fn(function () {
    return mockAudio;
  })
);

describe("AudioPreview", () => {
  const audioBlob = new Blob(["audio"], { type: "audio/webm" });

  it("renders play button", () => {
    render(<AudioPreview audioBlob={audioBlob} durationSeconds={15} onRemove={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /play/i })
    ).toBeInTheDocument();
  });

  it("renders remove button", () => {
    render(<AudioPreview audioBlob={audioBlob} durationSeconds={15} onRemove={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /remove/i })
    ).toBeInTheDocument();
  });

  it("calls onRemove when remove button is clicked", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(<AudioPreview audioBlob={audioBlob} durationSeconds={15} onRemove={onRemove} />);

    await user.click(screen.getByRole("button", { name: /remove/i }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("toggles play/pause on button click", async () => {
    const user = userEvent.setup();
    render(<AudioPreview audioBlob={audioBlob} durationSeconds={15} onRemove={vi.fn()} />);

    const playBtn = screen.getByRole("button", { name: /play/i });
    await user.click(playBtn);

    expect(mockAudio.play).toHaveBeenCalled();
  });
});
