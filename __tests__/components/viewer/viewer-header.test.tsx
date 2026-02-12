import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ViewerHeader } from "@/components/viewer/viewer-header";

describe("ViewerHeader", () => {
  it("renders back button", () => {
    render(
      <ViewerHeader
        onBack={vi.fn()}
        onDelete={vi.fn()}
        hasVoiceNote={false}
      />
    );
    expect(screen.getByLabelText("Back to collection")).toBeTruthy();
  });

  it("calls onBack when back button is clicked", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(
      <ViewerHeader
        onBack={onBack}
        onDelete={vi.fn()}
        hasVoiceNote={false}
      />
    );
    await user.click(screen.getByLabelText("Back to collection"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("shows time indicator when hasVoiceNote is true", () => {
    render(
      <ViewerHeader
        onBack={vi.fn()}
        onDelete={vi.fn()}
        hasVoiceNote={true}
        currentTime={65}
        duration={120}
      />
    );
    const timeEl = screen.getByLabelText("Playback time");
    expect(timeEl.textContent).toBe("1:05 / 2:00");
  });

  it("hides time indicator when hasVoiceNote is false", () => {
    render(
      <ViewerHeader
        onBack={vi.fn()}
        onDelete={vi.fn()}
        hasVoiceNote={false}
      />
    );
    expect(screen.queryByLabelText("Playback time")).toBeNull();
  });

  it("handles Infinity/NaN duration gracefully", () => {
    render(
      <ViewerHeader
        onBack={vi.fn()}
        onDelete={vi.fn()}
        hasVoiceNote={true}
        currentTime={5}
        duration={Infinity}
      />
    );
    const timeEl = screen.getByLabelText("Playback time");
    expect(timeEl.textContent).toBe("0:05 / 0:00");
  });

  it("calls onDelete when delete button is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <ViewerHeader
        onBack={vi.fn()}
        onDelete={onDelete}
        hasVoiceNote={false}
      />
    );
    await user.click(screen.getByLabelText("Delete memory"));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("hides delete button when onDelete is omitted", () => {
    render(
      <ViewerHeader
        onBack={vi.fn()}
        hasVoiceNote={false}
      />
    );
    expect(screen.queryByLabelText("Delete memory")).toBeNull();
  });
});
