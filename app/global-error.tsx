"use client";

import NextError from "next/error";

// Errors thrown while rendering on the server are reported to Sentry by
// onRequestError in instrumentation.ts. The browser doesn't load Sentry.
export default function GlobalError() {
  return (
    <html>
      <body>
        {/* `NextError` is the default Next.js error page component. Its type
        definition requires a `statusCode` prop. However, since the App Router
        does not expose status codes for errors, we simply pass 0 to render a
        generic error message. */}
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
