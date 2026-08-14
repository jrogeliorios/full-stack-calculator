package calculator

import "fmt"

// ErrorCode identifies a calculation failure without coupling the domain layer
// to an HTTP status code or response format.
type ErrorCode string

const (
	ErrorCodeUnknownOperation    ErrorCode = "UNKNOWN_OPERATION"
	ErrorCodeInvalidOperandCount ErrorCode = "INVALID_OPERAND_COUNT"
	ErrorCodeDivisionByZero      ErrorCode = "DIVISION_BY_ZERO"
	ErrorCodeNegativeSquareRoot  ErrorCode = "NEGATIVE_SQUARE_ROOT"
	ErrorCodeNonFiniteOperand    ErrorCode = "NON_FINITE_OPERAND"
	ErrorCodeNonFiniteResult     ErrorCode = "NON_FINITE_RESULT"
)

// CalculationError is a safe, user-facing domain error.
type CalculationError struct {
	Code    ErrorCode
	Message string
}

func (e *CalculationError) Error() string {
	return e.Message
}

func unknownOperationError(operation Operation) *CalculationError {
	return &CalculationError{
		Code:    ErrorCodeUnknownOperation,
		Message: fmt.Sprintf("operation %q is not supported", operation),
	}
}

func invalidOperandCountError(operation Operation, expected, actual int) *CalculationError {
	return &CalculationError{
		Code: ErrorCodeInvalidOperandCount,
		Message: fmt.Sprintf(
			"operation %q expects %d operand(s), received %d",
			operation,
			expected,
			actual,
		),
	}
}

func calculationError(code ErrorCode, message string) *CalculationError {
	return &CalculationError{Code: code, Message: message}
}
