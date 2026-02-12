import { describe, it, expect } from "vitest";
import { render, screen } from "@/__tests__/helpers/render";
import { Input } from "@/components/ui/input";

describe("Input", () => {
  it("renders with a label", () => {
    render(<Input id="email" label="Email" />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("renders without a label", () => {
    render(<Input id="email" placeholder="Enter email" />);
    expect(screen.getByPlaceholderText("Enter email")).toBeInTheDocument();
  });

  it("displays error message", () => {
    render(<Input id="email" label="Email" error="Invalid email" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email");
  });

  it("sets aria-invalid when error is present", () => {
    render(<Input id="email" label="Email" error="Required" />);
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("applies error border styles when error is present", () => {
    render(<Input id="email" label="Email" error="Error" />);
    const input = screen.getByLabelText("Email");
    expect(input.className).toContain("border-error");
  });

  it("does not show error styles when no error", () => {
    render(<Input id="email" label="Email" />);
    const input = screen.getByLabelText("Email");
    expect(input.className).not.toContain("border-error");
  });
});
