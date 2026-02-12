import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ViewerPolaroid } from "@/components/viewer/viewer-polaroid";
import { mockMemories } from "@/__tests__/helpers/supabase-mock";

describe("ViewerPolaroid", () => {
  it("renders the memory image", () => {
    render(<ViewerPolaroid memory={mockMemories[0]} progress={0} />);
    const img = screen.getByAltText("Memory");
    expect(img.getAttribute("src")).toBe(mockMemories[0].image_url);
  });

  it("renders interactive waveform when voice note exists", () => {
    render(<ViewerPolaroid memory={mockMemories[0]} progress={0.5} />);
    expect(screen.getByLabelText("Audio waveform")).toBeTruthy();
  });

  it("shows 'No voice note' when no waveform data", () => {
    render(<ViewerPolaroid memory={mockMemories[1]} progress={0} />);
    expect(screen.getByText("No voice note")).toBeTruthy();
  });

  it("passes progress to waveform", () => {
    render(<ViewerPolaroid memory={mockMemories[0]} progress={0.5} />);
    // At 50% progress with 10 bars, bars 0-4 should be active
    const bar4 = screen.getByTestId("bar-4");
    const bar5 = screen.getByTestId("bar-5");
    expect(bar4.getAttribute("fill")).toBe("var(--color-waveform)");
    expect(bar5.getAttribute("fill")).toBe("var(--color-waveform-light)");
  });
});
