import { describe, it, expect, vi } from "vitest";

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: vi.fn().mockReturnValue({
    auth: { getUser: vi.fn() },
    from: vi.fn(),
  }),
}));

describe("Supabase browser client", () => {
  it("creates a browser client with env vars", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";

    const { createClient } = await import("@/lib/supabase/client");
    const { createBrowserClient } = await import("@supabase/ssr");

    const client = createClient();

    expect(createBrowserClient).toHaveBeenCalledWith(
      "https://test.supabase.co",
      "test-anon-key"
    );
    expect(client).toBeDefined();
    expect(client.auth).toBeDefined();
  });
});
