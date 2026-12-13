/**
 * Tests for turning a single token image path into a whole-folder wildcard.
 * Run with: npm test
 */

import test from "node:test";
import assert from "node:assert/strict";

import { folderWildcard } from "./wildcard.js";

test("a file path becomes every file in its folder", () => {
  assert.equal(folderWildcard("assets/tokens/variants/Thug/human_man_1.png"), "assets/tokens/variants/Thug/*");
});

test("a path that already has a wildcard is left alone", () => {
  assert.equal(folderWildcard("assets/tokens/Thug/human_*.png"), "assets/tokens/Thug/human_*.png");
  assert.equal(folderWildcard("assets/tokens/Thug/*"), "assets/tokens/Thug/*");
});

test("a bare filename becomes a wildcard at the data root", () => {
  assert.equal(folderWildcard("thug.png"), "*");
});

test("an empty path stays empty", () => {
  assert.equal(folderWildcard(""), "");
  assert.equal(folderWildcard(null), null);
});

test("an S3 URL keeps its bucket and folder", () => {
  assert.equal(folderWildcard("https://bucket.s3.amazonaws.com/tokens/thug.webp"), "https://bucket.s3.amazonaws.com/tokens/*");
});
