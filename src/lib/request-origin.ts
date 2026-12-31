// Accept the configured deployment, plus same-host loopback requests in local builds.
export function submissionOrigin(headers: Headers, site: string) {
  const origin = headers.get("origin");
  if (!origin) return null;
  const configured = new URL(site);
  if (origin === configured.origin) return origin;
  if (!["127.0.0.1", "localhost", "[::1]"].includes(configured.hostname))
    return null;
  const host = headers.get("host");
  return host &&
    /^(127\.0\.0\.1|localhost|\[::1\])(:[0-9]{1,5})?$/.test(host) &&
    origin === "http://" + host
    ? origin
    : null;
}
