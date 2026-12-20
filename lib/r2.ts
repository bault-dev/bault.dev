import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const r2 = new S3Client({
	region: "auto",
	endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
	credentials: {
		accessKeyId: process.env.R2_ACCESS_KEY_ID!,
		secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
	},
});

export async function createSignedUploadUrl({
	storageKey,
	contentType,
	contentLength,
}: {
	storageKey: string;
	contentType: string;
	contentLength: number;
}) {
	return getSignedUrl(
		r2,
		new PutObjectCommand({
			Bucket: process.env.R2_BUCKET_NAME,
			Key: storageKey,
			ContentType: contentType,
			ContentLength: contentLength,
		}),
		{ expiresIn: 600 },
	);
}

export async function createSignedDownloadUrl(
	storageKey: string,
): Promise<{ success: true; url: string } | { success: false; error: string }> {
	try {
		const signedUrl = await getSignedUrl(
			r2,
			new GetObjectCommand({
				Bucket: process.env.R2_BUCKET_NAME,
				Key: storageKey,
			}),
			{ expiresIn: 3600 },
		);

		return { success: true as const, url: signedUrl };
	} catch (error) {
		console.error("Error generating download URL:", error);
		return {
			success: false as const,
			error: "Failed to generate signed URL",
		};
	}
}

export async function deleteStoredObject(storageKey: string) {
	await r2.send(
		new DeleteObjectCommand({
			Bucket: process.env.R2_BUCKET_NAME,
			Key: storageKey,
		}),
	);
}
