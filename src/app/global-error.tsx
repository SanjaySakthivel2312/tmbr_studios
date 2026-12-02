"use client";

/**
 * The last-resort error page, for when the root layout itself fails. It
 * replaces the whole document, so it can't use the site's stylesheet or fonts:
 * everything it needs is inline.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#F3F0E8",
          color: "#08090B",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          textAlign: "center",
        }}
      >
        <title>Something went wrong · Timberfry Studios</title>
        <main style={{ maxWidth: 440 }}>
          <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase", color: "#9C7D4C" }}>
            Timberfry Studios
          </p>
          <h1 style={{ margin: "14px 0 0", fontSize: 34, fontWeight: 400, letterSpacing: "-0.02em" }}>
            Something went wrong.
          </h1>
          <p style={{ margin: "14px 0 0", fontSize: 16, lineHeight: 1.6, color: "#434341" }}>
            The site didn&apos;t load properly. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 26,
              padding: "13px 24px",
              border: 0,
              borderRadius: 999,
              background: "#08090B",
              color: "#F3F0E8",
              font: "inherit",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
