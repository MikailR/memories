import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { InteractiveWaveform } from "@/components/waveform/interactive-waveform";

const mockData = [0.2, 0.5, 0.8, 1.0, 0.6, 0.3, 0.7, 0.9, 0.4, 0.1];

describe("InteractiveWaveform", () => {
  it("renders null when data is null", () => {
    const { container } = render(
      <InteractiveWaveform data={null} progress={0} />
    );
    expect(container.querySelector("svg")).toBeNull();
  });

  it("renders null when data is empty", () => {
    const { container } = render(
      <InteractiveWaveform data={[]} progress={0} />
    );
    expect(container.querySelector("svg")).toBeNull();
  });

  it("renders correct number of bars", () => {
    render(<InteractiveWaveform data={mockData} progress={0} />);
    const bars = screen.getAllByTestId(/^bar-/);
    expect(bars).toHaveLength(10);
  });

  it("colors bars before playhead with active color", () => {
    render(<InteractiveWaveform data={mockData} progress={0.5} />);
    // 50% progress on 10 bars = 5 bars active
    const bar0 = screen.getByTestId("bar-0");
    const bar4 = screen.getByTestId("bar-4");
    const bar5 = screen.getByTestId("bar-5");

    expect(bar0.getAttribute("fill")).toBe("var(--color-waveform)");
    expect(bar4.getAttribute("fill")).toBe("var(--color-waveform)");
    expect(bar5.getAttribute("fill")).toBe("var(--color-waveform-light)");
  });

  it("renders playhead line when progress is between 0 and 1", () => {
    render(<InteractiveWaveform data={mockData} progress={0.5} />);
    expect(screen.getByTestId("playhead")).toBeTruthy();
  });

  it("does not render playhead at progress 0", () => {
    render(<InteractiveWaveform data={mockData} progress={0} />);
    expect(screen.queryByTestId("playhead")).toBeNull();
  });
});
