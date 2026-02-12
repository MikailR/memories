import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { VoiceRecorder } from "@/components/memory/voice-recorder";

describe("VoiceRecorder", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders mic button with start label", () => {
    render(<VoiceRecorder onRecordingComplete={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /start recording/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/tap to record/i)).toBeInTheDocument();
  });

  it("shows error when microphone permission is denied", async () => {
    const user = userEvent.setup();

    // Mock getUserMedia to reject
    vi.stubGlobal("navigator", {
      ...navigator,
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(new Error("Permission denied")),
      },
    });

    render(<VoiceRecorder onRecordingComplete={vi.fn()} />);

    await user.click(
      screen.getByRole("button", { name: /start recording/i })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /microphone access denied/i
    );
  });

  it("shows try again button after permission denial", async () => {
    const user = userEvent.setup();

    vi.stubGlobal("navigator", {
      ...navigator,
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(new Error("Permission denied")),
      },
    });

    render(<VoiceRecorder onRecordingComplete={vi.fn()} />);

    await user.click(
      screen.getByRole("button", { name: /start recording/i })
    );

    expect(
      await screen.findByRole("button", { name: /try again/i })
    ).toBeInTheDocument();
  });
});
