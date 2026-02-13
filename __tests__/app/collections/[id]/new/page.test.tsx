import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";

// --- Mocks ---

const mockPush = vi.fn();
const mockBack = vi.fn();
vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "col-1" }),
  useRouter: () => ({ push: mockPush, back: mockBack }),
}));

const mockToast = vi.fn();
vi.mock("@/components/ui/toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

const mockCreateMemory = vi.fn().mockResolvedValue({ error: null, memoryId: "mem-1" });
vi.mock("@/app/(main)/collections/[id]/actions", () => ({
  createMemory: (...args: unknown[]) => mockCreateMemory(...args),
}));

vi.mock("@/lib/audio/waveform", () => ({
  analyzeWaveform: vi.fn().mockResolvedValue([0.5, 0.8, 1.0]),
}));

// Mock URL.createObjectURL
vi.stubGlobal("URL", {
  ...globalThis.URL,
  createObjectURL: vi.fn().mockReturnValue("blob:preview-url"),
  revokeObjectURL: vi.fn(),
});

// Mock child components for isolation
let capturedSelectProps: Record<string, unknown> = {};
let capturedCropProps: Record<string, unknown> = {};
let capturedVoiceProps: Record<string, unknown> = {};

vi.mock("@/components/memory/image-select-step", () => ({
  ImageSelectStep: (props: Record<string, unknown>) => {
    capturedSelectProps = props;
    return (
      <div data-testid="image-select-step">
        <button
          onClick={() => {
            // Simulate selecting files then continuing
            (props.onFilesChange as (f: File[]) => void)([
              new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
              new File(["b"], "photo2.jpg", { type: "image/jpeg" }),
            ]);
          }}
        >
          Select Files
        </button>
        <button onClick={props.onContinue as () => void}>Continue</button>
        <button onClick={props.onCancel as () => void}>Cancel</button>
      </div>
    );
  },
}));

// Mock FileReader
vi.stubGlobal(
  "FileReader",
  vi.fn(function (this: { onload: (() => void) | null; result: string }) {
    this.result = "data:image/jpeg;base64,abc";
    this.onload = null;
    return Object.assign(this, {
      readAsDataURL: vi.fn(() => {
        setTimeout(() => this.onload?.(), 0);
      }),
    });
  })
);

vi.mock("@/components/memory/image-crop-step", () => ({
  ImageCropStep: (props: Record<string, unknown>) => {
    capturedCropProps = props;
    return (
      <div data-testid="image-crop-step">
        <span>Image: {props.initialImageSrc as string}</span>
        <button
          onClick={() =>
            (props.onCropComplete as (blob: Blob, url: string) => void)(
              new Blob(["cropped"], { type: "image/webp" }),
              "blob:cropped-preview"
            )
          }
        >
          Crop
        </button>
        <button onClick={props.onBack as () => void}>Back</button>
      </div>
    );
  },
}));

vi.mock("@/components/memory/voice-note-step", () => ({
  VoiceNoteStep: (props: Record<string, unknown>) => {
    capturedVoiceProps = props;
    return (
      <div data-testid="voice-note-step">
        <span>{props.saveButtonLabel as string ?? "Save Memory"}</span>
        <button
          onClick={() =>
            (props.onSave as (blob: Blob | null, dur: number | null) => void)(
              null,
              null
            )
          }
        >
          Save
        </button>
        <button onClick={props.onBack as () => void}>Back</button>
      </div>
    );
  },
}));

vi.mock("@/components/memory/queue-progress", () => ({
  QueueProgress: (props: Record<string, unknown>) => (
    <div data-testid="queue-progress">
      Photo {(props.currentIndex as number) + 1} of {props.total as number}
      <button onClick={props.onSkip as () => void}>Skip</button>
    </div>
  ),
}));

import NewMemoryPage from "@/app/(main)/collections/[id]/new/page";

describe("NewMemoryPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateMemory.mockResolvedValue({ error: null, memoryId: "mem-1" });
    capturedSelectProps = {};
    capturedCropProps = {};
    capturedVoiceProps = {};
  });

  it("starts on select step", () => {
    render(<NewMemoryPage />);

    expect(screen.getByText("New Memory")).toBeInTheDocument();
    expect(screen.getByTestId("image-select-step")).toBeInTheDocument();
  });

  it("navigates back on cancel", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Cancel"));
    expect(mockBack).toHaveBeenCalledOnce();
  });

  it("transitions from select to crop step", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    // Select files
    await user.click(screen.getByText("Select Files"));
    // Continue to crop
    await user.click(screen.getByText("Continue"));

    // Wait for FileReader to fire
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
  });

  it("shows queue progress for multi-image flow", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("queue-progress")).toBeInTheDocument();
      expect(screen.getByText("Photo 1 of 2")).toBeInTheDocument();
    });
  });

  it("transitions from crop to voice step", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Crop"));
    expect(screen.getByTestId("voice-note-step")).toBeInTheDocument();
  });

  it("shows 'Save & Next' label for non-final images", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Crop"));
    expect(screen.getByText("Save & Next")).toBeInTheDocument();
  });

  it("advances to next image after save", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    // Crop first image
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Crop"));

    // Save first image
    await user.click(screen.getByText("Save"));

    // Should advance to crop step for second image
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
      expect(screen.getByText("Photo 2 of 2")).toBeInTheDocument();
    });
  });

  it("navigates to collection and shows summary toast after all images saved", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    // Process first image
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Crop"));
    await user.click(screen.getByText("Save"));

    // Process second image
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Crop"));
    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/collections/col-1");
      expect(mockToast).toHaveBeenCalledWith("2 memories saved!", "success");
    });
  });

  it("shows singular toast for single image", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    // Set single file
    act(() => {
      (capturedSelectProps.onFilesChange as (f: File[]) => void)([
        new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      ]);
    });
    await user.click(screen.getByText("Continue"));

    // Crop and save
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Crop"));
    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith("1 memory saved!", "success");
      expect(mockPush).toHaveBeenCalledWith("/collections/col-1");
    });
  });

  it("skips an image and continues with remaining", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    // Skip first image
    await waitFor(() => {
      expect(screen.getByTestId("queue-progress")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Skip"));

    // Should move to second image
    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
  });

  it("returns to select step when back is clicked from crop", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Back"));
    expect(screen.getByTestId("image-select-step")).toBeInTheDocument();
  });

  it("returns to crop step when back is clicked from voice", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Crop"));
    expect(screen.getByTestId("voice-note-step")).toBeInTheDocument();

    await user.click(screen.getByText("Back"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });
  });

  it("shows error toast on save failure", async () => {
    mockCreateMemory.mockResolvedValueOnce({ error: "Upload failed" });
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    await user.click(screen.getByText("Select Files"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Crop"));
    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith("Upload failed", "error");
    });
  });

  it("does not show queue progress for single image", async () => {
    const user = userEvent.setup();
    render(<NewMemoryPage />);

    // Set single file
    act(() => {
      (capturedSelectProps.onFilesChange as (f: File[]) => void)([
        new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      ]);
    });
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(screen.getByTestId("image-crop-step")).toBeInTheDocument();
    });

    expect(screen.queryByTestId("queue-progress")).not.toBeInTheDocument();
  });
});
