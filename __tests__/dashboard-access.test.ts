import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveDashboardAccess } from "../lib/dashboard-access";

describe("resolveDashboardAccess", () => {
  it("waits while Privy is still initializing, even if the session looks logged out", () => {
    assert.equal(resolveDashboardAccess(false, false), "loading");
    assert.equal(resolveDashboardAccess(false, true), "loading");
  });

  it("redirects to login only after Privy is ready and the user is unauthenticated", () => {
    assert.equal(resolveDashboardAccess(true, false), "redirect");
  });

  it("allows the dashboard only when Privy is ready and the user is authenticated", () => {
    assert.equal(resolveDashboardAccess(true, true), "allow");
  });
});
