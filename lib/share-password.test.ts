import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashSharePassword, verifySharePassword } from "./share-password";
import { createShareUnlockValue, verifyShareUnlockValue } from "./share-unlock";

describe("share password helpers", () => {
	it("verifies a matching password against the stored hash", () => {
		const hash = hashSharePassword("correct-horse");
		assert.equal(verifySharePassword("correct-horse", hash), true);
	});

	it("rejects an incorrect password", () => {
		const hash = hashSharePassword("correct-horse");
		assert.equal(verifySharePassword("wrong-password", hash), false);
	});

	it("rejects a malformed hash", () => {
		assert.equal(verifySharePassword("correct-horse", "not-a-hash"), false);
	});
});

describe("share unlock cookie helpers", () => {
	it("accepts a cookie value minted for the same token and hash", () => {
		const token = "abc123";
		const hash = hashSharePassword("correct-horse");
		const value = createShareUnlockValue(token, hash);
		assert.equal(verifyShareUnlockValue(token, hash, value), true);
	});

	it("rejects a cookie value for a different token or missing cookie", () => {
		const hash = hashSharePassword("correct-horse");
		const value = createShareUnlockValue("token-a", hash);
		assert.equal(verifyShareUnlockValue("token-b", hash, value), false);
		assert.equal(verifyShareUnlockValue("token-a", hash, undefined), false);
	});
});
