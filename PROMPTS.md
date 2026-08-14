# AI Assistance and Review Log

AI was used as an implementation and review aid for this assignment. It was not
treated as an authority on requirements, correctness, coverage, or design. Every
material suggestion passed through a human-directed loop: define the constraint,
inspect the proposed change, run the relevant checks, and revise when the evidence
did not support it.

The prompts below are normalized, representative prompts rather than a verbatim
chat transcript. Conversational filler and repeated instructions were removed;
the technical intent, supervision decisions, and resulting corrections were kept
so the workflow remains useful to an evaluator.

## 1. Scope and architecture

**Representative prompt**

> Convert the assignment into explicit acceptance criteria and a small,
> testable full-stack architecture. Use React with TypeScript and Go. Treat
> exponentiation, square root, percentage, coverage reports, and Docker as
> required. Keep arithmetic in the backend and avoid unnecessary persistence or
> framework dependencies.

**Review and refinement**

- The optional items in the source brief were deliberately promoted to required
  deliverables.
- Percentage was made explicit as `a * b / 100` (“B percent of A”) to avoid an
  ambiguous interface and API contract.
- Accounts, authentication, calculation history, and a database were rejected as
  out of scope for a time-boxed calculator.
- The architecture was reduced to a pure Go domain, an HTTP adapter, one typed
  frontend API client, a stateful hook, and focused UI components.

## 2. Go calculation domain

**Representative prompt**

> Implement the seven operations as a pure Go package with typed errors and no
> HTTP dependency. Cover valid inputs, operand counts, division by zero, negative
> square roots, and non-finite results with table-driven tests before adding the
> transport layer.

**Review and refinement**

- Inputs and outputs are constrained to finite JSON-compatible numbers.
- Division by zero and negative square roots have stable domain error codes.
- Overflow from operations such as exponentiation is rejected rather than being
  serialized as infinity.
- Domain coverage was measured at 100%; the value was copied into the README only
  after the coverage command produced it.

## 3. REST transport

**Representative prompt**

> Build an idiomatic standard-library Go JSON API over the tested domain. Enforce
> methods, JSON content type, a small body limit, unknown-field rejection, CORS,
> request IDs, panic recovery, logging, and graceful shutdown. Map domain errors
> to stable HTTP statuses and test handlers with httptest.

**Review and refinement**

- Transport concerns remain outside the calculator package.
- Malformed JSON, trailing data, incorrect operand counts, unsupported methods,
  oversized bodies, and unknown routes are tested independently.
- Domain errors are translated into safe JSON responses rather than leaking Go
  implementation details.
- The resulting API was checked both with package tests and through the running
  container proxy.

## 4. React application

**Representative prompt**

> Create a typed React client that never calculates locally. Separate validation,
> formatting, request state, network access, and rendering. Include all seven
> operations, accessible labels, keyboard submission, mobile behavior, loading,
> empty, success, and error states, plus focused tests for each layer.

**Review and refinement**

- Frontend validation exists for immediate feedback; the backend remains the
  source of truth.
- Obsolete requests are aborted when input or operation state changes.
- A test-environment cleanup issue was identified and corrected instead of
  weakening assertions.
- A TypeScript/tooling compatibility issue was resolved by using a supported
  compiler version and then rerunning lint, types, tests, coverage, and build.
- The final frontend suite contains 29 passing tests with coverage above the
  configured thresholds.

## 5. Visual direction

**Representative prompt**

> Redesign the interface so it does not resemble a generic AI-generated SaaS
> card. Use an editorial, technical-instrument direction: hard geometry, an
> off-white drafting grid, black ink, one signal-orange accent, indexed controls,
> restrained motion, and purposeful microcopy. Preserve clarity, focus states,
> contrast, semantics, and small-screen behavior.

**Review and refinement**

- Soft gradients, floating pill controls, oversized rounded cards, and generic
  promotional copy were removed.
- The seven operations became an indexed control surface rather than unrelated
  buttons.
- Decorative input codes were separated from semantic labels after an
  accessibility test exposed that they changed the controls' accessible names.
- The identity `OPERAND /07` and “arithmetic instrument” language describe the
  actual product rather than inventing a brand story.
- Reduced-motion preferences and visible keyboard focus remain supported.

## 6. Delivery and documentation

**Representative prompt**

> Package the frontend and backend with multi-stage Docker builds and a same-origin
> Nginx proxy. Add CI for formatting, static analysis, tests, coverage, builds, and
> container construction. Write a README that a reviewer can use without hidden
> setup knowledge, including API calls, operation semantics, assumptions, and
> troubleshooting.

**Review and refinement**

- Docker and coverage were implemented even though the original brief called
  them optional.
- Documentation examples were checked against the implemented routes and payloads.
- All seven operations were exercised through the containerized frontend proxy.
- No repository URL was fabricated; publishing remains an explicit owner action.

## Verification protocol

AI-generated or AI-assisted work was accepted only after the applicable evidence
was available:

1. Go formatting, vet, unit/integration tests, coverage, and build.
2. ESLint, TypeScript checking, 29 frontend tests, coverage, and production build.
3. Docker Compose build and startup for both services.
4. Health check and successful calls for all seven operations through Nginx.
5. Manual review of API contracts, responsive rules, accessible names, focus
   behavior, error copy, README commands, and reported coverage values.

This log is intentionally concise: it discloses where AI contributed while making
the human review criteria and the corrections made during supervision visible.
