import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeAllowedDomain,
  isOriginAllowed,
  isSafeSitePath,
} from "../Utils/domain.js";

test("normalizes valid website domains and rejects URL paths", () => {
  assert.equal(normalizeAllowedDomain("example.com"), "example.com");
  assert.equal(normalizeAllowedDomain("https://www.example.com"), "www.example.com");
  assert.equal(normalizeAllowedDomain("localhost:5173"), "localhost:5173");
  assert.equal(normalizeAllowedDomain("https://example.com/path"), null);
  assert.equal(normalizeAllowedDomain("javascript:alert(1)"), null);
});

test("domain allowlist matches exact origins and rejects unlisted hosts", () => {
  const allowed = ["example.com", "localhost:5173"];
  assert.equal(isOriginAllowed("https://example.com", allowed), true);
  assert.equal(isOriginAllowed("http://localhost:5173", allowed), true);
  assert.equal(isOriginAllowed("https://shop.example.com", allowed), false);
  assert.equal(isOriginAllowed("https://evil.example", allowed), false);
  assert.equal(isOriginAllowed(null, allowed), false);
  assert.equal(isOriginAllowed(null, []), true);
});

test("navigation paths cannot escape the host website", () => {
  assert.equal(isSafeSitePath("/pricing"), true);
  assert.equal(isSafeSitePath("/products/item?id=5"), true);
  assert.equal(isSafeSitePath("//evil.example"), false);
  assert.equal(isSafeSitePath("https://evil.example"), false);
  assert.equal(isSafeSitePath("/\\\\evil.example"), false);
  assert.equal(isSafeSitePath("/bad\npath"), false);
});
