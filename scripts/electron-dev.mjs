/**
 * Starts the Vite dev server and opens the Electron window on it.
 * Stops the server when Electron closes (Ctrl+C also stops both).
 * Run with: npm run electron:dev
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const electronPath = require("electron");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = "http://127.0.0.1:5173";

function waitForServer(timeoutMs = 60_000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    function poll() {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`Vite did not answer at ${url}`));
          return;
        }
        setTimeout(poll, 250);
      });
    }
    poll();
  });
}

const vite = spawn(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "dev"], {
  cwd: root,
  stdio: "inherit",
  shell: false,
});

let electron = null;

function shutdown(code = 0) {
  if (electron && !electron.killed) electron.kill();
  if (vite && !vite.killed) vite.kill();
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

try {
  await waitForServer();
  electron = spawn(electronPath, ["."], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
  });
  electron.on("close", (code) => shutdown(code ?? 0));
} catch (error) {
  console.error(error.message);
  shutdown(1);
}
