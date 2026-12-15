// Ivaldi CAD on one computer: builds the app if it is not built, starts the local server (127.0.0.1 only, nothing
// hosted) and opens the browser on it. Windows: double-click "Ivaldi CAD.cmd". Needs Node 22 or newer, nothing else.
// shortcut: this opens the app in the default browser; a window of its own (an .exe wrapper) needs software Dave has not OK'd, add when he does.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { buildApp } from "../app/build.mjs";
import { start } from "../server/src/server.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");
const TRIES = 10;

/** The first free port from `port` up, so a second copy, or something else on 5178, does not stop the app opening. */
async function listen(port) {
  for (let p = port; p < port + TRIES; p++) {
    try { return { server: await start(p), port: p }; } catch (e) { if (e?.code !== "EADDRINUSE") throw e; }
  }
  throw new Error(`Ports ${port} to ${port + TRIES - 1} are all in use. Close the other Ivaldi CAD window and try again.`);
}

const opener = (url) => process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];

export async function launch({ port = Number(process.env.PORT ?? 5178), open = true } = {}) {
  if (!fs.existsSync(path.join(ROOT, "packages/app/dist/index.html"))) { console.log("First start: building the app (about a minute)..."); await buildApp(); }
  const { server, port: got } = await listen(port);
  const url = `http://127.0.0.1:${got}`;
  if (open) { const [cmd, args] = opener(url); spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => console.log(`Open ${url} in your browser.`)).unref(); }
  return { server, url };
}

if (process.argv[1] === import.meta.filename) {
  try {
    const { url } = await launch({ open: process.env.IVALDI_NO_BROWSER !== "1" });
    console.log(`Ivaldi CAD is running at ${url}\nKeep this window open while you work. Close it to stop.`);
  } catch (e) { console.error(`Ivaldi CAD could not start: ${e.message}`); process.exitCode = 1; }
}
