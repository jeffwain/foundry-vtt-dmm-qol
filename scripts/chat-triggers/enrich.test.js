/**
 * Tests for spotting enricher syntax in chat card supplement text.
 * Run with: npm test
 */

import test from "node:test";
import assert from "node:assert/strict";

import { hasEnricher } from "./enrich.js";

test("an inline lookup is spotted", () => {
  assert.equal(hasEnricher("When the [[lookup @name lowercase]]{monster} takes fire damage."), true);
});

test("inline rolls and dnd5e enrichers are spotted", () => {
  assert.equal(hasEnricher("Take [[/r 1d6]] damage"), true);
  assert.equal(hasEnricher("Make a [[/save dex 15]]"), true);
});

test("content links and references are spotted", () => {
  assert.equal(hasEnricher("See @UUID[Compendium.dnd5e.rules.JournalEntry.x]{Prone}"), true);
  assert.equal(hasEnricher("Becomes &Reference[prone]"), true);
});

test("plain text is left alone", () => {
  assert.equal(hasEnricher("When a creature starts its turn within 5 feet of you."), false);
  assert.equal(hasEnricher("A diamond worth 300+ GP, which the spell consumes"), false);
  assert.equal(hasEnricher(""), false);
  assert.equal(hasEnricher(null), false);
});

test("an email-like @ or a lone bracket is not mistaken for an enricher", () => {
  assert.equal(hasEnricher("ask gm@table about [this]"), false);
});
