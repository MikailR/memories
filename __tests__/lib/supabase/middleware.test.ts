import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock the @supabase/ssr module
const mockGetUser = vi.fn();
vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn().mockReturnValue({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

describe("Middleware updateSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
  });

  it("redirects unauthenticated user to /sign-in from protected route", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const { updateSession } = await import("@/lib/supabase/middleware");
    const request = new NextRequest("http://localhost:3000/collections");
    const response = await updateSession(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/sign-in");
  });

  it("redirects authenticated user from auth page to /collections", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-123" } },
    });

    const { updateSession } = await import("@/lib/supabase/middleware");
    const request = new NextRequest("http://localhost:3000/sign-in");
    const response = await updateSession(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/collections");
  });

  it("allows unauthenticated access to share pages", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const { updateSession } = await import("@/lib/supabase/middleware");
    const request = new NextRequest("http://localhost:3000/share/abc123");
    const response = await updateSession(request);

    // Should not redirect — 200 response
    expect(response.status).toBe(200);
  });

  it("allows unauthenticated access to auth pages", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const { updateSession } = await import("@/lib/supabase/middleware");
    const request = new NextRequest("http://localhost:3000/sign-up");
    const response = await updateSession(request);

    expect(response.status).toBe(200);
  });

  it("allows authenticated user to access protected routes", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-123" } },
    });

    const { updateSession } = await import("@/lib/supabase/middleware");
    const request = new NextRequest("http://localhost:3000/collections");
    const response = await updateSession(request);

    expect(response.status).toBe(200);
  });
});
