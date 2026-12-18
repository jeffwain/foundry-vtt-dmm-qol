import test from "node:test";
import assert from "node:assert/strict";

import { wrapMethod } from "./wrap.js";

function makeRoot() {
  class Thing {
    constructor(n) { this.n = n; }
    get(x) { return this.n + x; }
  }
  return { ns: { Thing } };
}

test("with libWrapper on, it registers there and leaves the prototype alone", () => {
  const root = makeRoot();
  const original = root.ns.Thing.prototype.get;
  const calls = [];
  root.libWrapper = { register: (...args) => calls.push(args) };
  const fn = (wrapped, x) => wrapped(x) * 10;
  wrapMethod("my-module", "ns.Thing.prototype.get", fn, "MIXED", root);
  assert.deepEqual(calls, [["my-module", "ns.Thing.prototype.get", fn, "MIXED"]]);
  assert.equal(root.ns.Thing.prototype.get, original);
});

test("without libWrapper, it patches in place with the same calling convention", () => {
  const root = makeRoot();
  wrapMethod("my-module", "ns.Thing.prototype.get", function (wrapped, x) {
    return { self: this.n, result: wrapped(x) * 10 };
  }, "WRAPPER", root);
  assert.deepEqual(new root.ns.Thing(2).get(3), { self: 2, result: 50 });
});

test("type defaults to WRAPPER", () => {
  const root = makeRoot();
  const calls = [];
  root.libWrapper = { register: (...args) => calls.push(args) };
  wrapMethod("my-module", "ns.Thing.prototype.get", () => {}, undefined, root);
  assert.equal(calls[0][3], "WRAPPER");
});
