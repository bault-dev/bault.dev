const UUID_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
	return UUID_PATTERN.test(value);
}

export function getFileExtension(fileName: string): string {
	const extension = fileName.split(".").pop() ?? "";
	if (
		!extension ||
		extension.includes("/") ||
		extension.includes("\\") ||
		extension.includes("..")
	) {
		throw new Error("Invalid file name");
	}
	return extension;
}

export function buildStorageKey(
	organizationId: string,
	fileId: string,
	fileName: string,
): string {
	return `projects/${organizationId}/${fileId}.${getFileExtension(fileName)}`;
}

export function isStorageKeyForOrganization(
	storageKey: string,
	organizationId: string,
	fileId?: string,
): boolean {
	if (
		!storageKey ||
		!organizationId ||
		storageKey.includes("..") ||
		storageKey.includes("\\")
	) {
		return false;
	}

	const prefix = `projects/${organizationId}/`;
	if (!storageKey.startsWith(prefix)) {
		return false;
	}

	const objectName = storageKey.slice(prefix.length);
	if (!objectName || objectName.includes("/")) {
		return false;
	}

	if (fileId && !objectName.startsWith(`${fileId}.`)) {
		return false;
	}

	return true;
}
