import type { APIErrorPayload, CalculationResult, Operation } from "../types/calculator";

const configuredBaseURL = import.meta.env.VITE_API_BASE_URL?.trim() ?? "";
const API_BASE_URL = configuredBaseURL.replace(/\/$/, "");

/** Error enriched with transport details that are useful to the UI and logs. */
export class CalculatorAPIError extends Error {
  readonly code: string;
  readonly status: number;
  readonly requestID: string | null;

  constructor(message: string, code: string, status: number, requestID: string | null = null) {
    super(message);
    this.name = "CalculatorAPIError";
    this.code = code;
    this.status = status;
    this.requestID = requestID;
  }
}

/**
 * Sends one calculation request and validates the response at runtime.
 * Abort errors are preserved so callers can distinguish cancellation from a
 * network failure.
 */
export async function calculate(
  operation: Operation,
  operands: number[],
  signal?: AbortSignal,
): Promise<CalculationResult> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/v1/calculate/${operation}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operands }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new CalculatorAPIError(
      "Unable to reach the calculator service. Check that the backend is running.",
      "NETWORK_ERROR",
      0,
    );
  }

  const requestID = response.headers.get("X-Request-ID");
  const payload = await readJSON(response, requestID);

  if (!response.ok) {
    if (isAPIErrorPayload(payload)) {
      throw new CalculatorAPIError(payload.error.message, payload.error.code, response.status, requestID);
    }

    throw new CalculatorAPIError("The calculator service returned an error.", "API_ERROR", response.status, requestID);
  }

  if (!isCalculationResult(payload) || payload.operation !== operation) {
    throw new CalculatorAPIError(
      "The calculator service returned an invalid response.",
      "INVALID_RESPONSE",
      response.status,
      requestID,
    );
  }

  return payload;
}

async function readJSON(response: Response, requestID: string | null): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new CalculatorAPIError(
      "The calculator service returned an invalid response.",
      "INVALID_RESPONSE",
      response.status,
      requestID,
    );
  }
}

// API responses cross a trust boundary, so TypeScript types are backed by
// runtime checks before data reaches application state.
function isAPIErrorPayload(value: unknown): value is APIErrorPayload {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }

  const error = value.error;
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    "message" in error &&
    typeof error.message === "string"
  );
}

function isCalculationResult(value: unknown): value is CalculationResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "operation" in value &&
    typeof value.operation === "string" &&
    "result" in value &&
    typeof value.result === "number" &&
    Number.isFinite(value.result)
  );
}
