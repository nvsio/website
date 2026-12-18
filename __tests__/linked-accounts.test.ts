import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canRemoveLinkedAccount } from "../lib/linked-accounts";

describe("canRemoveLinkedAccount", () => {
  it("keeps the last linked account", () => {
    assert.equal(canRemoveLinkedAccount(undefined), false);
    assert.equal(canRemoveLinkedAccount(null), false);
    assert.equal(canRemoveLinkedAccount([]), false);
    assert.equal(canRemoveLinkedAccount([{ type: "email" }]), false);
  });

  it("allows unlinking only when another account would remain", () => {
    assert.equal(
      canRemoveLinkedAccount([{ type: "email" }, { type: "wallet" }]),
      true,
    );
    assert.equal(
      canRemoveLinkedAccount([
        { type: "email" },
        { type: "wallet" },
        { type: "google" },
      ]),
      true,
    );
  });
});
