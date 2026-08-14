import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the product heading and calculator", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Clear inputs\.\s*Reliable answers\./);
    expect(screen.getByRole("heading", { name: "Make it count." })).toBeVisible();
    expect(screen.getByRole("button", { name: /^calculate/i })).toBeEnabled();
  });
});
