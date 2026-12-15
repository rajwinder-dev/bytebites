"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useState } from "react";
import Input from "../ui/Input";
import { PrimaryButton } from "../ui/Buttons";
import MiniSpinner from "../ui/MiniSpinner";
import useUserAuth from "@/app/_hooks/useUserAuth";
import { SignUpForm } from "@/app/_types/FormData";
import { GoogleIcon } from "../ui/Icons";
import { signIn } from "next-auth/react";

const DEMO_EMAIL = "demo@bytebites.local";
const DEMO_PASSWORD = "DemoPassword123!";

function LoginForm() {
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpForm>();
  const { userSignIn, isSignPending, error } = useUserAuth();

  function handleSignIn(data: SignUpForm) {
    setRedirecting(true);
    userSignIn(data, {
      onError: () => {
        setRedirecting(false);
      },
      onSuccess: () => {
        setRedirecting(false);
      },
    });
    reset();
  }

  function handleDemoSignIn() {
    setRedirecting(true);
    userSignIn(
      {
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        username: "Demo Chef",
        confirmPassword: DEMO_PASSWORD,
      },
      {
        onError: () => setRedirecting(false),
        onSuccess: () => setRedirecting(false),
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-stone-200 bg-white/90 p-8 shadow-lg backdrop-blur dark:border-stone-700/60 dark:bg-natural-beige/95">
      <form onSubmit={handleSubmit((data) => handleSignIn(data))}>
        <h3 className="mb-1 text-center text-2xl font-semibold text-stone-900 dark:text-stone-100">
          Welcome back
        </h3>
        <p className="mb-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Sign in to your ByteBites kitchen
        </p>

        <div className="space-y-4">
          <div>
            <Input
              placeHolder="Email address"
              type="email"
              className="w-full p-2.5"
              disabled={isSignPending || redirecting}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email.message as string}
              </p>
            )}
          </div>

          <div>
            <Input
              placeHolder="Password"
              type="password"
              className="w-full p-2.5"
              disabled={isSignPending || redirecting}
              {...register("password", {
                required: "Password is required",
              })}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password.message as string}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <PrimaryButton
            type="submit"
            className="w-full"
            disabled={isSignPending || redirecting}
          >
            {redirecting ? <MiniSpinner /> : "Log in"}
          </PrimaryButton>

          <button
            type="button"
            onClick={handleDemoSignIn}
            disabled={isSignPending || redirecting}
            className="w-full rounded-xl border border-orange-300 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300 dark:hover:bg-orange-950/70"
          >
            Try Instant Demo Account
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-2.5 text-center text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="my-5 flex items-center gap-4">
          <hr className="w-full border-stone-200 dark:border-stone-700" />
          <p className="text-center text-xs uppercase tracking-wider text-stone-400">
            or
          </p>
          <hr className="w-full border-stone-200 dark:border-stone-700" />
        </div>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          onClick={() =>
            signIn("google", {
              callbackUrl: "/dashboard",
            })
          }
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <p className="mt-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/signUp"
            className="font-semibold text-primary hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}

export default LoginForm;
