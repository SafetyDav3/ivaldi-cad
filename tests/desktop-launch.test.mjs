import { test } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { launch } from "../packages/desktop/launch.mjs";

test("the launcher starts the app and serves it, and moves to the next port when one is taken", async () => {
  const busy = net.createServer();
  await new Promise((ok) => busy.listen(0, "127.0.0.1", ok));
  const taken = busy.address().port;
  const { server, url } = await launch({ port: taken, open: false });
  try {
    assert.equal(url, `http://127.0.0.1:${server.address().port}`);
    assert.notEqual(server.address().port, taken, "took the next free port");
    const page = await fetch(url);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Ivaldi CAD/);
  } finally { server.close(); busy.close(); }
});
