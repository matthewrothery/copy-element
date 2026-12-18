import assert from "node:assert/strict";
import test from "node:test";
import { playTimeline } from "../lib/demoTimeline";

test("plays every step in order and rests on the last one", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: number[] = [];
  playTimeline({ steps: [100, 300], onStep: (step) => seen.push(step) });
  t.mock.timers.tick(5000);
  assert.deepEqual(seen, [0, 1, 2]);
});

test("loops until stopped, then leaves no timer behind", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: number[] = [];
  const stop = playTimeline({ steps: [100], loopMs: 500, onStep: (step) => seen.push(step) });
  t.mock.timers.tick(500);
  t.mock.timers.tick(150);
  assert.deepEqual(seen, [0, 1, 0, 1]);
  stop();
  t.mock.timers.tick(5000);
  assert.equal(seen.length, 4);
});

test("reduced motion goes straight to the finished frame", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: number[] = [];
  playTimeline({ steps: [100, 300], loopMs: 500, reducedMotion: true, onStep: (step) => seen.push(step) });
  t.mock.timers.tick(5000);
  assert.deepEqual(seen, [2]);
});
