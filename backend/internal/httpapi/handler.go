package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"mime"
	"net/http"
	"strings"

	"calculator/backend/internal/calculator"
)

const calculatePathPrefix = "/api/v1/calculate/"

// CalculateFunc lets the transport layer depend on the domain behavior while
// remaining easy to isolate in tests.
type CalculateFunc func(calculator.Operation, []float64) (float64, error)

type handler struct {
	calculate    CalculateFunc
	logger       *log.Logger
	maxBodyBytes int64
}

func newHandler(calculate CalculateFunc, logger *log.Logger, maxBodyBytes int64) *handler {
	return &handler{
		calculate:    calculate,
		logger:       logger,
		maxBodyBytes: maxBodyBytes,
	}
}

func (h *handler) health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, healthResponse{Status: "ok"})
}

func (h *handler) calculateOperation(w http.ResponseWriter, r *http.Request) {
	operation, validPath := operationFromPath(r.URL.Path)
	if !validPath {
		writeError(w, http.StatusNotFound, "NOT_FOUND", "the requested resource was not found")
		return
	}

	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		writeError(
			w,
			http.StatusUnsupportedMediaType,
			"UNSUPPORTED_MEDIA_TYPE",
			"Content-Type must be application/json",
		)
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, h.maxBodyBytes)

	var request calculateRequest
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(&request); err != nil {
		h.writeDecodeError(w, err)
		return
	}

	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		if err == nil {
			writeError(w, http.StatusBadRequest, "INVALID_JSON", "request body must contain one JSON object")
			return
		}

		h.writeDecodeError(w, err)
		return
	}

	result, err := h.calculate(calculator.Operation(operation), request.Operands)
	if err != nil {
		h.writeCalculationError(w, r, err)
		return
	}

	writeJSON(w, http.StatusOK, calculateResponse{
		Operation: operation,
		Result:    result,
	})
}

func (h *handler) writeDecodeError(w http.ResponseWriter, err error) {
	var maxBytesError *http.MaxBytesError
	if errors.As(err, &maxBytesError) {
		writeError(w, http.StatusRequestEntityTooLarge, "REQUEST_TOO_LARGE", "request body is too large")
		return
	}

	writeError(w, http.StatusBadRequest, "INVALID_JSON", "request body must be a valid JSON object")
}

func (h *handler) writeCalculationError(w http.ResponseWriter, r *http.Request, err error) {
	var calculationError *calculator.CalculationError
	if !errors.As(err, &calculationError) {
		h.logger.Printf("unexpected calculation error request_id=%s error=%v", requestIDFromRequest(r), err)
		writeError(w, http.StatusInternalServerError, "INTERNAL_ERROR", "an unexpected error occurred")
		return
	}

	status := http.StatusUnprocessableEntity
	switch calculationError.Code {
	case calculator.ErrorCodeUnknownOperation:
		status = http.StatusNotFound
	case calculator.ErrorCodeInvalidOperandCount, calculator.ErrorCodeNonFiniteOperand:
		status = http.StatusBadRequest
	}

	writeError(w, status, string(calculationError.Code), calculationError.Message)
}

func operationFromPath(path string) (string, bool) {
	operation := strings.TrimPrefix(path, calculatePathPrefix)
	if operation == path || operation == "" || strings.Contains(operation, "/") {
		return "", false
	}

	return operation, true
}
