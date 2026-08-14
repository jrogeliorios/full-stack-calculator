import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the product heading and calculator", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /An arithmetic instrument\s*for the browser\./,
    );
    expect(screen.getByRole("heading", { name: "Operator console" })).toBeVisible();
    expect(screen.getByRole("button", { name: /run operation/i })).toBeEnabled();
  });
});
