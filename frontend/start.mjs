import { spawn } from "node:child_process";
const mode = process.argv[2] === "start" ? "start" : "dev";
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", mode, "-H", "127.0.0.1", "-p", "3310"],
  {
    stdio: "inherit",
    windowsHide: true,
    env: { ...process.env, NEXORA_LOOPBACK: "1" },
  },
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => {
  process.exitCode = code ?? 0;
});
