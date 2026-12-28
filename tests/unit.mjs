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
