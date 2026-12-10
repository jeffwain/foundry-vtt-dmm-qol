/**
 * Tests for comparing bindings and listing other modules' target shortcuts.
 * Run with: npm test
 */

import test from "node:test";
import assert from "node:assert/strict";

import { relatedShortcuts, sameBinding } from "./bindings.js";

test("bindings match on key and modifiers in any order", () => {
  assert.equal(sameBinding({ key: "KeyX", modifiers: ["Alt", "Shift"] }, { key: "KeyX", modifiers: ["Shift", "Alt"] }), true);
});

test("a missing modifier list is the same as an empty one", () => {
  assert.equal(sameBinding({ key: "KeyX" }, { key: "KeyX", modifiers: [] }), true);
});

test("different modifiers or keys don't match", () => {
  assert.equal(sameBinding({ key: "KeyX", modifiers: ["Alt"] }, { key: "KeyX", modifiers: [] }), false);
  assert.equal(sameBinding({ key: "KeyX", modifiers: ["Alt"] }, { key: "KeyC", modifiers: ["Alt"] }), false);
});

// Fake registry keyed by module and action, not by call order.
const MODULES = { smarttarget: { title: "SmartTarget" } };
const SHORTCUTS = {
  "smarttarget.clearAllTargets": { name: "Clear all targets", bindings: [{ key: "KeyC", modifiers: ["Alt"] }] },
};
const lookup = {
  activeModule: (id) => MODULES[id] ?? null,
  shortcut: (id, action) => SHORTCUTS[`${id}.${action}`] ?? null,
};
const RELATED = [
  { id: "smarttarget", actions: ["clearAllTargets"] },
  { id: "monks-little-details", actions: ["release-targets"] },
];

test("only active modules are listed", () => {
  const rows = relatedShortcuts(RELATED, [], lookup);
  assert.deepEqual(rows.map((row) => row.module), ["SmartTarget"]);
  assert.equal(rows[0].name, "Clear all targets");
});

test("a shortcut of ours on the same key is named as a clash", () => {
  const ours = [
    { name: "Clear Targets", bindings: [{ key: "KeyX", modifiers: [] }] },
    { name: "Clear Everyone's Targets", bindings: [{ key: "KeyC", modifiers: ["Alt"] }] },
  ];
  const [row] = relatedShortcuts(RELATED, ours, lookup);
  assert.deepEqual(row.clashes, ["Clear Everyone's Targets"]);
});

test("no clashes on the default keys", () => {
  const ours = [{ name: "Clear Everyone's Targets", bindings: [{ key: "KeyX", modifiers: ["Alt"] }] }];
  const [row] = relatedShortcuts(RELATED, ours, lookup);
  assert.deepEqual(row.clashes, []);
});
