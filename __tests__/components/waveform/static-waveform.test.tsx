import { describe, it, expect } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import { StaticWaveform } from "@/components/waveform/static-waveform";

describe("StaticWaveform", () => {
  it("renders correct number of bars for given data", () => {
    const data = [0.5, 0.8, 0.3, 1.0, 0.2];
    render(<StaticWaveform data={data} width={100} height={40} />);

    const svg = screen.getByRole("img", { name: /audio waveform/i });
    expect(svg).toBeInTheDocument();

    const bars = svg.querySelectorAll("rect");
    expect(bars).toHaveLength(5);
  });

  it("renders nothing when data is null", () => {
    const { container } = render(
      <StaticWaveform data={null} width={100} height={40} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders nothing when data is empty", () => {
    const { container } = render(
      <StaticWaveform data={[]} width={100} height={40} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("uses default waveform color", () => {
    const data = [0.5];
    render(<StaticWaveform data={data} />);

    const svg = screen.getByRole("img", { name: /audio waveform/i });
    const bar = svg.querySelector("rect");
    expect(bar?.getAttribute("fill")).toBe("var(--color-waveform)");
  });

  it("respects custom barColor", () => {
    const data = [0.5];
    render(<StaticWaveform data={data} barColor="red" />);

    const svg = screen.getByRole("img", { name: /audio waveform/i });
    const bar = svg.querySelector("rect");
    expect(bar?.getAttribute("fill")).toBe("red");
  });
});
