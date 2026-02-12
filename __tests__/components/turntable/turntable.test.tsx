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

  it("calls onTap when vinyl is clicked", async () => {
    const user = userEvent.setup();
    const onTap = vi.fn();
    render(
      <Turntable rotation={0} isPlaying={false} onTap={onTap} />
    );
    await user.click(screen.getByLabelText("Vinyl record"));
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it("does not call onTap when disabled", async () => {
    const user = userEvent.setup();
    const onTap = vi.fn();
    render(
      <Turntable rotation={0} isPlaying={false} disabled={true} onTap={onTap} />
    );
    await user.click(screen.getByLabelText("Vinyl record"));
    expect(onTap).not.toHaveBeenCalled();
  });
});
