// Package calculator contains the application's arithmetic domain logic.
package calculator

import "math"

// Operation is a supported calculator operation.
type Operation string

// Supported operation identifiers match the final segment used by the REST API.
// Binary operations consume operands in expression order; square root is unary.
const (
	OperationAdd        Operation = "add"
	OperationSubtract   Operation = "subtract"
	OperationMultiply   Operation = "multiply"
	OperationDivide     Operation = "divide"
	OperationPower      Operation = "power"
	OperationSquareRoot Operation = "square-root"
	OperationPercentage Operation = "percentage"
)

var operationOperandCounts = map[Operation]int{
	OperationAdd:        2,
	OperationSubtract:   2,
	OperationMultiply:   2,
	OperationDivide:     2,
	OperationPower:      2,
	OperationSquareRoot: 1,
	OperationPercentage: 2,
}

// Calculate validates the operand count and numeric range before performing the
// requested operation. Percentage calculates operands[1] percent of operands[0].
// Results that cannot be represented as finite JSON numbers are rejected.
func Calculate(operation Operation, operands []float64) (float64, error) {
	expectedOperands, supported := operationOperandCounts[operation]
	if !supported {
		return 0, unknownOperationError(operation)
	}

	if len(operands) != expectedOperands {
		return 0, invalidOperandCountError(operation, expectedOperands, len(operands))
	}

	for _, operand := range operands {
		if math.IsNaN(operand) || math.IsInf(operand, 0) {
			return 0, calculationError(
				ErrorCodeNonFiniteOperand,
				"operands must be finite numbers",
			)
		}
	}

	var result float64

	switch operation {
	case OperationAdd:
		result = operands[0] + operands[1]
	case OperationSubtract:
		result = operands[0] - operands[1]
	case OperationMultiply:
		result = operands[0] * operands[1]
	case OperationDivide:
		if operands[1] == 0 {
			return 0, calculationError(
				ErrorCodeDivisionByZero,
				"cannot divide by zero",
			)
		}
		result = operands[0] / operands[1]
	case OperationPower:
		result = math.Pow(operands[0], operands[1])
	case OperationSquareRoot:
		if operands[0] < 0 {
			return 0, calculationError(
				ErrorCodeNegativeSquareRoot,
				"cannot calculate the square root of a negative number",
			)
		}
		result = math.Sqrt(operands[0])
	case OperationPercentage:
		result = operands[0] * operands[1] / 100
	}

	if math.IsNaN(result) || math.IsInf(result, 0) {
		return 0, calculationError(
			ErrorCodeNonFiniteResult,
			"the calculation result is outside the supported numeric range",
		)
	}

	// Avoid exposing a surprising negative zero in JSON responses.
	if result == 0 {
		return 0, nil
	}

	return result, nil
}
