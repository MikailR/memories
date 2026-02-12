import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "@/components/ui/toast";

// Helper component that triggers toasts
function ToastTrigger({
  message,
  type,
}: {
  message: string;
  type?: "success" | "error" | "info";
}) {
  const { toast } = useToast();
  return <button onClick={() => toast(message, type)}>Show Toast</button>;
}

function renderWithToast(message: string, type?: "success" | "error" | "info") {
  return render(
    <ToastProvider>
      <ToastTrigger message={message} type={type} />
    </ToastProvider>
  );
}

describe("Toast", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn().mockReturnValue("toast-id-1"),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a toast when triggered", async () => {
    const user = userEvent.setup();
    renderWithToast("Memory saved!");

    await user.click(screen.getByRole("button", { name: /show toast/i }));

    expect(screen.getByText("Memory saved!")).toBeInTheDocument();
  });

  it("auto-dismisses after 3 seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithToast("Memory saved!");

    await user.click(screen.getByRole("button", { name: /show toast/i }));
    expect(screen.getByText("Memory saved!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByText("Memory saved!")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("can be manually dismissed", async () => {
    const user = userEvent.setup();
    renderWithToast("Memory saved!");

    await user.click(screen.getByRole("button", { name: /show toast/i }));
    expect(screen.getByText("Memory saved!")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(screen.queryByText("Memory saved!")).not.toBeInTheDocument();
  });

  it("renders success type with checkmark icon", async () => {
    const user = userEvent.setup();
    renderWithToast("Created!", "success");

    await user.click(screen.getByRole("button", { name: /show toast/i }));
    expect(screen.getByText("Created!")).toBeInTheDocument();
    expect(screen.getByText("\u2713")).toBeInTheDocument();
  });

  it("renders error type with X icon", async () => {
    const user = userEvent.setup();
    renderWithToast("Failed!", "error");

    await user.click(screen.getByRole("button", { name: /show toast/i }));
    expect(screen.getByText("Failed!")).toBeInTheDocument();
    expect(screen.getByText("\u2717")).toBeInTheDocument();
  });

  it("throws when useToast is used outside provider", () => {
    function BadComponent() {
      useToast();
      return null;
    }

    expect(() => render(<BadComponent />)).toThrow(
      "useToast must be used within ToastProvider"
    );
  });
});
