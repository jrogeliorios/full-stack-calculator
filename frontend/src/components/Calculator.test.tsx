import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CalculatorAPIError, calculate } from "../services/calculatorApi";
import { Calculator } from "./Calculator";

vi.mock("../services/calculatorApi", async (importOriginal) => {
  const original = await importOriginal<typeof import("../services/calculatorApi")>();
  return { ...original, calculate: vi.fn() };
});

const calculateMock = vi.mocked(calculate);

beforeEach(() => {
  calculateMock.mockReset();
});

describe("Calculator", () => {
  it("submits a binary operation and displays the API result", async () => {
    const user = userEvent.setup();
    calculateMock.mockResolvedValue({ operation: "multiply", result: 42 });
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: /multiply/i }));
    await user.type(screen.getByLabelText("First number"), "6");
    await user.type(screen.getByLabelText("Second number"), "7");
    await user.click(screen.getByRole("button", { name: /run operation/i }));

    await waitFor(() => expect(calculateMock).toHaveBeenCalledWith("multiply", [6, 7], expect.any(AbortSignal)));
    expect(await screen.findByLabelText("Calculation result: 42")).toHaveTextContent("42");
  });

  it("validates fields before calling the API", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: /run operation/i }));

    expect(await screen.findByText("First number is required.")).toBeVisible();
    expect(screen.getByText("Second number is required.")).toBeVisible();
    expect(calculateMock).not.toHaveBeenCalled();
  });

  it("uses one input for square root", async () => {
    const user = userEvent.setup();
    calculateMock.mockResolvedValue({ operation: "square-root", result: 9 });
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: /square root/i }));
    expect(screen.queryByLabelText("Second number")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("First number"), "81");
    await user.click(screen.getByRole("button", { name: /run operation/i }));

    await waitFor(() => expect(calculateMock).toHaveBeenCalledWith("square-root", [81], expect.any(AbortSignal)));
  });

  it("shows API errors and their request ID", async () => {
    const user = userEvent.setup();
    calculateMock.mockRejectedValue(
      new CalculatorAPIError("cannot divide by zero", "DIVISION_BY_ZERO", 422, "request-42"),
    );
    render(<Calculator />);

    await user.click(screen.getByRole("button", { name: /divide/i }));
    await user.type(screen.getByLabelText("First number"), "10");
    await user.type(screen.getByLabelText("Second number"), "2");
    await user.click(screen.getByRole("button", { name: /run operation/i }));

    expect(await screen.findByText("cannot divide by zero")).toBeVisible();
    expect(screen.getByText("Request ID: request-42")).toBeVisible();
  });

  it("clears operands and the previous result", async () => {
    const user = userEvent.setup();
    calculateMock.mockResolvedValue({ operation: "add", result: 3 });
    render(<Calculator />);

    await user.type(screen.getByLabelText("First number"), "1");
    await user.type(screen.getByLabelText("Second number"), "2");
    await user.click(screen.getByRole("button", { name: /run operation/i }));
    expect(await screen.findByLabelText("Calculation result: 3")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("First number")).toHaveValue("");
    expect(screen.getByLabelText("Second number")).toHaveValue("");
    expect(screen.getByText("No value registered")).toBeVisible();
  });
});
