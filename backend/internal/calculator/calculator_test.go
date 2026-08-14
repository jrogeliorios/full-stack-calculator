package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculateSuccessfulOperations(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name       string
		operation  Operation
		operands   []float64
		wantResult float64
	}{
		{name: "adds numbers", operation: OperationAdd, operands: []float64{10, 5}, wantResult: 15},
		{name: "subtracts numbers", operation: OperationSubtract, operands: []float64{10, 5}, wantResult: 5},
		{name: "multiplies decimals", operation: OperationMultiply, operands: []float64{-4, 2.5}, wantResult: -10},
		{name: "divides numbers", operation: OperationDivide, operands: []float64{7.5, 2.5}, wantResult: 3},
		{name: "raises to a power", operation: OperationPower, operands: []float64{2, 3}, wantResult: 8},
		{name: "calculates a square root", operation: OperationSquareRoot, operands: []float64{81}, wantResult: 9},
		{name: "calculates a percentage", operation: OperationPercentage, operands: []float64{200, 15}, wantResult: 30},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()

			result, err := Calculate(tt.operation, tt.operands)
			if err != nil {
				t.Fatalf("Calculate() returned an unexpected error: %v", err)
			}

			if math.Abs(result-tt.wantResult) > 1e-12 {
				t.Errorf("Calculate() result = %v, want %v", result, tt.wantResult)
			}
		})
	}
}

func TestCalculateValidationErrors(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name      string
		operation Operation
		operands  []float64
		wantCode  ErrorCode
	}{
		{
			name:      "rejects an unknown operation",
			operation: Operation("modulo"),
			operands:  []float64{10, 2},
			wantCode:  ErrorCodeUnknownOperation,
		},
		{
			name:      "rejects too few operands",
			operation: OperationAdd,
			operands:  []float64{10},
			wantCode:  ErrorCodeInvalidOperandCount,
		},
		{
			name:      "rejects too many operands",
			operation: OperationSquareRoot,
			operands:  []float64{9, 3},
			wantCode:  ErrorCodeInvalidOperandCount,
		},
		{
			name:      "rejects division by positive zero",
			operation: OperationDivide,
			operands:  []float64{10, 0},
			wantCode:  ErrorCodeDivisionByZero,
		},
		{
			name:      "rejects division by negative zero",
			operation: OperationDivide,
			operands:  []float64{10, math.Copysign(0, -1)},
			wantCode:  ErrorCodeDivisionByZero,
		},
		{
			name:      "rejects a negative square root",
			operation: OperationSquareRoot,
			operands:  []float64{-1},
			wantCode:  ErrorCodeNegativeSquareRoot,
		},
		{
			name:      "rejects NaN operands",
			operation: OperationAdd,
			operands:  []float64{math.NaN(), 1},
			wantCode:  ErrorCodeNonFiniteOperand,
		},
		{
			name:      "rejects infinite operands",
			operation: OperationMultiply,
			operands:  []float64{math.Inf(1), 2},
			wantCode:  ErrorCodeNonFiniteOperand,
		},
		{
			name:      "rejects an infinite result",
			operation: OperationMultiply,
			operands:  []float64{math.MaxFloat64, 2},
			wantCode:  ErrorCodeNonFiniteResult,
		},
		{
			name:      "rejects an undefined power",
			operation: OperationPower,
			operands:  []float64{-1, 0.5},
			wantCode:  ErrorCodeNonFiniteResult,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()

			_, err := Calculate(tt.operation, tt.operands)
			if err == nil {
				t.Fatal("Calculate() error = nil, want a validation error")
			}

			var calculationErr *CalculationError
			if !errors.As(err, &calculationErr) {
				t.Fatalf("Calculate() error type = %T, want *CalculationError", err)
			}

			if calculationErr.Code != tt.wantCode {
				t.Errorf("Calculate() error code = %q, want %q", calculationErr.Code, tt.wantCode)
			}

			if err.Error() == "" {
				t.Error("Calculate() error message is empty, want a user-facing message")
			}
		})
	}
}

func TestCalculateNormalizesNegativeZero(t *testing.T) {
	t.Parallel()

	result, err := Calculate(OperationMultiply, []float64{-1, 0})
	if err != nil {
		t.Fatalf("Calculate() returned an unexpected error: %v", err)
	}

	if math.Signbit(result) {
		t.Errorf("Calculate() returned negative zero, want positive zero")
	}
}
