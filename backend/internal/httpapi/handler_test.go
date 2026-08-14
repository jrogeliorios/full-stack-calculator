package httpapi

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"log"
	"math"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"calculator/backend/internal/calculator"
)

func TestCalculateEndpoints(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name       string
		operation  string
		body       string
		wantResult float64
	}{
		{name: "addition", operation: "add", body: `{"operands":[10,5]}`, wantResult: 15},
		{name: "subtraction", operation: "subtract", body: `{"operands":[10,5]}`, wantResult: 5},
		{name: "multiplication", operation: "multiply", body: `{"operands":[-4,2.5]}`, wantResult: -10},
		{name: "division", operation: "divide", body: `{"operands":[7.5,2.5]}`, wantResult: 3},
		{name: "power", operation: "power", body: `{"operands":[2,3]}`, wantResult: 8},
		{name: "square root", operation: "square-root", body: `{"operands":[81]}`, wantResult: 9},
		{name: "percentage", operation: "percentage", body: `{"operands":[200,15]}`, wantResult: 30},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()

			response := performRequest(
				NewRouter(Config{}),
				http.MethodPost,
				calculatePathPrefix+tt.operation,
				tt.body,
				"application/json; charset=utf-8",
			)

			if response.Code != http.StatusOK {
				t.Fatalf("status = %d, want %d; body = %s", response.Code, http.StatusOK, response.Body.String())
			}

			var payload calculateResponse
			decodeResponse(t, response, &payload)

			if payload.Operation != tt.operation {
				t.Errorf("operation = %q, want %q", payload.Operation, tt.operation)
			}
			if math.Abs(payload.Result-tt.wantResult) > 1e-12 {
				t.Errorf("result = %v, want %v", payload.Result, tt.wantResult)
			}
			if contentType := response.Header().Get("Content-Type"); contentType != "application/json; charset=utf-8" {
				t.Errorf("Content-Type = %q, want application/json; charset=utf-8", contentType)
			}
			if response.Header().Get("X-Request-ID") == "" {
				t.Error("X-Request-ID is empty")
			}
		})
	}
}

func TestHealthEndpoint(t *testing.T) {
	t.Parallel()

	response := performRequest(NewRouter(Config{}), http.MethodGet, "/health", "", "")
	if response.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", response.Code, http.StatusOK)
	}

	var payload healthResponse
	decodeResponse(t, response, &payload)
	if payload.Status != "ok" {
		t.Errorf("health status = %q, want ok", payload.Status)
	}
}

func TestAPIErrorResponses(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name        string
		method      string
		path        string
		contentType string
		body        string
		wantStatus  int
		wantCode    string
		wantAllow   string
	}{
		{
			name:        "malformed JSON",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add",
			contentType: "application/json",
			body:        `{"operands":[1,`,
			wantStatus:  http.StatusBadRequest,
			wantCode:    "INVALID_JSON",
		},
		{
			name:        "unknown JSON field",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add",
			contentType: "application/json",
			body:        `{"operands":[1,2],"extra":true}`,
			wantStatus:  http.StatusBadRequest,
			wantCode:    "INVALID_JSON",
		},
		{
			name:        "multiple JSON objects",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add",
			contentType: "application/json",
			body:        `{"operands":[1,2]} {}`,
			wantStatus:  http.StatusBadRequest,
			wantCode:    "INVALID_JSON",
		},
		{
			name:       "missing Content-Type",
			method:     http.MethodPost,
			path:       calculatePathPrefix + "add",
			body:       `{"operands":[1,2]}`,
			wantStatus: http.StatusUnsupportedMediaType,
			wantCode:   "UNSUPPORTED_MEDIA_TYPE",
		},
		{
			name:        "unsupported Content-Type",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add",
			contentType: "text/plain",
			body:        `{"operands":[1,2]}`,
			wantStatus:  http.StatusUnsupportedMediaType,
			wantCode:    "UNSUPPORTED_MEDIA_TYPE",
		},
		{
			name:        "incorrect operand count",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add",
			contentType: "application/json",
			body:        `{"operands":[1]}`,
			wantStatus:  http.StatusBadRequest,
			wantCode:    "INVALID_OPERAND_COUNT",
		},
		{
			name:        "division by zero",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "divide",
			contentType: "application/json",
			body:        `{"operands":[10,0]}`,
			wantStatus:  http.StatusUnprocessableEntity,
			wantCode:    "DIVISION_BY_ZERO",
		},
		{
			name:        "negative square root",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "square-root",
			contentType: "application/json",
			body:        `{"operands":[-1]}`,
			wantStatus:  http.StatusUnprocessableEntity,
			wantCode:    "NEGATIVE_SQUARE_ROOT",
		},
		{
			name:        "non-finite calculation result",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "multiply",
			contentType: "application/json",
			body:        `{"operands":[1e308,2]}`,
			wantStatus:  http.StatusUnprocessableEntity,
			wantCode:    "NON_FINITE_RESULT",
		},
		{
			name:        "unknown operation",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "modulo",
			contentType: "application/json",
			body:        `{"operands":[10,2]}`,
			wantStatus:  http.StatusNotFound,
			wantCode:    "UNKNOWN_OPERATION",
		},
		{
			name:        "malformed operation path",
			method:      http.MethodPost,
			path:        calculatePathPrefix + "add/extra",
			contentType: "application/json",
			body:        `{"operands":[10,2]}`,
			wantStatus:  http.StatusNotFound,
			wantCode:    "NOT_FOUND",
		},
		{
			name:       "unknown route",
			method:     http.MethodGet,
			path:       "/missing",
			wantStatus: http.StatusNotFound,
			wantCode:   "NOT_FOUND",
		},
		{
			name:       "missing operation route",
			method:     http.MethodPost,
			path:       "/api/v1/calculate",
			wantStatus: http.StatusNotFound,
			wantCode:   "NOT_FOUND",
		},
		{
			name:       "unsupported method",
			method:     http.MethodGet,
			path:       calculatePathPrefix + "add",
			wantStatus: http.StatusMethodNotAllowed,
			wantCode:   "METHOD_NOT_ALLOWED",
			wantAllow:  http.MethodPost,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()

			response := performRequest(
				NewRouter(Config{}),
				tt.method,
				tt.path,
				tt.body,
				tt.contentType,
			)

			assertAPIError(t, response, tt.wantStatus, tt.wantCode)
			if allow := response.Header().Get("Allow"); allow != tt.wantAllow {
				t.Errorf("Allow = %q, want %q", allow, tt.wantAllow)
			}
		})
	}
}

func TestRequestBodyLimit(t *testing.T) {
	t.Parallel()

	router := NewRouter(Config{MaxBodyBytes: 16})
	response := performRequest(
		router,
		http.MethodPost,
		calculatePathPrefix+"add",
		`{"operands":[100,200]}`,
		"application/json",
	)

	assertAPIError(t, response, http.StatusRequestEntityTooLarge, "REQUEST_TOO_LARGE")
}

func TestUnexpectedCalculationError(t *testing.T) {
	t.Parallel()

	var logs bytes.Buffer
	router := NewRouter(Config{
		Logger: log.New(&logs, "", 0),
		Calculate: func(calculator.Operation, []float64) (float64, error) {
			return 0, errors.New("database is on fire")
		},
	})

	response := performRequest(
		router,
		http.MethodPost,
		calculatePathPrefix+"add",
		`{"operands":[1,2]}`,
		"application/json",
	)

	assertAPIError(t, response, http.StatusInternalServerError, "INTERNAL_ERROR")
	if !strings.Contains(logs.String(), "unexpected calculation error") {
		t.Errorf("logs = %q, want unexpected calculation error entry", logs.String())
	}
}

func TestRecoveryMiddleware(t *testing.T) {
	t.Parallel()

	var logs bytes.Buffer
	router := NewRouter(Config{
		Logger: log.New(&logs, "", 0),
		Calculate: func(calculator.Operation, []float64) (float64, error) {
			panic("simulated panic")
		},
	})

	response := performRequest(
		router,
		http.MethodPost,
		calculatePathPrefix+"add",
		`{"operands":[1,2]}`,
		"application/json",
	)

	assertAPIError(t, response, http.StatusInternalServerError, "INTERNAL_ERROR")
	if !strings.Contains(logs.String(), "recovered panic") {
		t.Errorf("logs = %q, want recovered panic entry", logs.String())
	}
}

func TestCORSMiddleware(t *testing.T) {
	t.Parallel()

	router := NewRouter(Config{AllowedOrigin: "http://localhost:5173"})
	request := httptest.NewRequest(http.MethodOptions, calculatePathPrefix+"add", nil)
	request.Header.Set("Origin", "http://localhost:5173")
	response := httptest.NewRecorder()

	router.ServeHTTP(response, request)

	if response.Code != http.StatusNoContent {
		t.Errorf("status = %d, want %d", response.Code, http.StatusNoContent)
	}
	if origin := response.Header().Get("Access-Control-Allow-Origin"); origin != "http://localhost:5173" {
		t.Errorf("Access-Control-Allow-Origin = %q, want http://localhost:5173", origin)
	}
	if methods := response.Header().Get("Access-Control-Allow-Methods"); !strings.Contains(methods, http.MethodPost) {
		t.Errorf("Access-Control-Allow-Methods = %q, want POST", methods)
	}
}

func TestLoggingAndRequestIDs(t *testing.T) {
	t.Parallel()

	var logs bytes.Buffer
	router := NewRouter(Config{Logger: log.New(&logs, "", 0)})
	first := performRequest(router, http.MethodGet, "/health", "", "")
	second := performRequest(router, http.MethodGet, "/health", "", "")

	firstID := first.Header().Get("X-Request-ID")
	secondID := second.Header().Get("X-Request-ID")
	if firstID == "" || secondID == "" {
		t.Fatal("request ID is empty")
	}
	if firstID == secondID {
		t.Errorf("request IDs are equal: %q", firstID)
	}

	logOutput := logs.String()
	for _, expected := range []string{"method=GET", "path=/health", "status=200", "request_id=" + firstID} {
		if !strings.Contains(logOutput, expected) {
			t.Errorf("logs = %q, want substring %q", logOutput, expected)
		}
	}
}

func performRequest(router http.Handler, method, path, body, contentType string) *httptest.ResponseRecorder {
	request := httptest.NewRequest(method, path, strings.NewReader(body))
	if contentType != "" {
		request.Header.Set("Content-Type", contentType)
	}

	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)
	return response
}

func decodeResponse(t *testing.T, response *httptest.ResponseRecorder, destination any) {
	t.Helper()

	if err := json.NewDecoder(response.Body).Decode(destination); err != nil {
		t.Fatalf("decode response: %v; body = %s", err, response.Body.String())
	}

	if _, err := io.Copy(io.Discard, response.Body); err != nil {
		t.Fatalf("consume response: %v", err)
	}
}

func assertAPIError(t *testing.T, response *httptest.ResponseRecorder, wantStatus int, wantCode string) {
	t.Helper()

	if response.Code != wantStatus {
		t.Fatalf("status = %d, want %d; body = %s", response.Code, wantStatus, response.Body.String())
	}

	var payload errorResponse
	decodeResponse(t, response, &payload)
	if payload.Error.Code != wantCode {
		t.Errorf("error code = %q, want %q", payload.Error.Code, wantCode)
	}
	if payload.Error.Message == "" {
		t.Error("error message is empty")
	}
}
