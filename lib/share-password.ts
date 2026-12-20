import { scryptSync, timingSafeEqual } from "node:crypto";

// Existing share passwords were hashed with this fixed salt. Keep it so
// previously stored hashes continue to verify.
const SHARE_PASSWORD_SALT = "bault-salt";
const SHARE_PASSWORD_KEYLEN = 64;

export function hashSharePassword(password: string): string {
	return scryptSync(
		password,
		SHARE_PASSWORD_SALT,
		SHARE_PASSWORD_KEYLEN,
	).toString("hex");
}

export function verifySharePassword(
	password: string,
	passwordHash: string,
): boolean {
	try {
		const derived = scryptSync(
			password,
			SHARE_PASSWORD_SALT,
			SHARE_PASSWORD_KEYLEN,
		);
		const stored = Buffer.from(passwordHash, "hex");
		if (stored.length !== derived.length) {
			return false;
		}
		return timingSafeEqual(stored, derived);
	} catch {
		return false;
	}
}
