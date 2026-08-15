# Consultation, Audit, and Validation Prompts

This document contains normalized versions of the prompts retained during the
technical review of the assignment. Repeated instructions and conversational
context were removed, while the engineering questions and acceptance criteria
were preserved. It is a review record, not a verbatim transcript.

## Requirements audit

> Audit the assignment brief and convert it into a traceable acceptance
> checklist. Treat exponentiation, square root, percentage, coverage reporting,
> and Docker as required. Identify ambiguous behavior that needs an explicit
> assumption, and flag anything that remains an external submission step.

Review criteria:

- All seven operations must be available through both the interface and API.
- Percentage must have one documented mathematical definition.
- Validation must exist in both layers, with the backend as the authority.
- Tests, coverage, setup instructions, API examples, design rationale, Docker,
  and the prompt record must be present.
- Repository publication and delivery of its URL must remain an explicit owner
  action.

## Architecture consultation

> Review a proposed domain-first design consisting of a pure Go calculator
> package, an HTTP adapter, one typed frontend API client, a request-state hook,
> and focused React components. Check whether each boundary has one clear
> responsibility and whether any dependency or layer is unnecessary for the
> stated scope.

Questions used during review:

- Can arithmetic be tested without starting an HTTP server?
- Does the transport translate errors without leaking HTTP into the domain?
- Is network behavior centralized instead of repeated in components?
- Does the interface avoid calculating results locally?
- Are persistence, authentication, and history correctly excluded from scope?

## Calculation-domain audit

> Audit the Go calculation contract and its table-driven tests. Verify operand
> counts, all successful operations, division by zero, negative square roots,
> unsupported operations, non-finite operands, overflow, and normalization of
> negative zero. Confirm that error codes remain independent of HTTP statuses.

Validation evidence:

- Domain tests exercise all seven successful operations.
- Expected failures use stable typed errors.
- Non-finite inputs and results are rejected because JSON cannot represent them.
- Percentage is consistently defined as `a * b / 100`.
- Domain statement coverage is 100%.

## REST API audit

> Review the Go HTTP adapter against the published API contract. Check routing,
> allowed methods, JSON content type, body-size limits, unknown fields, trailing
> JSON, operand validation, structured errors, request IDs, CORS, logging, panic
> recovery, timeouts, and graceful shutdown. Confirm behavior with httptest and
> live requests through the container proxy.

Expected outcomes:

- Successful requests return operation and result as JSON.
- Client mistakes use stable 4xx responses.
- Unexpected failures return a safe 500 response and are logged with a request
  identifier.
- Requests larger than 8 KiB are rejected.
- Health checks work directly and through Nginx.

## Frontend audit

> Audit the React application for typed API usage, runtime response validation,
> field validation, cancellation of stale requests, accessible names, keyboard
> submission, and explicit idle, loading, success, and error states. Confirm that
> square root uses one operand and percentage uses labels that match its meaning.

Review questions:

- Can an obsolete response overwrite a newer calculation?
- Are network, structured API, malformed-response, and cancellation paths
  distinguishable?
- Are decorative labels excluded from accessible control names?
- Does error feedback identify the corresponding field?
- Are formatting and validation testable without rendering the full page?

## Interface and responsive-layout audit

> Review the interface at desktop, intermediate, and mobile widths. Look for
> content overlap, horizontal overflow, clipped controls, weak focus indication,
> inaccessible contrast, and motion that ignores user preferences. Preserve the
> editorial instrument direction while prioritizing legibility and operation.

Checks retained from the visual review:

- The title and calculator must remain separated in the two-column layout.
- The operation grid must change from seven columns to four and then two.
- The final percentage control may span the last mobile row.
- The page must not create horizontal scrolling at 390 px.
- Keyboard focus and reduced-motion preferences must remain visible and honored.

## Test and delivery audit

> Validate the repository as an evaluator would receive it. Run Go formatting,
> vet, tests, coverage, and build; then run frontend lint, type checking, tests,
> coverage, and production build. Build the Docker Compose stack, confirm both
> health checks, and exercise all seven operations through the frontend proxy.
> Compare every reported metric and command in the README with actual output.

Acceptance evidence:

1. Go domain coverage: 100%.
2. Go HTTP package coverage: 95%.
3. Complete backend coverage: 86%.
4. Frontend: 30 passing tests.
5. Frontend coverage: 98.44% statements, 93.33% branches, 100% functions,
   and 98.40% lines.
6. Frontend and backend production builds complete successfully.
7. Both Docker services report healthy.
8. Addition, subtraction, multiplication, division, power, square root, and
   percentage return the expected values through Nginx.

## Documentation audit

> Review the README from the perspective of a new evaluator. Confirm that it
> explains prerequisites, local and Docker startup, application use, API routes,
> request and response examples, status codes, testing, coverage, architecture,
> design assumptions, troubleshooting, and publication steps. Remove claims that
> cannot be reproduced from the repository.

Documentation is accepted only when its commands, paths, ports, metrics, and
operation semantics match the verified implementation.
