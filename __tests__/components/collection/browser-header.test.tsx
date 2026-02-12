import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import userEvent from "@testing-library/user-event";
import { BrowserHeader } from "@/components/collection/browser-header";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));

describe("BrowserHeader", () => {
  const defaultProps = {
    collectionId: "col-1",
    title: "Summer 2024",
    shareToken: null,
    onShare: vi.fn(),
  };

  it("renders collection title", () => {
    render(<BrowserHeader {...defaultProps} />);

    expect(
      screen.getByRole("heading", { name: /summer 2024/i })
    ).toBeInTheDocument();
  });

  it("renders back link to collections", () => {
    render(<BrowserHeader {...defaultProps} />);

    const backLink = screen.getByRole("link", { name: /back/i });
    expect(backLink).toHaveAttribute("href", "/collections");
  });

  it("renders new memory link", () => {
    render(<BrowserHeader {...defaultProps} />);

    const newMemoryLink = screen.getByRole("link", { name: /new memory/i });
    expect(newMemoryLink).toHaveAttribute("href", "/collections/col-1/new");
  });

  it("renders share button and calls onShare", async () => {
    const user = userEvent.setup();
    const onShare = vi.fn();
    render(<BrowserHeader {...defaultProps} onShare={onShare} />);

    const shareButton = screen.getByRole("button", { name: /share/i });
    await user.click(shareButton);

    expect(onShare).toHaveBeenCalledOnce();
  });
});
