package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"calculator/backend/internal/httpapi"
)

const (
	defaultPort          = "8080"
	defaultAllowedOrigin = "http://localhost:5173"
)

func main() {
	logger := log.New(os.Stdout, "", log.Ldate|log.Ltime|log.LUTC)
	port := environmentOrDefault("PORT", defaultPort)
	allowedOrigin := environmentOrDefault("ALLOWED_ORIGIN", defaultAllowedOrigin)

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           httpapi.NewRouter(httpapi.Config{AllowedOrigin: allowedOrigin, Logger: logger}),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
		ErrorLog:          logger,
	}

	shutdownContext, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	serverErrors := make(chan error, 1)
	go func() {
		logger.Printf("calculator API listening on http://localhost:%s", port)
		serverErrors <- server.ListenAndServe()
	}()

	select {
	case err := <-serverErrors:
		if !errors.Is(err, http.ErrServerClosed) {
			logger.Fatalf("server failed: %v", err)
		}
	case <-shutdownContext.Done():
		logger.Print("shutting down calculator API")
	}

	timeoutContext, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(timeoutContext); err != nil {
		logger.Printf("graceful shutdown failed: %v", err)
	}
}

// environmentOrDefault keeps local startup configuration optional while still
// allowing containers and deployment environments to override each value.
func environmentOrDefault(name, fallback string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}

	return fallback
}
