import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { resolveLoginGate } from "../lib/login-gate";

const claims = { userId: "user-id", sessionId: "session-id" };

describe("resolveLoginGate", () => {
  it("does not verify or redirect when the session cookie is missing", async () => {
    const verify = mock.fn(async () => claims);

    assert.deepEqual(await resolveLoginGate(undefined, verify), { props: {} });
    assert.deepEqual(await resolveLoginGate("", verify), { props: {} });
    assert.equal(verify.mock.calls.length, 0);
  });

  it("redirects to the dashboard when the session cookie verifies", async (t) => {
    const log = t.mock.method(console, "log", () => {});
    const verify = mock.fn(async () => claims);

    const result = await resolveLoginGate("cookie-token", verify);

    assert.deepEqual(result, {
      props: {},
      redirect: { destination: "/dashboard", permanent: false },
    });
    assert.equal(verify.mock.calls.length, 1);
    assert.deepEqual(verify.mock.calls[0]?.arguments, ["cookie-token"]);
    assert.deepEqual(log.mock.calls[0]?.arguments, [{ claims }]);
  });

  it("stays on the login page when verification fails", async (t) => {
    const log = t.mock.method(console, "log", () => {});
    const verify = mock.fn(async () => {
      throw new Error("invalid auth token");
    });

    const result = await resolveLoginGate("cookie-token", verify);

    assert.deepEqual(result, { props: {} });
    assert.equal(verify.mock.calls.length, 1);
    assert.equal(log.mock.calls.length, 0);
  });

  it("passes the cookie token through without stripping a Bearer prefix", async (t) => {
    t.mock.method(console, "log", () => {});
    const verify = mock.fn(async () => claims);

    await resolveLoginGate("Bearer cookie-token", verify);

    assert.deepEqual(verify.mock.calls[0]?.arguments, ["Bearer cookie-token"]);
  });
});
