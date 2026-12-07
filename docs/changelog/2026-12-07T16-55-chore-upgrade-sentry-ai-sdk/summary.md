# Upgrade Sentry SDK to v11 and AI SDK to v7

**Date:** 2026-12-07

## Versions

| Package | Before | After |
| --- | --- | --- |
| `@sentry/node` | 10.59.0 | 11.23.0 |
| `@sentry/react` | 10.59.0 | 11.23.0 |
| `@sentry/profiling-node` | 10.59.0 | removed (never imported) |
| `ai` | 6.0.208 | 7.1.1 |
| `@openrouter/ai-sdk-provider` | 2.9.1 | 3.1.0 |

The server's `engines.node` is now `>=22.12.0`, which both SDKs require. Docker already uses 22.14.0.

## Server

Followed the [v10 to v11 migration guide](https://docs.sentry.io/platforms/javascript/guides/node/migration/v10-to-v11/):

- Removed `honoIntegration()`. v11.2+ instruments Hono by default.
- Removed `vercelAIIntegration()`. It is on by default, and `dataCollection.genAI` keeps recording prompts and responses.
- Removed `enableLogs` and `streamGenAiSpans` (both removed in v11). `consoleLoggingIntegration` and `pinoIntegration` still send logs.
- Set `dataCollection` to the v10 baseline. v11 collects request bodies, cookies and user info by default, and `/api/auth` receives the password in its body.
- Tracing now uses v11 span streaming, so there are no transaction events.

AI SDK v7: renamed `system` to `instructions` in `generateText`. Telemetry is not registered with `registerTelemetry`, because Sentry instruments the AI SDK itself (per Sentry docs, registering both duplicates spans).

## Client

`initSentry()` was never called, so browser errors were never reported. Now:

- `src/instrument.ts` is the first import in `main.tsx`.
- `tanstackRouterBrowserTracingIntegration(router)` replaces the generic browser tracing. The router moved to `src/router.ts` so Sentry can get it at init.
- React 19 root error hooks (`onUncaughtError`, `onCaughtError`, `onRecoverableError`) use `Sentry.reactErrorHandler()`.
- `tracePropagationTargets` is `[/^\//]`, because the API is same-origin in production. The old value was `"localhost"`.

## Verification

- [x] `pnpm build` and client lint pass
- [x] Server tests pass (60/60)
- [x] Ran the built server against a local fake Sentry ingest endpoint. Received:
  - `http.server` spans with Hono middleware spans
  - console logs
  - pino logs
  - `captureException` errors from `logger.error`
  - `gen_ai.invoke_agent` and `gen_ai.generate_content` spans for `generateText`, with inputs and outputs
- [x] The login request body did not appear in any span
