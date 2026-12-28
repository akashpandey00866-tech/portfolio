import assert from "node:assert/strict";
import { inquiry, csvCell } from "../src/lib/validation.ts";
import { planetFor, planetSchema } from "../src/lib/planet.ts";
const example = {
  name: "QA",
  email: "qa@example.org",
  message: "A test message",
  website: "",
};
assert.ok(inquiry.safeParse(example).success);
for (const field of [
  { website: "bot" },
  { email: "x" },
  { message: "short" },
  { message: "x".repeat(2001) },
])
  assert.ok(!inquiry.safeParse({ ...example, ...field }).success);
assert.equal(csvCell("=1+1"), '"\'=1+1"');
assert.deepEqual(planetFor("example"), planetFor("example"));
assert.notDeepEqual(planetFor("example"), planetFor("other"));
assert.ok(
  !planetSchema.safeParse({ ...planetFor("example"), base: "invalid" }).success,
);
console.log("Inquiry, CSV and planet checks passed");

import { issueReceipt, verifyReceipt } from "../src/lib/receipt.ts";
import { prepareUpload } from "../src/lib/upload.ts";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
const key = randomUUID(),
  receipt = issueReceipt(key);
assert.equal(verifyReceipt(receipt, key), receipt.split(".")[0]);
assert.equal(verifyReceipt(receipt, randomUUID()), null);
assert.equal(verifyReceipt("invalid", key), null);
const png = await sharp({
  create: { width: 8, height: 8, channels: 3, background: "#064e3b" },
})
  .png()
  .toBuffer();
const image = await prepareUpload(
  new File([png], "image.png", { type: "image/png" }),
  "media",
);
assert.equal((await sharp(image).metadata()).format, "webp");
await assert.rejects(
  prepareUpload(
    new File([png], "bad.pdf", { type: "application/pdf" }),
    "resume",
  ),
);
await assert.rejects(
  prepareUpload(new File([png], "bad.webp", { type: "image/webp" }), "media"),
);
await assert.rejects(
  prepareUpload(
    new File([new Uint8Array(5242881)], "large.png", { type: "image/png" }),
    "media",
  ),
);
console.log(
  "Upload format and size limits, image conversion and inquiry receipt checks passed",
);
