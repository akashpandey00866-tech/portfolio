import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
if (!existsSync(".nexora-local/user.json")) {
  throw Error(
    "Run node scripts/local-user.mjs first to set up your local account.",
  );
}
const api = spawn(process.execPath, ["backend/server.ts"], {
  stdio: "inherit",
  windowsHide: true,
});
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3310"],
  {
    stdio: "inherit",
    windowsHide: true,
    env: { ...process.env, NEXORA_LOOPBACK: "1" },
  },
);
child.on("exit", (code) => {
  api.kill();
  process.exitCode = code ?? 1;
});
api.on("exit", () => child.kill());
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    api.kill();
    child.kill();
  });
