import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { handleAuthVerification } from "../lib/verify-request";

const claims = {
  appId: "app-id",
  issuer: "privy.io",
  issuedAt: 1_700_000_000,
  expiration: 1_700_003_600,
  sessionId: "session-id",
  userId: "user-id",
};

describe("handleAuthVerification", () => {
  it("rejects a request with no credentials before calling the verifier", async () => {
    const verify = mock.fn(async () => claims);

    const result = await handleAuthVerification(
      { headers: {}, cookies: {} },
      verify,
    );

    assert.deepEqual(result, {
      status: 401,
      body: { error: "Missing auth token" },
    });
    assert.equal(verify.mock.calls.length, 0);
  });

  it("rejects an empty bearer token before calling the verifier", async () => {
    const verify = mock.fn(async () => claims);

    const result = await handleAuthVerification(
      { headers: { authorization: "Bearer " }, cookies: {} },
      verify,
    );

    assert.deepEqual(result, {
      status: 401,
      body: { error: "Missing auth token" },
    });
    assert.equal(verify.mock.calls.length, 0);
  });

  it("verifies the bearer token and returns the claims unchanged", async () => {
    const verify = mock.fn(async () => claims);

    const result = await handleAuthVerification(
      { headers: { authorization: "Bearer header-token" }, cookies: {} },
      verify,
    );

    assert.deepEqual(verify.mock.calls[0]?.arguments, ["header-token"]);
    assert.deepEqual(result, { status: 200, body: { claims } });
  });

  it("verifies the session cookie and ignores a different cookie name", async () => {
    const verify = mock.fn(async () => claims);

    const result = await handleAuthVerification(
      {
        headers: {},
        cookies: {
          "privy-id-token": "wrong-cookie",
          "privy-token": "cookie-token",
        },
      },
      verify,
    );

    assert.equal(verify.mock.calls.length, 1);
    assert.deepEqual(verify.mock.calls[0]?.arguments, ["cookie-token"]);
    assert.deepEqual(result, { status: 200, body: { claims } });
  });

  it("does not fall back to the bearer token when the cookie is rejected", async () => {
    const verify = mock.fn(async (token: string) => {
      assert.equal(token, "stale-cookie");
      throw new Error("invalid auth token");
    });

    const result = await handleAuthVerification(
      {
        headers: { authorization: "Bearer header-token" },
        cookies: { "privy-token": "stale-cookie" },
      },
      verify,
    );

    assert.equal(verify.mock.calls.length, 1);
    assert.deepEqual(result, {
      status: 401,
      body: { error: "invalid auth token" },
    });
  });

  it("returns the message from a non-Error rejection", async () => {
    const verify = mock.fn(async () => {
      throw { message: "expired" };
    });

    const result = await handleAuthVerification(
      { headers: { authorization: "Bearer header-token" }, cookies: {} },
      verify,
    );

    assert.deepEqual(result, { status: 401, body: { error: "expired" } });
  });
});
