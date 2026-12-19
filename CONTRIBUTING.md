# Contributing

Read [AGENTS.md](AGENTS.md) for project rules. Start one `v3/<number>-<name>` branch per phase from `main`. Reuse the phase branch when work is divided into parts. Keep each commit focused. Use a short imperative Conventional Commit and include the reason in the body when needed.

Run lint, typecheck and tests in both packages before committing. Push each completed change. Keep the phase branch. Merge a completed phase with `--no-ff` and push `main`. Never force-push or commit credentials or signing material.

Document behavior changes and verify mobile flows using [Testing](docs/TESTING.md). Exercise thresholds require a reproducible failing test before they are changed.
