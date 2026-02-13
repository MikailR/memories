import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { ImageSelectStep } from "@/components/memory/image-select-step";

// Mock URL.createObjectURL
vi.stubGlobal("URL", {
  ...globalThis.URL,
  createObjectURL: vi.fn().mockReturnValue("blob:preview"),
  revokeObjectURL: vi.fn(),
});

describe("ImageSelectStep", () => {
  const defaultProps = {
    files: [] as File[],
    onFilesChange: vi.fn(),
    onContinue: vi.fn(),
    onCancel: vi.fn(),
  };

  it("renders heading and file input", () => {
    render(<ImageSelectStep {...defaultProps} />);

    expect(screen.getByText("Select photos")).toBeInTheDocument();
    expect(screen.getByTestId("image-file-input")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /choose photos/i })
    ).toBeInTheDocument();
  });

  it("shows continue button disabled when no files", () => {
    render(<ImageSelectStep {...defaultProps} />);

    const btn = screen.getByRole("button", { name: /continue/i });
    expect(btn).toBeDisabled();
  });

  it("shows thumbnail grid when files are present", () => {
    const files = [
      new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      new File(["b"], "photo2.jpg", { type: "image/jpeg" }),
    ];
    render(<ImageSelectStep {...defaultProps} files={files} />);

    const list = screen.getByRole("list", { name: /selected photos/i });
    expect(list).toBeInTheDocument();

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
  });

  it("shows remove button for each thumbnail", () => {
    const files = [
      new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      new File(["b"], "photo2.jpg", { type: "image/jpeg" }),
    ];
    render(<ImageSelectStep {...defaultProps} files={files} />);

    expect(
      screen.getByRole("button", { name: /remove photo1.jpg/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /remove photo2.jpg/i })
    ).toBeInTheDocument();
  });

  it("calls onFilesChange without the removed file", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    const files = [
      new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      new File(["b"], "photo2.jpg", { type: "image/jpeg" }),
    ];
    render(
      <ImageSelectStep
        {...defaultProps}
        files={files}
        onFilesChange={onFilesChange}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /remove photo1.jpg/i })
    );

    expect(onFilesChange).toHaveBeenCalledWith([files[1]]);
  });

  it("shows 'Add more photos' when files exist", () => {
    const files = [new File(["a"], "photo1.jpg", { type: "image/jpeg" })];
    render(<ImageSelectStep {...defaultProps} files={files} />);

    expect(
      screen.getByRole("button", { name: /add more photos/i })
    ).toBeInTheDocument();
  });

  it("enables continue button with photo count when files exist", () => {
    const files = [
      new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
      new File(["b"], "photo2.jpg", { type: "image/jpeg" }),
      new File(["c"], "photo3.jpg", { type: "image/jpeg" }),
    ];
    render(<ImageSelectStep {...defaultProps} files={files} />);

    const btn = screen.getByRole("button", { name: /continue \(3 photos\)/i });
    expect(btn).not.toBeDisabled();
  });

  it("shows singular 'photo' for single file", () => {
    const files = [new File(["a"], "photo1.jpg", { type: "image/jpeg" })];
    render(<ImageSelectStep {...defaultProps} files={files} />);

    expect(
      screen.getByRole("button", { name: /continue \(1 photo\)/i })
    ).toBeInTheDocument();
  });

  it("calls onContinue when continue button clicked", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    const files = [new File(["a"], "photo1.jpg", { type: "image/jpeg" })];
    render(
      <ImageSelectStep
        {...defaultProps}
        files={files}
        onContinue={onContinue}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /continue/i })
    );
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it("calls onCancel when cancel button clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<ImageSelectStep {...defaultProps} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("appends files via file input selection", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    const existingFiles = [
      new File(["a"], "photo1.jpg", { type: "image/jpeg" }),
    ];
    render(
      <ImageSelectStep
        {...defaultProps}
        files={existingFiles}
        onFilesChange={onFilesChange}
      />
    );

    const newFile = new File(["b"], "photo2.jpg", { type: "image/jpeg" });
    const input = screen.getByTestId("image-file-input");
    await user.upload(input, newFile);

    expect(onFilesChange).toHaveBeenCalledWith([existingFiles[0], newFile]);
  });

  it("rejects files over 20MB", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    render(
      <ImageSelectStep {...defaultProps} onFilesChange={onFilesChange} />
    );

    const bigFile = new File(
      [new Uint8Array(20 * 1024 * 1024 + 1)],
      "huge.jpg",
      { type: "image/jpeg" }
    );
    const input = screen.getByTestId("image-file-input");
    await user.upload(input, bigFile);

    // Should call with empty array (no valid files)
    expect(onFilesChange).toHaveBeenCalledWith([]);
  });
});
