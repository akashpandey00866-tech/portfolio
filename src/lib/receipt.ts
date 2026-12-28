import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
// A short-lived one-time event ID, independent of all contact fields.
function sign(value: string, key: string) {
  return createHmac("sha256", key)
    .update("inquiry-event:" + value)
    .digest("hex");
}
export function issueReceipt(key: string) {
  const body = randomUUID() + "." + Date.now();
  return body + "." + sign(body, key);
}
export function verifyReceipt(value: string, key: string) {
  const [id, date, mac] = value.split(".");
  if (
    !/^[0-9a-f-]{36}$/.test(id) ||
    !/^\d{13}$/.test(date) ||
    !/^[0-9a-f]{64}$/.test(mac)
  )
    return null;
  const age = Date.now() - Number(date);
  if (age < 0 || age > 60000) return null;
  return timingSafeEqual(
    Buffer.from(mac),
    Buffer.from(sign(id + "." + date, key)),
  )
    ? id
    : null;
}
