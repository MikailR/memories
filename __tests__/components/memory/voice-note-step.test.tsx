import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { VoiceNoteStep } from "@/components/memory/voice-note-step";

// Mock child components
vi.mock("@/components/memory/voice-recorder", () => ({
  VoiceRecorder: ({ onRecordingComplete }: { onRecordingComplete: (blob: Blob, dur: number) => void }) => (
    <button
      onClick={() =>
        onRecordingComplete(new Blob(["audio"], { type: "audio/webm" }), 10)
      }
    >
      Mock Record
    </button>
  ),
}));

vi.mock("@/components/memory/audio-uploader", () => ({
  AudioUploader: ({ onAudioSelected }: { onAudioSelected: (blob: Blob, dur: number) => void }) => (
    <button
      onClick={() =>
        onAudioSelected(new Blob(["audio"], { type: "audio/webm" }), 15)
      }
    >
      Mock Upload
    </button>
  ),
}));

vi.mock("@/components/memory/audio-preview", () => ({
  AudioPreview: ({ onRemove }: { onRemove: () => void }) => (
    <div>
      <span>Audio Preview</span>
      <button onClick={onRemove}>Remove</button>
    </div>
  ),
}));

describe("VoiceNoteStep", () => {
  const defaultProps = {
    previewUrl: "blob:preview-url",
    onSave: vi.fn(),
    onBack: vi.fn(),
  };

  it("renders polaroid preview image", () => {
    render(<VoiceNoteStep {...defaultProps} />);

    expect(
      screen.getByRole("img", { name: /cropped preview/i })
    ).toBeInTheDocument();
  });

  it("renders record and upload tabs", () => {
    render(<VoiceNoteStep {...defaultProps} />);

    expect(screen.getByRole("tab", { name: /record/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /upload/i })).toBeInTheDocument();
  });

  it("switches between record and upload tabs", async () => {
    const user = userEvent.setup();
    render(<VoiceNoteStep {...defaultProps} />);

    // Initially shows record tab
    expect(screen.getByText("Mock Record")).toBeInTheDocument();

    // Switch to upload
    await user.click(screen.getByRole("tab", { name: /upload/i }));
    expect(screen.getByText("Mock Upload")).toBeInTheDocument();
  });

  it("shows save without voice note button when no audio", () => {
    render(<VoiceNoteStep {...defaultProps} />);

    expect(
      screen.getByRole("button", { name: /save without voice note/i })
    ).toBeInTheDocument();
  });

  it("calls onSave with null when saving without voice", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<VoiceNoteStep {...defaultProps} onSave={onSave} />);

    await user.click(
      screen.getByRole("button", { name: /save without voice note/i })
    );
    expect(onSave).toHaveBeenCalledWith(null, null);
  });

  it("shows audio preview after recording", async () => {
    const user = userEvent.setup();
    render(<VoiceNoteStep {...defaultProps} />);

    await user.click(screen.getByText("Mock Record"));
    expect(screen.getByText("Audio Preview")).toBeInTheDocument();
  });

  it("shows save memory button after recording", async () => {
    const user = userEvent.setup();
    render(<VoiceNoteStep {...defaultProps} />);

    await user.click(screen.getByText("Mock Record"));
    expect(
      screen.getByRole("button", { name: /save memory/i })
    ).toBeInTheDocument();
  });

  it("uses saveButtonLabel when provided", () => {
    render(
      <VoiceNoteStep {...defaultProps} saveButtonLabel="Save & Next" />
    );

    expect(
      screen.getByRole("button", { name: /save & next/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /save without voice note/i })
    ).not.toBeInTheDocument();
  });

  it("calls onBack when back button is clicked", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<VoiceNoteStep {...defaultProps} onBack={onBack} />);

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
