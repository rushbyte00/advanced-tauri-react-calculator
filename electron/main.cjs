// Electron main process. CommonJS on purpose: Electron loads this file
// directly, and the package itself is "type": "module".
const { app, BrowserWindow, shell, protocol } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");

// Optional data folder override (portable use and tests).
if (process.env.SUPERCALC_USER_DATA) {
  app.setPath("userData", process.env.SUPERCALC_USER_DATA);
}

const devServerUrl = process.env.VITE_DEV_SERVER_URL || "http://127.0.0.1:5173";
const distDir = path.join(__dirname, "..", "dist");

// The app is served from app://calculator instead of file://. A real
// origin is required for localStorage (history, memory) to be saved on
// disk: file:// pages get a temporary origin and lose their data on exit.
const APP_ORIGIN = "app://calculator";
const APP_URL = `${APP_ORIGIN}/index.html`;

protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function registerAppProtocol() {
  protocol.handle("app", async (request) => {
    try {
      const { pathname } = new URL(request.url);
      const relative = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
      const filePath = path.join(distDir, relative);
      if (!filePath.startsWith(distDir)) {
        return new Response("Not found", { status: 404 });
      }
      const data = await fs.readFile(filePath);
      const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
      return new Response(data, { headers: { "content-type": type } });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  });
}

// Headless launch check for CI: loads the UI without showing a window,
// then exits. Enabled only when the env var is set.
const smokeTest = process.env.SUPERCALC_SMOKE_TEST === "1";

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 800,
    minWidth: 420,
    minHeight: 560,
    backgroundColor: "#0b0d16",
    show: false,
    skipTaskbar: smokeTest,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "..", "build", "icon.ico"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  if (smokeTest) {
    win.webContents.once("did-finish-load", async () => {
      // Let the app mount first: its history store writes an initial value
      // on mount, which would overwrite a test entry added too early.
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        // Round-trip the history store, so a second launch proves that the
        // save data survives an app restart.
        const report = await win.webContents.executeJavaScript(`(() => {
          const key = "supercalc.history.v1";
          const read = () => {
            try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
          };
          const before = Array.isArray(read()) ? read() : [];
          const entry = {
            id: "smoke-" + Date.now(),
            expression: "1+1",
            result: "2",
            timestamp: Date.now(),
            mode: "scientific",
          };
          localStorage.setItem(key, JSON.stringify([entry, ...before].slice(0, 200)));
          const after = read();
          return JSON.stringify({
            origin: location.origin,
            countBefore: before.length,
            countAfter: after.length,
            newest: after[0] && after[0].result,
          });
        })()`);
        console.log("SMOKE_STORAGE", report);
        win.webContents.session.flushStorageData();
        setTimeout(() => {
          console.log("SMOKE_TEST_OK");
          app.quit();
        }, Number(process.env.SUPERCALC_SMOKE_DELAY || 2000));
      } catch (error) {
        console.error("SMOKE_TEST_FAIL", error);
        app.exit(1);
      }
    });
    win.webContents.once("did-fail-load", (_event, code, description) => {
      console.error("SMOKE_TEST_FAIL", code, description);
      app.exit(1);
    });
  } else {
    win.once("ready-to-show", () => win.show());
  }

  // The calculator has no external links, but keep them out of the app shell.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  if (app.isPackaged) {
    win.loadURL(APP_URL);
  } else {
    win.loadURL(devServerUrl);
  }
}

app.whenReady().then(() => {
  if (app.isPackaged) registerAppProtocol();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
