import { useCallback, useEffect, useRef, useState } from "react";
import { calculate, CalculatorAPIError } from "../services/calculatorApi";
import type { CalculationResult, Operation } from "../types/calculator";

interface CalculatorState {
  result: CalculationResult | null;
  error: string | null;
  requestID: string | null;
  isLoading: boolean;
}

const initialState: CalculatorState = {
  result: null,
  error: null,
  requestID: null,
  isLoading: false,
};

/**
 * Owns the lifecycle of calculation requests. Starting a new request or
 * resetting the form cancels stale work so an older response cannot replace the
 * latest calculator state.
 */
export function useCalculator() {
  const [state, setState] = useState<CalculatorState>(initialState);
  const activeRequest = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setState(initialState);
  }, []);

  const runCalculation = useCallback(async (operation: Operation, operands: number[]) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setState({ result: null, error: null, requestID: null, isLoading: true });

    try {
      const result = await calculate(operation, operands, controller.signal);
      if (!controller.signal.aborted) {
        setState({ result, error: null, requestID: null, isLoading: false });
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      if (error instanceof CalculatorAPIError) {
        setState({ result: null, error: error.message, requestID: error.requestID, isLoading: false });
      } else {
        setState({
          result: null,
          error: "An unexpected error occurred. Please try again.",
          requestID: null,
          isLoading: false,
        });
      }
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
      }
    }
  }, []);

  useEffect(() => () => activeRequest.current?.abort(), []);

  return { ...state, runCalculation, reset };
}
