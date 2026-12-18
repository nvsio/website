import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PRIVY_TOKEN_COOKIE,
  readPrivyTokenCookie,
  resolveAuthToken,
} from "../lib/privy-token";

describe("readPrivyTokenCookie", () => {
  it("reads only the privy session cookie", () => {
    assert.equal(PRIVY_TOKEN_COOKIE, "privy-token");
    assert.equal(
      readPrivyTokenCookie({
        "privy-token": "session-token",
        "privy-id-token": "other-token",
      }),
      "session-token",
    );
  });

  it("returns undefined when the session cookie is absent", () => {
    assert.equal(readPrivyTokenCookie(undefined), undefined);
    assert.equal(readPrivyTokenCookie({}), undefined);
    assert.equal(
      readPrivyTokenCookie({ "privy-id-token": "other-token" }),
      undefined,
    );
  });
});

describe("resolveAuthToken", () => {
  it("returns undefined when both credentials are missing", () => {
    assert.equal(resolveAuthToken(undefined, undefined), undefined);
  });

  it("strips a single Bearer prefix from the authorization header", () => {
    assert.equal(
      resolveAuthToken("Bearer header-token", undefined),
      "header-token",
    );
    assert.equal(
      resolveAuthToken("Bearer Bearer header-token", undefined),
      "Bearer header-token",
    );
  });

  it("does not strip a bearer prefix that is missing the required space or casing", () => {
    assert.equal(resolveAuthToken("Bearer", undefined), "Bearer");
    assert.equal(
      resolveAuthToken("bearer header-token", undefined),
      "bearer header-token",
    );
    assert.equal(resolveAuthToken("header-token", undefined), "header-token");
  });

  it("keeps the remainder of the header after the prefix, including padding", () => {
    assert.equal(
      resolveAuthToken("Bearer  header-token", undefined),
      " header-token",
    );
    assert.equal(
      resolveAuthToken("Bearer header-token ", undefined),
      "header-token ",
    );
  });

  it("treats an empty bearer header as missing", () => {
    assert.equal(resolveAuthToken("Bearer ", undefined), "");
    assert.equal(resolveAuthToken("", undefined), "");
  });

  it("prefers the raw cookie over the authorization header", () => {
    assert.equal(
      resolveAuthToken("Bearer header-token", "cookie-token"),
      "cookie-token",
    );
  });

  it("does not strip a Bearer prefix from the cookie", () => {
    assert.equal(
      resolveAuthToken("Bearer header-token", "Bearer cookie-token"),
      "Bearer cookie-token",
    );
  });

  it("falls back to the header when the cookie is empty", () => {
    assert.equal(resolveAuthToken("Bearer header-token", ""), "header-token");
  });
});
