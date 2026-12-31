import { isIP } from "node:net";
import { createHmac } from "node:crypto";

// Only pass a header configured and overwritten by the deployment proxy.
export function rateBuckets(
  secret: string,
  scope: string,
  seconds: number,
  max: number,
  rawIp: string | null,
  account?: string,
) {
  const candidate = rawIp?.split(",")[0]?.trim();
  const ip = candidate && isIP(candidate) ? candidate : null;
  const bucket = (identity: string, maximum: number) => ({
    bucket_id: createHmac("sha256", secret)
      .update(scope + ":" + seconds + ":" + identity)
      .digest("hex"),
    maximum,
    window_seconds: seconds,
  });
  if (!account) return [bucket(ip || "shared", max)];
  // Apply the aggregate guard first so arbitrary emails cannot create unlimited rows.
  return [
    bucket(ip || "shared", ip ? max : max * 10),
    bucket("account:" + account.trim().toLowerCase(), max),
  ];
}
