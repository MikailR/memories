import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import { CollectionList } from "@/components/collection/collection-list";
import { mockCollections } from "@/__tests__/helpers/supabase-mock";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

// Mock the context menu to avoid deeper dependencies
vi.mock("@/components/collection/collection-context-menu", () => ({
  CollectionContextMenu: () => <div data-testid="context-menu" />,
}));

describe("CollectionList", () => {
  it("renders collection cards when collections exist", () => {
    render(<CollectionList collections={mockCollections} />);
    expect(screen.getByText("Summer 2024")).toBeInTheDocument();
    expect(screen.getByText("Winter Holidays")).toBeInTheDocument();
  });

  it("shows memory count for each collection", () => {
    render(<CollectionList collections={mockCollections} />);
    expect(screen.getByText("5 memories")).toBeInTheDocument();
    expect(screen.getByText("0 memories")).toBeInTheDocument();
  });

  it("shows empty state when no collections", () => {
    render(<CollectionList collections={[]} />);
    expect(screen.getByText(/no collections yet/i)).toBeInTheDocument();
    expect(
      screen.getByText(/create your first collection/i)
    ).toBeInTheDocument();
  });
});
