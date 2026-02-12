import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Turntable } from "@/components/turntable/turntable";

describe("Turntable", () => {
  it("renders the turntable with vinyl and tonearm", () => {
    render(<Turntable rotation={0} isPlaying={false} />);
    expect(screen.getByLabelText("Turntable")).toBeTruthy();
    expect(screen.getByLabelText("Vinyl record")).toBeTruthy();
    expect(screen.getByLabelText("Tonearm resting")).toBeTruthy();
  });

  it("applies rotation to the vinyl", () => {
    render(<Turntable rotation={90} isPlaying={false} />);
    const vinyl = screen.getByLabelText("Vinyl record");
    expect(vinyl.style.transform).toBe("rotate(90deg)");
  });

  it("moves tonearm to playing position when isPlaying", () => {
    render(<Turntable rotation={0} isPlaying={true} />);
    expect(screen.getByLabelText("Tonearm playing")).toBeTruthy();
  });

  it("dims when disabled", () => {
    render(<Turntable rotation={0} isPlaying={false} disabled={true} />);
    const container = screen.getByLabelText("Turntable");
    expect(container.className).toContain("opacity-40");
  });

  it("calls onTap on Enter key press", async () => {
    const user = userEvent.setup();
    const onTap = vi.fn();
    render(
      <Turntable rotation={0} isPlaying={false} onTap={onTap} />
    );
    const vinyl = screen.getByLabelText("Vinyl record");
    vinyl.focus();
    await user.keyboard("{Enter}");
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it("calls onTap on Space key press", async () => {
    const user = userEvent.setup();
    const onTap = vi.fn();
    render(
      <Turntable rotation={0} isPlaying={false} onTap={onTap} />
    );
    const vinyl = screen.getByLabelText("Vinyl record");
    vinyl.focus();
    await user.keyboard(" ");
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it("shows rotation marker on vinyl", () => {
    render(<Turntable rotation={0} isPlaying={false} />);
    const vinyl = screen.getByLabelText("Vinyl record");
    const marker = vinyl.querySelector('[data-testid="rotation-marker"]');
    expect(marker).toBeTruthy();
    expect(marker!.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not call onTap via keyboard when disabled", async () => {
    const user = userEvent.setup();
    const onTap = vi.fn();
    render(
      <Turntable rotation={0} isPlaying={false} disabled={true} onTap={onTap} />
    );
    const vinyl = screen.getByLabelText("Vinyl record");
    vinyl.focus();
    await user.keyboard("{Enter}");
    expect(onTap).not.toHaveBeenCalled();
  });
});
