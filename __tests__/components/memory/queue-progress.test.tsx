import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { QueueProgress } from "@/components/memory/queue-progress";

describe("QueueProgress", () => {
  const defaultProps = {
    currentIndex: 1,
    total: 3,
    onSkip: vi.fn(),
  };

  it("displays 'Photo X of Y' text", () => {
    render(<QueueProgress {...defaultProps} />);
    expect(screen.getByText("Photo 2 of 3")).toBeInTheDocument();
  });

  it("renders correct number of dots", () => {
    render(<QueueProgress {...defaultProps} />);
    const completed = screen.getByLabelText("Photo 1 completed");
    const current = screen.getByLabelText("Photo 2 current");
    const pending = screen.getByLabelText("Photo 3 pending");

    expect(completed).toBeInTheDocument();
    expect(current).toBeInTheDocument();
    expect(pending).toBeInTheDocument();
  });

  it("calls onSkip when skip button is clicked", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(<QueueProgress {...defaultProps} onSkip={onSkip} />);

    await user.click(screen.getByText("Skip this photo"));
    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("shows first photo correctly", () => {
    render(<QueueProgress currentIndex={0} total={5} onSkip={vi.fn()} />);
    expect(screen.getByText("Photo 1 of 5")).toBeInTheDocument();
    expect(screen.getByLabelText("Photo 1 current")).toBeInTheDocument();
  });

  it("marks all previous photos as completed", () => {
    render(<QueueProgress currentIndex={2} total={4} onSkip={vi.fn()} />);
    expect(screen.getByLabelText("Photo 1 completed")).toBeInTheDocument();
    expect(screen.getByLabelText("Photo 2 completed")).toBeInTheDocument();
    expect(screen.getByLabelText("Photo 3 current")).toBeInTheDocument();
    expect(screen.getByLabelText("Photo 4 pending")).toBeInTheDocument();
  });
});
