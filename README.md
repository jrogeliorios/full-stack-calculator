# Operand /07 — Full-Stack Calculator

A seven-mode arithmetic instrument built with React, TypeScript, and Go. Its
editorial interface is intentionally distinct from a conventional dashboard,
while every calculation still passes through a small, validated REST API. The
frontend owns interaction, accessibility, and feedback without duplicating the
backend's arithmetic logic.

## Features

- Addition, subtraction, multiplication, and division
- Exponentiation, square root, and percentage
- Client- and server-side validation
- Structured JSON errors and request IDs
- Responsive, keyboard-friendly React interface
- Loading, empty, success, and error states
- Unit and integration tests for both layers
- Reproducible coverage reports
- Multi-stage Docker images and one-command full-stack startup
- GitHub Actions checks for format, lint, types, tests, builds, and containers

## Requirement traceability

| Assignment requirement | Implementation and evidence | Status |
| --- | --- | --- |
| Addition, subtraction, multiplication, division | Pure Go domain operations exposed through REST and selectable in React | Complete |
| Exponentiation, square root, percentage | Implemented as required; percentage is defined as `a * b / 100` | Complete |
| Intuitive, responsive React UI | Accessible labels, keyboard submission, explicit states, and breakpoints at 1060, 720, and 440 px | Complete |
| Input validation and error handling | Immediate field validation plus authoritative backend validation and structured errors | Complete |
| Go REST microservice | Versioned calculation routes, JSON contracts, health check, request IDs, limits, CORS, and recovery | Complete |
| Clean and maintainable code | Domain/transport separation, typed client, request hook, focused components, and documented contracts | Complete |
| Unit tests for both layers | Go table-driven and HTTP tests; Vitest service, validation, formatting, and component tests | Complete |
| Coverage report | Commands and current metrics below; CI uploads backend and frontend reports as artifacts | Complete |
| Setup, API usage, rationale | Documented in this README with runnable PowerShell and Docker examples | Complete |
| Full-stack Docker deployment | Multi-stage frontend/backend images, health checks, Compose, and Nginx API proxy | Complete |
| AI prompts used | Representative prompts, review decisions, and verification protocol in `PROMPTS.md` | Complete |
| 2–4 hour prioritization | Scope stays focused on calculator behavior, reliability, tests, and documentation instead of unrelated features | Process constraint |
| Hosted repository link | Publication steps are provided below; the final URL is supplied through the application form | External submission step |

## Quick start with Docker

This is the simplest way to run the complete program.

1. Start Docker Desktop.
2. Open a terminal in the repository root.
3. Build and start both services:

```powershell
docker compose up --build
```

4. Open [http://localhost:8080](http://localhost:8080) in a browser.
5. Stop the services with `Ctrl+C`, then remove the containers:

```powershell
docker compose down
```

Docker exposes:

| Address | Purpose |
| --- | --- |
| `http://localhost:8080` | Complete calculator application |
| `http://localhost:8080/api/...` | API through the frontend proxy |
| `http://localhost:8080/health` | Proxied health check |
| `http://localhost:8081` | Backend API directly |

To start in the background:

```powershell
docker compose up --build -d
docker compose ps
docker compose logs -f
```

## How to use the calculator

1. Choose one of the seven operation buttons.
2. Enter the first and second numbers. Square root requires only one number.
3. Select **Run operation** or press `Enter` from an input.
4. Read the expression and result in the black output console.
5. Select **Reset** to clear the operands and result.

Decimals, negative numbers, zero, and scientific notation are accepted when the
selected operation allows them. Invalid fields are identified before a request is
sent, and the backend validates the request again.

Percentage is intentionally defined as “B percent of A”:

```text
Base value: 200
Percentage: 15
Result: 30
```

## Run locally for development

### Prerequisites

- Go 1.26 or newer
- Node.js 24 and npm 11 or newer
- Git
- Docker Desktop with Docker Compose for container deployment

### 1. Start the Go backend

Open the first VS Code terminal:

```powershell
cd backend
go run ./cmd/server
```

The backend starts at `http://localhost:8080`.

Backend configuration:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | Backend listening port |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | Browser origin accepted by CORS |

PowerShell example with a custom port:

```powershell
$env:PORT = "8081"
$env:ALLOWED_ORIGIN = "http://localhost:5173"
go run ./cmd/server
```

### 2. Start the React frontend

Open a second VS Code terminal from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests
to `http://localhost:8080`, so no frontend environment file is required for the
default setup.

For a separately hosted API, create `frontend/.env.local`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

Restart Vite after changing environment variables.

## Architecture

```text
Browser
  -> React components
  -> useCalculator hook
  -> typed fetch client
  -> REST handler and middleware
  -> calculator domain
```

```text
.
|-- backend/
|   |-- cmd/server/             # Process configuration and lifecycle
|   |-- internal/calculator/    # Arithmetic domain and unit tests
|   |-- internal/httpapi/       # JSON handlers, router, middleware, tests
|   `-- Dockerfile
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/         # Accessible UI components
|   |   |-- hooks/              # Async request state and cancellation
|   |   |-- services/           # Typed REST client
|   |   |-- types/              # Shared frontend contracts
|   |   |-- utils/              # Validation and formatting
|   |   `-- test/               # Test environment setup
|   |-- nginx.conf              # Static hosting and API proxy
|   `-- Dockerfile
|-- .github/workflows/ci.yml
|-- docker-compose.yml
`-- PROMPTS.md
```

The domain has no dependency on HTTP. The HTTP package translates transport
input into domain calls and maps typed failures to status codes. React consumes
the API through one service and does not calculate results locally.

## REST API

### Endpoints

| Method | Path | Operands | Operation |
| --- | --- | ---: | --- |
| `GET` | `/health` | — | Service health |
| `POST` | `/api/v1/calculate/add` | 2 | `a + b` |
| `POST` | `/api/v1/calculate/subtract` | 2 | `a - b` |
| `POST` | `/api/v1/calculate/multiply` | 2 | `a * b` |
| `POST` | `/api/v1/calculate/divide` | 2 | `a / b` |
| `POST` | `/api/v1/calculate/power` | 2 | `a ^ b` |
| `POST` | `/api/v1/calculate/square-root` | 1 | `sqrt(a)` |
| `POST` | `/api/v1/calculate/percentage` | 2 | `a * b / 100` |

All calculation requests require `Content-Type: application/json`.

### Request and response

```http
POST /api/v1/calculate/add
Content-Type: application/json

{
  "operands": [10, 5]
}
```

```json
{
  "operation": "add",
  "result": 15
}
```

Error example:

```json
{
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "cannot divide by zero"
  }
}
```

Every response includes an `X-Request-ID` header for correlation with server
logs.

### PowerShell API examples

These commands assume the backend is running locally on port 8080. When using
Docker, use the direct backend port `8081` or keep port `8080` and use the
frontend proxy.

```powershell
curl.exe http://localhost:8080/health

curl.exe -X POST http://localhost:8080/api/v1/calculate/add `
  -H "Content-Type: application/json" -d '{"operands":[10,5]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/subtract `
  -H "Content-Type: application/json" -d '{"operands":[10,5]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/multiply `
  -H "Content-Type: application/json" -d '{"operands":[10,5]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/divide `
  -H "Content-Type: application/json" -d '{"operands":[10,5]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/power `
  -H "Content-Type: application/json" -d '{"operands":[2,3]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/square-root `
  -H "Content-Type: application/json" -d '{"operands":[81]}'

curl.exe -X POST http://localhost:8080/api/v1/calculate/percentage `
  -H "Content-Type: application/json" -d '{"operands":[200,15]}'
```

### HTTP status codes

| Status | Meaning |
| ---: | --- |
| `200` | Successful calculation or health check |
| `204` | Successful CORS preflight |
| `400` | Invalid JSON, unknown fields, non-finite input, or operand count |
| `404` | Unknown route or operation |
| `405` | HTTP method is not allowed |
| `413` | Request exceeds the 8 KiB body limit |
| `415` | Content type is not JSON |
| `422` | Division by zero, negative square root, or non-finite result |
| `500` | Unexpected internal error |

## Tests and coverage

### Backend

```powershell
cd backend
go vet ./...
go test -v ./...
New-Item -ItemType Directory -Force coverage
go test "-coverprofile=coverage\coverage.out" ./...
go tool cover "-func=coverage\coverage.out"
go tool cover "-html=coverage\coverage.out"
```

Current backend coverage:

| Package | Statement coverage |
| --- | ---: |
| Calculator domain | 100.0% |
| HTTP API | 95.0% |
| Complete backend | 86.0% |

The global number includes the real `main()` process lifecycle, such as blocking
server startup, operating-system signals, and fatal startup paths.

### Frontend

```powershell
cd frontend
npm ci
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
```

Current frontend coverage:

| Metric | Coverage |
| --- | ---: |
| Statements | 98.44% |
| Branches | 93.33% |
| Functions | 100.0% |
| Lines | 98.40% |

Open `frontend/coverage/index.html` after running coverage to inspect the visual
report. Configured thresholds fail the test command if coverage falls below 80%
for statements, functions, or lines, or below 75% for branches.

## Continuous integration

`.github/workflows/ci.yml` runs on pushes to `main` and pull requests. It:

1. Checks Go formatting and vet output.
2. Runs backend tests, coverage, and build.
3. Installs frontend dependencies with `npm ci`.
4. Runs ESLint, TypeScript, tests, coverage, and production build.
5. Uploads both coverage reports as workflow artifacts.
6. Builds the complete Docker Compose stack.

## Design decisions and assumptions

- **Standard-library Go API:** `net/http`, `encoding/json`, and `httptest` keep
  the microservice small and idiomatic.
- **Domain-first architecture:** arithmetic is testable without a running server.
- **Typed domain errors:** stable codes are mapped to safe JSON responses without
  coupling calculations to HTTP.
- **Finite JSON numbers:** NaN and infinity are rejected because JSON cannot
  represent them safely.
- **`float64` arithmetic:** appropriate for a general calculator, but not intended
  for exact financial decimal calculations.
- **One API client:** network behavior and error mapping are centralized instead
  of repeated in components.
- **Cancelable requests:** a new calculation or reset aborts an obsolete request.
- **Defense in depth:** the browser validates for fast feedback and Go validates
  again as the source of truth.
- **Editorial instrument UI:** square geometry, an indexed operation surface, a
  drafting grid, and one signal color replace familiar SaaS-card conventions
  without sacrificing semantic labels, focus visibility, or responsive behavior.
- **Same-origin container deployment:** Nginx serves React and proxies `/api`,
  eliminating production browser CORS complexity.
- **Non-root backend container:** the compiled Go process runs as an unprivileged
  user and exposes only the application port.
- **No persistence:** accounts, authentication, history, and databases are outside
  the assignment scope.

## Troubleshooting

### Port already in use

Stop another service using ports 8080, 8081, or 5173, or change the relevant port
mapping/environment variable.

### Frontend cannot reach the service

Confirm the backend is running:

```powershell
curl.exe http://localhost:8080/health
```

For local development, ensure the backend uses port 8080. For Docker, inspect:

```powershell
docker compose ps
docker compose logs backend
```

### Clean dependency installation

Do not install project packages globally. Use the committed lock file:

```powershell
cd frontend
npm ci
```

## AI usage

AI was used as an implementation and review aid, not as a source of unverified
claims. [PROMPTS.md](PROMPTS.md) contains normalized representative prompts,
the decisions made around them, suggestions that required correction, and the
verification protocol used before accepting changes. It omits conversational
noise while retaining the technical intent and supervision trail an evaluator
needs to understand the work.

## Publishing for submission

Before sharing the assignment, create an empty repository on GitHub or GitLab,
then run from the project root:

```powershell
git add .
git commit -m "Build full-stack calculator"
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

Share the resulting repository URL with the evaluator.
