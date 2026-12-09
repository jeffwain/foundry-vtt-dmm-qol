/**
 * Tests for telling single key presses from double presses.
 * Run with: npm test
 */

import test from "node:test";
import assert from "node:assert/strict";

import { doublePressDetector } from "./double-press.js";

test("a lone press is a single", () => {
  const isDouble = doublePressDetector(400);
  assert.equal(isDouble("v", 1000), false);
});

test("a second press inside the window is a double", () => {
  const isDouble = doublePressDetector(400);
  isDouble("v", 1000);
  assert.equal(isDouble("v", 1400), true);
});

test("a second press after the window is another single", () => {
  const isDouble = doublePressDetector(400);
  isDouble("v", 1000);
  assert.equal(isDouble("v", 1401), false);
});

test("a press of another action in between breaks the double", () => {
  const isDouble = doublePressDetector(400);
  isDouble("v", 1000);
  isDouble("p", 1100);
  assert.equal(isDouble("v", 1200), false);
});

test("a third quick press starts over as a single", () => {
  const isDouble = doublePressDetector(400);
  isDouble("v", 1000);
  isDouble("v", 1100);
  assert.equal(isDouble("v", 1200), false);
  assert.equal(isDouble("v", 1300), true);
});
