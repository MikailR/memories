import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { CreateCollectionModal } from "@/components/collection/create-collection-modal";

const mockCreateCollection = vi.fn();
vi.mock("@/app/(main)/collections/actions", () => ({
  createCollection: (...args: unknown[]) => mockCreateCollection(...args),
}));

describe("CreateCollectionModal", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateCollection.mockResolvedValue({ error: null });
  });

  it("does not render when closed", () => {
    render(<CreateCollectionModal open={false} onClose={onClose} />);
    expect(screen.queryByText(/new collection/i)).not.toBeInTheDocument();
  });

  it("renders when open", () => {
    render(<CreateCollectionModal open={true} onClose={onClose} />);
    expect(screen.getByText(/new collection/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
  });

  it("shows validation error for empty title", async () => {
    const user = userEvent.setup();
    render(<CreateCollectionModal open={true} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: /^create$/i }));

    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    expect(mockCreateCollection).not.toHaveBeenCalled();
  });

  it("calls createCollection and closes on success", async () => {
    const user = userEvent.setup();
    render(<CreateCollectionModal open={true} onClose={onClose} />);

    await user.type(screen.getByLabelText(/title/i), "Summer 2024");
    await user.click(screen.getByRole("button", { name: /^create$/i }));

    expect(mockCreateCollection).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });

  it("displays server error", async () => {
    mockCreateCollection.mockResolvedValue({ error: "Database error" });

    const user = userEvent.setup();
    render(<CreateCollectionModal open={true} onClose={onClose} />);

    await user.type(screen.getByLabelText(/title/i), "Summer 2024");
    await user.click(screen.getByRole("button", { name: /^create$/i }));

    expect(await screen.findByText(/database error/i)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onClose when Cancel is clicked", async () => {
    const user = userEvent.setup();
    render(<CreateCollectionModal open={true} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onClose).toHaveBeenCalled();
  });
});
