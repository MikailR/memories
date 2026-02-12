import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import { CollectionCard } from "@/components/collection/collection-card";
import { mockCollections } from "@/__tests__/helpers/supabase-mock";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/components/collection/collection-context-menu", () => ({
  CollectionContextMenu: () => <div data-testid="context-menu" />,
}));

describe("CollectionCard", () => {
  it("renders the collection title", () => {
    render(<CollectionCard collection={mockCollections[0]} />);
    expect(screen.getByText("Summer 2024")).toBeInTheDocument();
  });

  it("renders the memory count", () => {
    render(<CollectionCard collection={mockCollections[0]} />);
    expect(screen.getByText("5 memories")).toBeInTheDocument();
  });

  it("shows singular 'memory' for count of 1", () => {
    render(
      <CollectionCard
        collection={{ ...mockCollections[0], memory_count: 1 }}
      />
    );
    expect(screen.getByText("1 memory")).toBeInTheDocument();
  });

  it("navigates to collection detail on click", async () => {
    render(<CollectionCard collection={mockCollections[0]} />);
    screen.getByRole("button").click();
    expect(mockPush).toHaveBeenCalledWith("/collections/col-1");
  });
});
