import assert from "node:assert/strict";
import { inquiry, csvCell } from "../src/lib/validation.ts";
import { planetFor, planetSchema, orbitalSlots } from "../src/lib/planet.ts";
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
assert.equal(planetFor("a", "E-commerce").rings, true);
assert.equal(planetFor("b", "Cloud").style, "gas");
assert.equal(planetFor("c", "Mobile").radius, 0.72);
const slots = orbitalSlots(
  Array.from({ length: 8 }, (_, i) => ({ settings: planetFor("p" + i, "AI") })),
  0,
);
assert.equal(slots.length, 8);
for (let i = 0; i < slots.length; i++) {
  for (let j = i + 1; j < slots.length; j++) {
    const d = Math.hypot(slots[j][0] - slots[i][0], slots[j][1] - slots[i][1]);
    assert.ok(d >= 0.85, "Planets overlap: " + d);
  }
}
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

for (const symbol of ["planet", "asteroid", "black-hole"]) {
  assert.equal(planetSchema.parse({...planetFor("test"), symbol}).symbol, symbol);
}
assert.equal(planetSchema.parse({...planetFor("legacy"), symbol: undefined}).symbol, "planet");
assert.equal(planetSchema.safeParse({...planetFor("test"), symbol:"invalid"}).success, false);

import { passwordChange } from "../src/lib/password-change.ts";
const change = new FormData();
change.set("password", "test-new-secret");
change.set("confirm_password", "test-new-secret");
assert.equal(passwordChange(change), null);
change.set("current_password", "test-new-secret");
assert.equal(passwordChange(change), null);
change.set("current_password", "test-old");
assert.deepEqual(passwordChange(change), {current_password:"test-old",password:"test-new-secret"});
change.set("confirm_password", "not-matching");
assert.equal(passwordChange(change), null);

import { validatedTrack } from "../backend/ambience.ts";
assert.deepEqual(inquiry.parse({...example, role:"test", isAdmin:true, credits:1}), example);
for (const filename of ["file", "photo.jpg", "photo.txt"]) {
  await assert.rejects(prepareUpload(new File([png], filename, { type: "image/png" }), "media"));
}
const pdf = new File(["%PDF-1.7\n%%EOF"], "resume.txt", {type:"application/pdf"});
await assert.rejects(prepareUpload(pdf, "resume"));
const wav = Buffer.alloc(48);
wav.write("RIFF");
wav.writeUInt32LE(40, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(8000, 24);
wav.writeUInt32LE(16000, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(4, 40);
assert.deepEqual(await validatedTrack(new File([wav], "test.WAV", {type:"audio/wav"})), wav);
await assert.rejects(validatedTrack(new File([wav], "test.mp3", {type:"audio/wav"})));
await assert.rejects(validatedTrack(new File([wav], "test.wav", {type:"audio/mpeg"})));
await assert.rejects(validatedTrack(new File([Buffer.alloc(64)], "test.mp3", {type:"audio/mpeg"})));
console.log("Allowed inquiry fields and upload metadata checks passed");
