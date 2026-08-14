import { afterEach, describe, expect, it, vi } from "vitest";
import { calculate, CalculatorAPIError } from "./calculatorApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("calculate", () => {
  it("calls the selected operation and returns a typed result", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ operation: "add", result: 15 }, 200, { "X-Request-ID": "request-1" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(calculate("add", [10, 5])).resolves.toEqual({ operation: "add", result: 15 });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/calculate/add",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operands: [10, 5] }),
      }),
    );
  });

  it("maps a structured API error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          { error: { code: "DIVISION_BY_ZERO", message: "cannot divide by zero" } },
          422,
          { "X-Request-ID": "request-2" },
        ),
      ),
    );

    const error = await calculate("divide", [10, 0]).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(CalculatorAPIError);
    expect(error).toMatchObject({
      message: "cannot divide by zero",
      code: "DIVISION_BY_ZERO",
      status: 422,
      requestID: "request-2",
    });
  });

  it("uses a safe fallback for an unstructured API error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ problem: true }, 500)));

    await expect(calculate("add", [1, 2])).rejects.toMatchObject({
      code: "API_ERROR",
      status: 500,
    });
  });

  it("rejects a successful response with an invalid shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ result: "three" }, 200)));

    await expect(calculate("add", [1, 2])).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects a response for a different operation", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ operation: "subtract", result: 3 }, 200)));

    await expect(calculate("add", [1, 2])).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects a response that is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not json", { status: 200 })));

    await expect(calculate("add", [1, 2])).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("provides a useful network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    await expect(calculate("add", [1, 2])).rejects.toMatchObject({
      code: "NETWORK_ERROR",
      status: 0,
    });
  });

  it("preserves request cancellation", async () => {
    const abortError = new DOMException("aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    await expect(calculate("add", [1, 2])).rejects.toBe(abortError);
  });
});

function jsonResponse(body: unknown, status: number, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}
