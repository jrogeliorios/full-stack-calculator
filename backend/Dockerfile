# syntax=docker/dockerfile:1

FROM golang:1.26-alpine AS build

WORKDIR /src
COPY go.mod ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build \
    -trimpath \
    -ldflags="-s -w" \
    -o /out/calculator-api \
    ./cmd/server

FROM alpine:3.23

RUN apk add --no-cache ca-certificates wget \
    && addgroup -S calculator \
    && adduser -S -G calculator -u 10001 calculator

COPY --from=build /out/calculator-api /usr/local/bin/calculator-api

USER calculator
EXPOSE 8080

ENV PORT=8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health >/dev/null || exit 1

ENTRYPOINT ["/usr/local/bin/calculator-api"]

