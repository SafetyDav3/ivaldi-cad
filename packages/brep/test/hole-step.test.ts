import { before, test } from "node:test";
import assert from "node:assert/strict";
import { checkDrawn, sketchTools as T } from "@gerarden-cad/core";
import { extrudeFeatures, initKernel, replay, volumeOf } from "../src/index.ts";

before(() => initKernel());

const plate = T.rectangle(T.newSketch("Profile", "front", [0, 0, 0]), [0, 0], [4, 4]).sketch;
const body = { kind: "extrude", name: "Plate", sketch: "Profile", distance: 1 };
const hole = { kind: "hole", name: "Drill", sketch: "Circles", into: "Plate", depth: "through" };
const circles = (...centres: [number, number][]) => centres.reduce(
  (sk, [x, y]) => T.circle(sk, [x, y], [x + 0.5, y]).sketch, T.newSketch("Circles", "front", [0, 0, 0]));
const features = (sk = circles([1, 2]), depth: number | "through" = "through") =>
  extrudeFeatures(checkDrawn([plate, body, sk, { ...hole, depth }])).Plate!;

test("a drawn Hole drills each non-construction circle at its own diameter and depth", () => {
  const sk = circles([1, 2], [3, 3], [8, 8]);
  sk.items.o2 = { circle: "p2", d: 0.5 };
  sk.items.o3 = { circle: "p3", d: 1, construction: true };
  for (const depth of [0.25, 3, "through"] as const) {
    const built = replay(features(sk, depth));
    assert.deepEqual(built.steps.map((s) => s.status), ["ok", "ok"]);
    const cut = (depth === 0.25 ? 0.25 : 1) * Math.PI * (0.5 ** 2 + 0.25 ** 2);
    assert.ok(Math.abs(volumeOf(built.body!) - (16 - cut)) < 1e-6);
  }
});

test("a circle that misses refuses the whole Hole and leaves the previous body intact", () => {
  const built = replay(features(circles([1, 2], [7, 7])));
  assert.deepEqual(built.steps.map((s) => s.status), ["ok", "broken"]);
  assert.match(built.steps[1]!.message!, /o2.*does not cut.*target/i);
  assert.ok(Math.abs(volumeOf(built.body!) - 16) < 1e-6);
});

test("Hole requires an earlier active circle sketch, an earlier modelled part and a valid depth", () => {
  const sk = circles([1, 2]);
  assert.throws(() => checkDrawn([plate, body, { ...sk, items: {} }, hole]), /no non-construction circles/);
  assert.throws(() => checkDrawn([plate, sk, hole, body]), /earlier new extrude or revolve/);
  assert.throws(() => checkDrawn([plate, { ...body, off: true }, sk, hole]), /turned off/);
  assert.throws(() => checkDrawn([plate, body, { ...sk, off: true }, hole]), /turned off/);
  for (const depth of [0, -1, Infinity, 1001, "1/2"]) {
    assert.throws(() => checkDrawn([plate, body, sk, { ...hole, depth }]), /depth/i);
  }
});
