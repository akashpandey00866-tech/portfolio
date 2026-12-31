import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scryptSync, randomBytes } from "node:crypto";
import { signInLocal, signedIn, changeLocalPassword } from "../backend/account.ts";

const original = process.cwd();
const fixture = await mkdtemp(join(tmpdir(), "portfolio-account-"));
try {
  process.chdir(fixture);
  await mkdir(".nexora-local");
  const email = "test@example.org";
  const salt = randomBytes(32).toString("hex");
  const old = randomBytes(16).toString("hex");
  const next = randomBytes(16).toString("hex");
  const hash = scryptSync(old, salt, 64).toString("hex");
  await writeFile(".nexora-local/user.json", JSON.stringify({ email, salt, hash }));
  const form = new FormData();
  form.set("email", email);
  form.set("password", old);
  const token = await signInLocal(form);
  assert.ok(token);
  form.set("password", next);
  form.set("confirm_password", next);
  form.set("current_password", "incorrect");
  assert.equal(await changeLocalPassword(token, form), false);
  assert.equal(await signedIn(token), true);
  form.set("current_password", old);
  assert.equal(await changeLocalPassword(undefined, form), false);
  assert.equal(await changeLocalPassword(token, form), true);
  assert.equal(await signedIn(token), false);
  assert.ok(await signInLocal(form));
  form.set("password", old);
  assert.equal(await signInLocal(form), false);
  console.log("Current password, session invalidation and fresh login passed");
} finally {
  process.chdir(original);
  await rm(fixture, {recursive: true, force: true});
}

import { verifiedChange } from "../src/lib/password-change.ts";
const admin = {id: "test-id", email: "admin@example.org"};
let updates = 0;
let cleanups = 0;
const auth = {
  async signInWithPassword({email, password}) {
    assert.equal(email, admin.email);
    return password === "wrong" ? {error: true} :
      {data: {session: {}, user: {id: password === "different" ? "other" : admin.id}}};
  },
  async updateUser(change) {
    assert.equal(change.current_password, "correct");
    updates++;
    return {error: null};
  },
  async signOut({scope}) {
    assert.equal(scope, "local");
    cleanups++;
  }
};
for (const current_password of ["wrong", "different", "correct"]) {
  const ok = await verifiedChange(auth, admin, {current_password, password: "test-next-password"});
  assert.equal(ok, current_password === "correct");
}
assert.equal(updates, 1);
assert.equal(cleanups, 2);
console.log("Cloud password flow with simulated identity checks passed");
