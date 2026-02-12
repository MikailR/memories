import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";

const { mockQueryBuilder } = vi.hoisted(() => {
  const mockQueryBuilder = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "col-1",
        user_id: "user-123",
        title: "Summer 2024",
        share_token: "valid-token",
        created_at: "2024-06-01T00:00:00Z",
        updated_at: "2024-06-01T00:00:00Z",
      },
      error: null,
    }),
  };
  return { mockQueryBuilder };
});

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn().mockReturnValue({
    from: vi.fn().mockReturnValue(mockQueryBuilder),
  }),
}));

import SharedCollectionPage from "@/app/share/[token]/page";

describe("SharedCollectionPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset to default mocks
    mockQueryBuilder.select.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.eq.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.single.mockResolvedValue({
      data: {
        id: "col-1",
        user_id: "user-123",
        title: "Summer 2024",
        share_token: "valid-token",
        created_at: "2024-06-01T00:00:00Z",
        updated_at: "2024-06-01T00:00:00Z",
      },
      error: null,
    });
    // First .order() returns mockQueryBuilder for chaining, second resolves with data
    mockQueryBuilder.order
      .mockReturnValueOnce(mockQueryBuilder) // sort_order
      .mockResolvedValueOnce({ data: [], error: null }); // created_at → terminal
  });

  it("renders collection title for valid token", async () => {
    const page = await SharedCollectionPage({
      params: Promise.resolve({ token: "valid-token" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: /summer 2024/i })
    ).toBeInTheDocument();
  });

  it("shows error page for invalid token", async () => {
    mockQueryBuilder.single.mockResolvedValueOnce({
      data: null,
      error: { message: "Not found", code: "PGRST116" },
    });

    const page = await SharedCollectionPage({
      params: Promise.resolve({ token: "invalid-token" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: /not available/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no longer available/i)
    ).toBeInTheDocument();
  });

  it("renders empty state when collection has no memories", async () => {
    // Re-setup order mocks (consumed by previous tests)
    mockQueryBuilder.order
      .mockReturnValueOnce(mockQueryBuilder)
      .mockResolvedValueOnce({ data: [], error: null });

    const page = await SharedCollectionPage({
      params: Promise.resolve({ token: "valid-token" }),
    });
    render(page);

    expect(screen.getByText(/no memories yet/i)).toBeInTheDocument();
  });
});
