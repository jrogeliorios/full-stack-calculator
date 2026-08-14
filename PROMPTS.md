# AI Prompts

This file records the relevant prompts used while planning and implementing the
assignment. Generated code is reviewed, tested, and adjusted before inclusion.

## Assignment prompt

> Build a full-stack calculator application with a React frontend and a backend
> microservice. The frontend should consume the backend API to perform basic and
> advanced arithmetic operations. Focus on clean design, maintainable code, and
> testable architecture.
>
> Required operations: addition, subtraction, multiplication, and division.
> Optional operations: exponentiation, square root, and percentage. The React
> frontend must provide intuitive input, results, validation, error handling, and
> basic mobile support. The REST API must expose calculator operations, validate
> input, handle edge cases, and return JSON. Both layers require unit tests and
> coverage. Documentation must include setup, API usage, and design rationale.
> Docker-based full-stack deployment is optional. React with TypeScript is
> preferred for the frontend and Go for the backend.

## Scope clarification

> Treat all optional assignment items as mandatory, including exponentiation,
> square root, percentage, coverage reporting, and Docker deployment.

## Implementation workflow

> Recheck the objective and project rules, then build it incrementally by layers.
> Keep the work ordered, test each layer, and maintain the documentation as the
> implementation evolves.

## Backend HTTP phase

> Continue with the next phase. Build the Go HTTP API on top of the tested domain,
> verify each behavior before moving to React, and keep setup instructions, API
> examples, design decisions, and coverage results synchronized with the code.

## Completion phase

> Create everything still required by the assignment, pay close attention to
> implementation details, and make the README explain exactly how to install,
> run, use, test, containerize, and submit the program.

## How AI assistance is being used

- Translate the assignment into explicit acceptance criteria.
- Propose a small domain-first architecture.
- Draft implementation and table-driven tests.
- Review validation edge cases and documentation completeness.
- Run formatters, tests, coverage, and builds after each relevant layer.
