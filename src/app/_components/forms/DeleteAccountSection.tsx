"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { deleteAccount } from "@/app/_actions/userActions";
import toast from "react-hot-toast";

export default function DeleteAccountSection() {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteAccount();
      toast.success("Account deleted.");
      await signOut({ callbackUrl: "/" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete account",
      );
      setDeleting(false);
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-red-200 bg-red-50/60 p-6 dark:border-red-900/60 dark:bg-red-950/20">
      <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">
        Danger Zone
      </h3>
      <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
        Permanently delete your account, saved recipes, meal plans, and shopping
        lists. This action cannot be undone.
      </p>

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-4 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-800/80 dark:bg-natural-cream dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Delete Account
        </button>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Yes, permanently delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={deleting}
            className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-natural-cream"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
