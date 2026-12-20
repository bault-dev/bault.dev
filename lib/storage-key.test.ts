import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	buildStorageKey,
	getFileExtension,
	isStorageKeyForOrganization,
	isUuid,
} from "./storage-key";

describe("storage key helpers", () => {
	const orgId = "org_123";
	const fileId = "550e8400-e29b-41d4-a716-446655440000";

	it("builds a namespaced storage key from org, file id, and extension", () => {
		assert.equal(
			buildStorageKey(orgId, fileId, "notes.md"),
			`projects/${orgId}/${fileId}.md`,
		);
	});

	it("accepts keys that belong to the organization namespace", () => {
		assert.equal(
			isStorageKeyForOrganization(
				`projects/${orgId}/${fileId}.md`,
				orgId,
				fileId,
			),
			true,
		);
	});

	it("rejects keys from another organization", () => {
		assert.equal(
			isStorageKeyForOrganization(
				`projects/other-org/${fileId}.md`,
				orgId,
				fileId,
			),
			false,
		);
	});

	it("rejects path traversal and nested object names", () => {
		assert.equal(
			isStorageKeyForOrganization(
				`projects/${orgId}/../other-org/${fileId}.md`,
				orgId,
			),
			false,
		);
		assert.equal(
			isStorageKeyForOrganization(
				`projects/${orgId}/nested/${fileId}.md`,
				orgId,
			),
			false,
		);
	});

	it("rejects a key whose file id does not match", () => {
		assert.equal(
			isStorageKeyForOrganization(
				`projects/${orgId}/aaaaaaaa-e29b-41d4-a716-446655440000.md`,
				orgId,
				fileId,
			),
			false,
		);
	});

	it("validates UUID file ids", () => {
		assert.equal(isUuid(fileId), true);
		assert.equal(isUuid("not-a-uuid"), false);
	});

	it("rejects unsafe file extensions", () => {
		assert.throws(() => getFileExtension("notes.md/../../secret"));
	});
});
