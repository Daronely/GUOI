import test from "node:test";
import assert from "node:assert/strict";
import { launch } from "../src/launch.ts";
for (const mode of [
  "offline",
  "current",
  "invalid signature",
  "install failure",
  "update",
]) {
  test(mode, async () => {
    const events = [],
      progress = [];
    const query = async (opts) => {
      assert.equal(opts.timeout, 6000);
      if (mode === "offline") throw Error();
      if (mode === "current") return null;
      return {
        version: "0.2.0",
        download: async (send, opts) => {
          assert.ok(opts.timeout > 0);
          events.push("download");
          send({ event: "Started", data: { contentLength: 8 } });
          send({ event: "Progress", data: { chunkLength: 4 } });
          if (mode === "invalid signature") throw Error();
        },
        install: async () => {
          events.push("install");
          if (mode === "install failure") throw Error();
        },
      };
    };
    const msg = await launch(
      query,
      (_, p) => {
        if (p != null) progress.push(p);
      },
      async () => events.push("restart"),
    );
    assert.equal(Boolean(msg), !["current", "update"].includes(mode));
    assert.deepEqual(
      events,
      mode === "update"
        ? ["download", "install", "restart"]
        : mode === "install failure"
          ? ["download", "install"]
          : mode === "invalid signature"
            ? ["download"]
            : [],
    );
    if (events.length) assert.deepEqual(progress, [50]);
  });
}
test("A slow first check gets one longer attempt", async () => {
  const calls = [];
  assert.equal(
    await launch(
      async (opts) => {
        calls.push(opts.timeout);
        if (calls.length === 1) throw Error("timed out");
        return null;
      },
      () => {},
      async () => {},
    ),
    "",
  );
  assert.deepEqual(calls, [6000, 20000]);
});
test("Signature failures block installation and release the download", async () => {
  let closed = false;
  const message = await launch(
    async () => ({
      version: "0.3.0",
      download: async () => {
        throw Error("bad signature");
      },
      install: assert.fail,
      close: async () => {
        closed = true;
      },
    }),
    () => {},
    assert.fail,
  );
  assert.match(message, /signature/);
  assert.ok(closed);
});
test("A broken transfer retries with a fresh progress counter", async () => {
  let tries = 0,
    installed = 0;
  const pct = [];
  assert.equal(
    await launch(
      async () => ({
        version: "0.11.7",
        download: async (send) => {
          send({ event: "Started", data: { contentLength: 8 } });
          send({ event: "Progress", data: { chunkLength: 4 } });
          if (++tries === 1) throw Error("network timeout");
        },
        install: async () => {
          installed++;
        },
      }),
      (_, v) => {
        if (v !== undefined) pct.push(v);
      },
      async () => {},
    ),
    "",
  );
  assert.deepEqual(pct, [50, 50]);
  assert.equal(installed, 1);
});
test("download telemetry keeps actual bytes even with no total and resets on retry", async () => {
  const snapshots = [];
  let attempt = 0;
  await launch(
    async () => ({
      version: "1.0.0",
      download: async (send) => {
        send({
          event: "Started",
          data: { contentLength: attempt ? 100 : undefined },
        });
        send({ event: "Progress", data: { chunkLength: 30 } });
        if (!attempt++) throw Error("network");
        send({ event: "Progress", data: { chunkLength: 25 } });
      },
      install: async () => {},
    }),
    (_, p, t) => {
      if (t) snapshots.push([p, t.bytes, t.total]);
    },
    async () => {},
  );
  assert.deepEqual(snapshots, [
    [undefined, 30, 0],
    [30, 30, 100],
    [55, 55, 100],
  ]);
});
