import { getEnv, isProd } from "./utils/env.js";

import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  // Performance Monitoring
  tracesSampleRate: 1.0, //  Capture 100% of the transactions

  enabled: isProd && Boolean(process.env.SENTRY_DSN),
  streamGenAiSpans: true,
  environment: getEnv("NODE_ENV"),
  integrations: [
    Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
    Sentry.pinoIntegration(),
    Sentry.honoIntegration(),
    Sentry.vercelAIIntegration({
      recordInputs: true,
      recordOutputs: true,
    }),
  ],
  enableLogs: true,
});
