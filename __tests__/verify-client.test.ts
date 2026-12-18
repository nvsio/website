import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { requestServerTokenVerification } from "../lib/verify-client";

function jsonResponse(body: unknown) {
  return {
    json: async () => body,
  };
}

describe("requestServerTokenVerification", () => {
  it("calls /api/verify without an Authorization header when there is no access token", async () => {
    const fetchImpl = mock.fn(async () =>
      jsonResponse({ error: "Missing auth token" }),
    );

    for (const accessToken of [undefined, null, ""]) {
      fetchImpl.mock.resetCalls();
      const body = await requestServerTokenVerification(accessToken, fetchImpl);
      assert.deepEqual(body, { error: "Missing auth token" });
      assert.deepEqual(fetchImpl.mock.calls[0]?.arguments, [
        "/api/verify",
        { headers: {} },
      ]);
    }
  });

  it("sends the access token as a bearer credential and returns the JSON body", async () => {
    const claims = { userId: "user-id" };
    const fetchImpl = mock.fn(async () => jsonResponse({ claims }));

    const body = await requestServerTokenVerification("tok.en+/=", fetchImpl);

    assert.deepEqual(body, { claims });
    assert.deepEqual(fetchImpl.mock.calls[0]?.arguments, [
      "/api/verify",
      { headers: { Authorization: "Bearer tok.en+/=" } },
    ]);
  });

  it("propagates a failed request", async () => {
    const fetchImpl = mock.fn(async () => {
      throw new Error("network down");
    });

    await assert.rejects(
      requestServerTokenVerification("access-token", fetchImpl),
      /network down/,
    );
  });
});
