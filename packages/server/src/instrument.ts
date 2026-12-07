import { getEnv, isProd } from "./utils/env.js";

import * as Sentry from "@sentry/node";

// Headers matching these are dropped: they carry client IPs and proxy details.
const sensitiveHeaders = ["forwarded", "-ip", "remote-", "via", "-user"];

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,

  enabled: isProd && Boolean(process.env.SENTRY_DSN),
  environment: getEnv("NODE_ENV"),

  // v11 collects everything by default. Keep the v10 baseline (no bodies,
  // cookies or user info: the login route receives the password in its body)
  // but record AI prompts and responses, as before.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: {
      request: { deny: sensitiveHeaders },
      response: { deny: sensitiveHeaders },
    },
    httpBodies: [],
    urlQueryParams: { deny: sensitiveHeaders },
    genAI: { inputs: true, outputs: true },
    databaseQueryData: false,
    graphQL: { document: false, variables: false },
  },

  // Hono and Vercel AI SDK are instrumented by default integrations.
  integrations: [
    Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
    Sentry.pinoIntegration(),
  ],
});
