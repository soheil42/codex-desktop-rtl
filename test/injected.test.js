import test from "node:test";
import assert from "node:assert/strict";
import { injectedCss, injectedScript } from "../src/injected.js";

test("injection includes RTL scripts and editor handling", () => {
  assert.match(injectedScript, /\\u0590-\\u08FF/);
  assert.match(injectedScript, /contenteditable/);
  assert.match(injectedScript, /MutationObserver/);
});

test("CSS preserves LTR code", () => {
  assert.match(injectedCss, /pre, code/);
  assert.match(injectedCss, /direction: ltr !important/);
});
