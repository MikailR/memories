import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCreateClient = vi.fn().mockReturnValue({ from: vi.fn() });

vi.mock("@supabase/supabase-js", () => ({
  createClient: mockCreateClient,
}));

describe("createAdminClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
  });

  it("creates a client with the service role key", async () => {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const client = createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      "https://test.supabase.co",
      "test-service-role-key"
    );
    expect(client).toBeDefined();
  });
});
