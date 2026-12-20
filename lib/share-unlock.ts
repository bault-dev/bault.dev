import { createHmac, timingSafeEqual } from "node:crypto";

const SHARE_UNLOCK_MAX_AGE_SECONDS = 60 * 60;

export function getShareUnlockCookieName(token: string): string {
	return `bault_share_unlock_${token}`;
}

export function getShareUnlockCookieOptions() {
	return {
		httpOnly: true,
		sameSite: "lax" as const,
		secure: process.env.NODE_ENV === "production",
		path: "/",
		maxAge: SHARE_UNLOCK_MAX_AGE_SECONDS,
	};
}

function getShareUnlockSecret(): string {
	const secret = process.env.BETTER_AUTH_SECRET;
	if (secret) {
		return secret;
	}
	if (process.env.NODE_ENV !== "production") {
		return "dev-share-unlock-secret";
	}
	throw new Error("BETTER_AUTH_SECRET is required to unlock shared files");
}

export function createShareUnlockValue(
	token: string,
	passwordHash: string,
): string {
	return createHmac("sha256", getShareUnlockSecret())
		.update(`${token}:${passwordHash}`)
		.digest("hex");
}

export function verifyShareUnlockValue(
	token: string,
	passwordHash: string,
	value: string | undefined,
): boolean {
	if (!value) {
		return false;
	}

	const expected = createShareUnlockValue(token, passwordHash);
	const actualBuffer = Buffer.from(value);
	const expectedBuffer = Buffer.from(expected);
	if (actualBuffer.length !== expectedBuffer.length) {
		return false;
	}
	return timingSafeEqual(actualBuffer, expectedBuffer);
}
