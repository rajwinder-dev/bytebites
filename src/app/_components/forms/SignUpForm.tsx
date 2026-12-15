"use client";
import { useForm } from "react-hook-form";
import Input from "../ui/Input";
import { PrimaryButton } from "../ui/Buttons";
import useUserAuth from "@/app/_hooks/useUserAuth";
import Link from "next/link";
import MiniSpinner from "../ui/MiniSpinner";
import { useState } from "react";
import { GoogleIcon } from "../ui/Icons";
import { signIn } from "next-auth/react";

type formData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

function SignUpForm() {
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<formData>();
  const { userSignUp, isSignUpPending, error } = useUserAuth();

  function handleSignUp(data: formData) {
    setRedirecting(true);
    userSignUp(data, {
      onSuccess: () => setRedirecting(false),
      onError: () => {
        setRedirecting(false);
        reset();
      },
    });
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-stone-200 bg-white/90 p-8 shadow-lg backdrop-blur dark:border-stone-700/60 dark:bg-natural-beige/95">
      <form onSubmit={handleSubmit(handleSignUp)}>
        <h3 className="mb-1 text-center text-2xl font-semibold text-stone-900 dark:text-stone-100">
          Create your account
        </h3>
        <p className="mb-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Start with 25 free AI recipe credits
        </p>

        <div className="space-y-4">
          <div>
            <Input
              placeHolder="Username"
              type="text"
              className="w-full p-2.5"
              disabled={isSignUpPending}
              {...register("username", { required: "Username is required" })}
            />
            {errors.username && (
              <p className="mt-1 text-xs text-red-500">
                {errors.username.message as string}
              </p>
            )}
          </div>

          <div>
            <Input
              placeHolder="Email address"
              type="email"
              className="w-full p-2.5"
              disabled={isSignUpPending}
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
              placeHolder="Password (min 6 characters)"
              type="password"
              className="w-full p-2.5"
              disabled={isSignUpPending}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password.message as string}
              </p>
            )}
          </div>

          <div>
            <Input
              placeHolder="Confirm password"
              type="password"
              className="w-full p-2.5"
              disabled={isSignUpPending}
              {...register("confirmPassword", {
                required: "Confirm Password is required",
                validate: (value, formValues) =>
                  value === formValues.password || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-500">
                {errors.confirmPassword.message as string}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <PrimaryButton
            type="submit"
            className="w-full"
            disabled={isSignUpPending || redirecting}
          >
            {redirecting ? <MiniSpinner /> : "Sign Up"}
          </PrimaryButton>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-2.5 text-center text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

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
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <p className="mt-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}

export default SignUpForm;
