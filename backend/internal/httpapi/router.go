// Package httpapi exposes the calculator domain through a JSON REST API.
package httpapi

import (
	"io"
	"log"
	"net/http"

	"calculator/backend/internal/calculator"
)

// DefaultMaxBodyBytes limits calculation requests to 8 KiB. A calculator payload
// should remain small, so larger bodies are treated as malformed requests.
const DefaultMaxBodyBytes int64 = 8 * 1024

// Config contains the HTTP adapter's runtime dependencies and limits.
type Config struct {
	AllowedOrigin string
	MaxBodyBytes  int64
	Logger        *log.Logger
	Calculate     CalculateFunc
}

// NewRouter creates the complete API handler. Middleware is wrapped so request
// identifiers are available to logging and recovery handlers for every route.
func NewRouter(config Config) http.Handler {
	if config.Logger == nil {
		config.Logger = log.New(io.Discard, "", 0)
	}
	if config.Calculate == nil {
		config.Calculate = calculator.Calculate
	}
	if config.MaxBodyBytes <= 0 {
		config.MaxBodyBytes = DefaultMaxBodyBytes
	}

	handler := newHandler(config.Calculate, config.Logger, config.MaxBodyBytes)
	mux := http.NewServeMux()
	mux.HandleFunc("/health", methodOnly(http.MethodGet, handler.health))
	mux.HandleFunc(calculatePathPrefix, methodOnly(http.MethodPost, handler.calculateOperation))
	mux.HandleFunc("/api/v1/calculate", notFound)
	mux.HandleFunc("/", notFound)

	var router http.Handler = mux
	router = withRecovery(config.Logger, router)
	router = withCORS(config.AllowedOrigin, router)
	router = withLogging(config.Logger, router)
	router = withRequestID(router)

	return router
}

func methodOnly(method string, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != method {
			w.Header().Set("Allow", method)
			writeError(w, http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED", "the HTTP method is not allowed")
			return
		}

		next(w, r)
	}
}

func notFound(w http.ResponseWriter, _ *http.Request) {
	writeError(w, http.StatusNotFound, "NOT_FOUND", "the requested resource was not found")
}
