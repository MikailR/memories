import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { PolaroidCard } from "@/components/polaroid/polaroid-card";
import type { Memory } from "@/types/database";

const mockMemory: Memory = {
  id: "mem-1",
  collection_id: "col-1",
  image_url: "https://example.com/photo.webp",
  voice_note_url: "https://example.com/voice.webm",
  waveform_data: [0.2, 0.5, 0.8, 1.0, 0.3],
  duration_seconds: 15,
  sort_order: 1,
  created_at: "2024-06-01T00:00:00Z",
};

const mockMemoryNoVoice: Memory = {
  ...mockMemory,
  id: "mem-2",
  voice_note_url: null,
  waveform_data: null,
  duration_seconds: null,
};

describe("PolaroidCard", () => {
  it("renders the memory image", () => {
    render(<PolaroidCard memory={mockMemory} />);

    const img = screen.getByRole("img", { name: /memory/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", mockMemory.image_url);
  });

  it("renders waveform when voice note exists", () => {
    render(<PolaroidCard memory={mockMemory} />);

    const waveform = screen.getByRole("img", { name: /audio waveform/i });
    expect(waveform).toBeInTheDocument();
  });

  it("renders without waveform when no voice note", () => {
    render(<PolaroidCard memory={mockMemoryNoVoice} />);

    expect(
      screen.queryByRole("img", { name: /audio waveform/i })
    ).not.toBeInTheDocument();
  });

  it("applies rotation style", () => {
    const { container } = render(
      <PolaroidCard memory={mockMemory} rotation={3} />
    );

    const card = container.firstElementChild as HTMLElement;
    expect(card.style.transform).toBe("rotate(3deg)");
  });

  it("is clickable when onClick is provided", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<PolaroidCard memory={mockMemory} onClick={onClick} />);

    const card = screen.getByRole("button");
    await user.click(card);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is not a button when onClick is not provided", () => {
    render(<PolaroidCard memory={mockMemory} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
