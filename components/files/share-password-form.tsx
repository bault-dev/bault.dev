"use client";

import { FileIcon, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { unlockShareLink } from "@/app/actions/files-actions";
import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface SharePasswordFormProps {
	token: string;
	fileName: string;
}

export function SharePasswordForm({ token, fileName }: SharePasswordFormProps) {
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const handleSubmit = async (formData: FormData) => {
		setPending(true);
		setError(null);

		try {
			const password = String(formData.get("password") || "");
			const result = await unlockShareLink(token, password);
			if (!result.success) {
				setError(result.error || "Incorrect password");
			}
		} catch {
			setError("Unable to verify the password. Please try again.");
		} finally {
			setPending(false);
		}
	};

	return (
		<div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground">
			<div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
				<div className="mb-6 flex flex-col items-center text-center">
					<div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10">
						<Lock className="size-6 text-primary" />
					</div>
					<h1 className="text-xl font-semibold">Password required</h1>
					<p className="mt-2 text-sm text-muted-foreground">
						Enter the password to open{" "}
						<span className="font-medium text-foreground">{fileName}</span>.
					</p>
				</div>

				<form action={handleSubmit} className="flex flex-col gap-4">
					<FieldGroup>
						<Field data-invalid={error ? true : undefined}>
							<FieldLabel htmlFor="share-password">Password</FieldLabel>
							<Input
								id="share-password"
								name="password"
								type="password"
								autoComplete="current-password"
								required
								aria-invalid={!!error}
								disabled={pending}
							/>
							{error ? (
								<FieldDescription className="text-destructive">
									{error}
								</FieldDescription>
							) : (
								<FieldDescription>
									This shared file is protected. The password is verified on the
									server before any download link is created.
								</FieldDescription>
							)}
						</Field>
					</FieldGroup>

					<Button type="submit" disabled={pending} className="w-full">
						{pending ? (
							<Loader2 data-icon="inline-start" className="animate-spin" />
						) : (
							<FileIcon data-icon="inline-start" />
						)}
						Unlock file
					</Button>
				</form>
			</div>
		</div>
	);
}
