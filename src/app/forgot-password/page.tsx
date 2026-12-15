"use client";

import { useState } from "react";
import Link from "next/link";
import { requestPasswordResetAction } from "@/modules/auth/auth.actions";
import Input from "@/app/_components/ui/Input";
import { PrimaryButton } from "@/app/_components/ui/Buttons";
import MiniSpinner from "@/app/_components/ui/MiniSpinner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    demoResetUrl?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await requestPasswordResetAction(email);
      setResult(res);
    } catch {
      setResult({
        success: false,
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white/90 p-8 shadow-lg backdrop-blur dark:border-stone-700/60 dark:bg-natural-beige/95">
        <h1 className="mb-2 text-center text-2xl font-semibold text-stone-900 dark:text-stone-100">
          Reset your password
        </h1>
        <p className="mb-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Enter your account email and we&apos;ll send you a reset link via SMTP.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            placeHolder="you@example.com"
            className="w-full p-2.5"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setEmail(e.target.value)
            }
            disabled={loading}
            required
          />

          <PrimaryButton type="submit" className="w-full" disabled={loading}>
            {loading ? <MiniSpinner /> : "Send Reset Link"}
          </PrimaryButton>
        </form>

        {result && (
          <div
            className={`mt-5 rounded-xl border p-4 text-sm ${
              result.success
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            }`}
          >
            <p>{result.message}</p>
            {result.demoResetUrl && (
              <div className="mt-3">
                <Link
                  href={result.demoResetUrl}
                  className="inline-block font-semibold text-orange-600 underline hover:text-orange-700 dark:text-orange-400"
                >
                  Open Demo Reset Link &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
