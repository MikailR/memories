import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { MemoryGrid } from "@/components/polaroid/memory-grid";
import type { Memory } from "@/types/database";

const mockMemories: Memory[] = [
  {
    id: "mem-1",
    collection_id: "col-1",
    image_url: "https://example.com/photo1.webp",
    voice_note_url: "https://example.com/voice1.webm",
    waveform_data: [0.2, 0.5, 0.8],
    duration_seconds: 10,
    sort_order: 1,
    created_at: "2024-06-01T00:00:00Z",
  },
  {
    id: "mem-2",
    collection_id: "col-1",
    image_url: "https://example.com/photo2.webp",
    voice_note_url: null,
    waveform_data: null,
    duration_seconds: null,
    sort_order: 2,
    created_at: "2024-06-02T00:00:00Z",
  },
];

describe("MemoryGrid", () => {
  it("renders all memory cards", () => {
    render(<MemoryGrid memories={mockMemories} />);

    const images = screen.getAllByRole("img", { name: /memory/i });
    expect(images).toHaveLength(2);
  });

  it("shows empty state when no memories", () => {
    render(<MemoryGrid memories={[]} />);

    expect(screen.getByText(/no memories yet/i)).toBeInTheDocument();
  });

  it("calls onMemoryClick with the correct ID", async () => {
    const user = userEvent.setup();
    const onMemoryClick = vi.fn();

    render(
      <MemoryGrid memories={mockMemories} onMemoryClick={onMemoryClick} />
    );

    const buttons = screen.getAllByRole("button");
    await user.click(buttons[0]);

    expect(onMemoryClick).toHaveBeenCalledWith("mem-1");
  });

  it("applies deterministic rotations to cards", () => {
    const { container } = render(<MemoryGrid memories={mockMemories} />);

    const cards = container.querySelectorAll("[style]");
    expect(cards.length).toBeGreaterThan(0);
    // Each card should have a rotation transform
    cards.forEach((card) => {
      expect((card as HTMLElement).style.transform).toMatch(/rotate\(.+deg\)/);
    });
  });
});
