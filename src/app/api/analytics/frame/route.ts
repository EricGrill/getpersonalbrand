// Keep GA's automatic form, link and history listeners off the application document.
// Only the consenting parent adds the script, even if this URL is opened directly.
export function GET() {
  return new Response("<!doctype html><title>GetPersonalBrand</title><body>GetPersonalBrand</body>", {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": [
        "default-src 'none'",
        "frame-ancestors 'self'",
        "script-src https://www.googletagmanager.com",
        "connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        "img-src https://*.google-analytics.com https://*.googletagmanager.com",
      ].join("; "),
    },
  })
}
