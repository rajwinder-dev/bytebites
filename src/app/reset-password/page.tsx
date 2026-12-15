"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { resetPasswordAction } from "@/modules/auth/auth.actions";
import Input from "@/app/_components/ui/Input";
import { PrimaryButton } from "@/app/_components/ui/Buttons";
import MiniSpinner from "@/app/_components/ui/MiniSpinner";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPasswordAction(token, password);
      if (!res.success) {
        setError(res.error || "Unable to reset password.");
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white/90 p-8 shadow-lg backdrop-blur dark:border-stone-700/60 dark:bg-natural-beige/95">
        <h1 className="mb-2 text-center text-2xl font-semibold text-stone-900 dark:text-stone-100">
          Choose a new password
        </h1>
        <p className="mb-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Enter a new password for your ByteBites account.
        </p>

        {!token ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
            Missing reset token. Please request a new password reset link.
            <div className="mt-3">
              <Link
                href="/forgot-password"
                className="font-semibold text-primary underline"
              >
                Request Reset Link
              </Link>
            </div>
          </div>
        ) : success ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            Password updated! Redirecting you to login...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeHolder="New password (min 6 characters)"
              className="w-full p-2.5"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPassword(e.target.value)
              }
              disabled={loading}
              required
            />
            <Input
              type="password"
              placeHolder="Confirm new password"
              className="w-full p-2.5"
              value={confirmPassword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setConfirmPassword(e.target.value)
              }
              disabled={loading}
              required
            />

            {error && (
              <p className="text-center text-sm text-red-500">{error}</p>
            )}

            <PrimaryButton type="submit" className="w-full" disabled={loading}>
              {loading ? <MiniSpinner /> : "Update Password"}
            </PrimaryButton>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
