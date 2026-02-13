import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { ImageCropStep } from "@/components/memory/image-crop-step";

// Mock react-easy-crop since it needs canvas
vi.mock("react-easy-crop", () => ({
  default: ({ onCropComplete }: { onCropComplete: (a: unknown, b: unknown) => void }) => {
    return (
      <div data-testid="cropper">
        <button
          onClick={() =>
            onCropComplete(
              { x: 0, y: 0, width: 50, height: 50 },
              { x: 10, y: 10, width: 200, height: 200 }
            )
          }
        >
          Simulate Crop
        </button>
      </div>
    );
  },
}));

vi.mock("@/lib/image/crop", () => ({
  getCroppedImg: vi.fn().mockResolvedValue(
    new Blob(["cropped"], { type: "image/webp" })
  ),
}));

describe("ImageCropStep", () => {
  it("renders file input and choose photo button", () => {
    render(<ImageCropStep onCropComplete={vi.fn()} />);

    expect(screen.getByText(/add a photo/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /choose photo/i })
    ).toBeInTheDocument();
  });

  it("renders cancel button when onBack is provided", () => {
    render(<ImageCropStep onCropComplete={vi.fn()} onBack={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: /cancel/i })
    ).toBeInTheDocument();
  });

  it("shows crop UI directly when initialImageSrc is provided", () => {
    render(
      <ImageCropStep
        onCropComplete={vi.fn()}
        initialImageSrc="data:image/jpeg;base64,abc"
      />
    );

    expect(screen.getByTestId("cropper")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /confirm crop/i })
    ).toBeInTheDocument();
    // Should not show "Change Photo" button
    expect(
      screen.queryByRole("button", { name: /change photo/i })
    ).not.toBeInTheDocument();
  });

  it("shows back button instead of change photo when initialImageSrc is provided", () => {
    render(
      <ImageCropStep
        onCropComplete={vi.fn()}
        onBack={vi.fn()}
        initialImageSrc="data:image/jpeg;base64,abc"
      />
    );

    expect(
      screen.getByRole("button", { name: /back/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /change photo/i })
    ).not.toBeInTheDocument();
  });

  it("shows crop UI after image selection", async () => {
    const user = userEvent.setup();

    // Mock FileReader with function constructor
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

    render(<ImageCropStep onCropComplete={vi.fn()} />);

    const fileInput = screen.getByLabelText(/select image/i);
    const file = new File(["img"], "test.jpg", { type: "image/jpeg" });

    await user.upload(fileInput, file);

    // Wait for crop UI to appear
    expect(await screen.findByTestId("cropper")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /confirm crop/i })
    ).toBeInTheDocument();
  });
});
