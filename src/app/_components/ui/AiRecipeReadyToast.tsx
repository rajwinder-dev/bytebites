"use client";

import toast from "react-hot-toast";
import { HiOutlineSparkles, HiOutlineX } from "react-icons/hi";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

interface AiRecipeToastPayload {
  id?: number;
  title?: string;
}

export function showAiRecipeReadyToast(
  recipe: AiRecipeToastPayload,
  router: AppRouterInstance,
) {
  const recipeTitle = recipe.title || "Your new AI recipe";
  const detailHref = recipe.id
    ? `/recipeDetail?recipeId=${recipe.id}`
    : "/ai-recipes";

  toast.custom(
    (t) => (
      <div
        className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-primary/40 bg-white p-4 shadow-xl ring-1 ring-black/5 transition-all dark:border-accent/40 dark:bg-natural-beige ${
          t.visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary dark:bg-primary/20 dark:text-accent">
          <HiOutlineSparkles className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              AI Recipe Ready!
            </p>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-natural-cream dark:hover:text-stone-200"
            >
              <HiOutlineX className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-0.5 truncate text-xs text-stone-600 dark:text-stone-300">
            {recipeTitle} — saved to your AI Recipes history.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                router.push(detailHref);
              }}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-accent dark:text-stone-950"
            >
              View Recipe
            </button>
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                router.push("/ai-recipes");
              }}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-600 dark:text-stone-200 dark:hover:bg-natural-cream"
            >
              Open History
            </button>
          </div>
        </div>
      </div>
    ),
    {
      duration: 8000,
      position: "bottom-right",
    },
  );
}
