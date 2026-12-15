"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  HiOutlineClock,
  HiOutlinePlus,
  HiOutlineSearch,
  HiOutlineSparkles,
  HiOutlineTrash,
  HiOutlineUsers,
  HiOutlineX,
} from "react-icons/hi";
import { IoDiamondOutline } from "react-icons/io5";
import toast from "react-hot-toast";
import { useRecipeData } from "@/app/_context/RecipeDataContext";
import { makeARecipe } from "@/app/_actions/recipesActions";
import { recipeCost } from "@/app/_config/aiConfig";
import { ImageElement } from "@/app/_components/ui/ImageElement";
import RecipeCardButtons from "@/app/_components/features/recipe/RecipeCardButtons";
import { PrimaryButton, SecondaryButton } from "@/app/_components/ui/Buttons";
import Input from "@/app/_components/ui/Input";
import MiniSpinner from "@/app/_components/ui/MiniSpinner";
import type { AiGeneratedRecipeHistoryItem } from "@/modules/recipes/ai-history.service";
import type { RecipeObject } from "@/app/_types/RecipeTypes";

interface AiRecipesHistoryProps {
  initialHistory: AiGeneratedRecipeHistoryItem[];
}

export default function AiRecipesHistory({
  initialHistory,
}: AiRecipesHistoryProps) {
  const {
    aiRecipesHistory,
    isLoadingAiRecipes,
    markAiRecipesAsSeen,
    deleteAiRecipe,
    isDeletingAiRecipe,
    notifyAiRecipeReady,
  } = useRecipeData();

  const [searchQuery, setSearchQuery] = useState("");
  const [showGenerator, setShowGenerator] = useState(false);
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    markAiRecipesAsSeen();
  }, [markAiRecipesAsSeen]);

  const recipes =
    isLoadingAiRecipes && aiRecipesHistory.length === 0
      ? initialHistory
      : aiRecipesHistory;

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.promptIngredients?.toLowerCase().includes(q),
    );
  }, [recipes, searchQuery]);

  function handleAddIngredient(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const cleaned = ingredientInput.trim();
    if (!cleaned) return;
    const parts = cleaned
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    setIngredients((prev) => {
      const next = [...prev];
      for (const part of parts) {
        if (!next.some((i) => i.toLowerCase() === part.toLowerCase())) {
          next.push(part);
        }
      }
      return next;
    });
    setIngredientInput("");
  }

  function handleRemoveIngredient(name: string) {
    setIngredients((prev) => prev.filter((item) => item !== name));
  }

  async function handleQuickGenerate() {
    if (ingredients.length < 3) {
      toast.error("Please add at least 3 ingredients to generate a recipe.");
      return;
    }
    setIsGenerating(true);
    try {
      const output = await makeARecipe({
        ingredient: ingredients.map((value) => ({ value })),
      });
      if (output && "error" in output && output.error) {
        toast.error(String(output.error));
        return;
      }
      notifyAiRecipeReady(output as unknown as RecipeObject);
      markAiRecipesAsSeen();
      setIngredients([]);
      setShowGenerator(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to generate AI recipe",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-stone-200 pb-6 dark:border-stone-700/60 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary dark:bg-primary/20 dark:text-accent">
              <HiOutlineSparkles className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
              AI Generated Recipes
            </h1>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary dark:bg-primary/20 dark:text-accent">
              {recipes.length}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
            Your personal history of AI-crafted recipes. Revisit details,
            bookmark favorites, or generate a new dish.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton
            type="button"
            onClick={() => setShowGenerator((prev) => !prev)}
            className="flex items-center gap-2 text-sm"
          >
            <HiOutlineSparkles className="h-4 w-4" />
            <span>{showGenerator ? "Close Generator" : "New AI Recipe"}</span>
          </PrimaryButton>
          <Link
            href="/"
            className="rounded-md border border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-natural-beige"
          >
            Explore Ingredients
          </Link>
        </div>
      </div>

      {/* Inline Quick AI Recipe Generator */}
      {showGenerator && (
        <section className="mb-8 rounded-2xl border border-primary/30 bg-white/90 p-6 shadow-sm dark:border-accent/30 dark:bg-natural-beige/90">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
                Generate a New AI Recipe
              </h2>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                Add at least 3 ingredients you have on hand (separate with
                commas or press Add). Costs {recipeCost} points.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGenerator(false)}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-natural-cream dark:hover:text-stone-200"
              aria-label="Close generator"
            >
              <HiOutlineX className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={handleAddIngredient}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <Input
              type="text"
              placeHolder="e.g. chicken breast, garlic, spinach"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              disabled={isGenerating}
              className="flex-1 px-3 py-2 text-sm"
            />
            <SecondaryButton
              type="submit"
              disabled={isGenerating || !ingredientInput.trim()}
              className="flex items-center justify-center gap-1.5 text-sm"
            >
              <HiOutlinePlus className="h-4 w-4" />
              Add
            </SecondaryButton>
          </form>

          {ingredients.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {ingredients.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary dark:bg-primary/20 dark:text-accent"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(item)}
                    disabled={isGenerating}
                    aria-label={`Remove ${item}`}
                    className="rounded-full hover:text-stone-900 dark:hover:text-white"
                  >
                    <HiOutlineX className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-stone-200 pt-4 dark:border-stone-700/60">
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {ingredients.length}/3 minimum ingredients selected
            </span>
            <PrimaryButton
              type="button"
              onClick={handleQuickGenerate}
              disabled={isGenerating || ingredients.length < 3}
              className="flex items-center gap-2 text-sm"
            >
              {isGenerating ? (
                <>
                  <MiniSpinner />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <HiOutlineSparkles className="h-4 w-4" />
                  <span>Generate Recipe</span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-black/15 px-2 py-0.5 text-xs">
                    <IoDiamondOutline className="h-3 w-3" />
                    {recipeCost}
                  </span>
                </>
              )}
            </PrimaryButton>
          </div>
        </section>
      )}

      {/* Search bar (shown when history has items) */}
      {recipes.length > 0 && (
        <div className="relative mb-6 max-w-md">
          <HiOutlineSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            type="text"
            placeHolder="Search history by recipe title or ingredient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-9 pr-3 text-sm"
          />
        </div>
      )}

      {/* Empty State */}
      {recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center dark:border-stone-700 dark:bg-natural-beige/60">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary dark:bg-primary/20 dark:text-accent">
            <HiOutlineSparkles className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            No AI recipes generated yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">
            Pick ingredients you have at home and let AI craft a custom recipe
            for you. Every recipe you create will be saved here automatically.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <PrimaryButton
              type="button"
              onClick={() => setShowGenerator(true)}
              className="flex items-center gap-2 text-sm"
            >
              <HiOutlineSparkles className="h-4 w-4" />
              Generate Your First Recipe
            </PrimaryButton>
            <Link
              href="/"
              className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-natural-cream"
            >
              Use Ingredient Filter
            </Link>
          </div>
        </div>
      ) : filteredRecipes.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white/70 p-10 text-center dark:border-stone-700/60 dark:bg-natural-beige/70">
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No AI recipes match &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map((item) => {
            const promptTags = item.promptIngredients
              ? item.promptIngredients
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [];

            let timeAgo = "";
            try {
              if (item.generatedAt) {
                timeAgo = formatDistanceToNow(new Date(item.generatedAt), {
                  addSuffix: true,
                });
              }
            } catch {
              timeAgo = "";
            }

            return (
              <article
                key={item.historyId}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white/85 shadow-sm transition hover:shadow-md dark:border-stone-700/60 dark:bg-natural-beige/90"
              >
                <Link
                  href={`/recipeDetail?recipeId=${item.id}`}
                  className="relative block h-48 w-full overflow-hidden bg-stone-100 dark:bg-natural-cream"
                >
                  <ImageElement
                    src={item.image || "/missingImage.jpg"}
                    alt={item.title || "AI Generated Recipe"}
                    className="object-cover transition-transform duration-300 group-hover:scale-105 dark:brightness-90"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-orange-200 backdrop-blur-sm">
                    <HiOutlineSparkles className="h-3.5 w-3.5" />
                    AI Crafted
                  </span>
                  {timeAgo && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] text-stone-100 backdrop-blur-sm">
                      {timeAgo}
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <Link
                    href={`/recipeDetail?recipeId=${item.id}`}
                    className="line-clamp-2 text-base font-semibold text-stone-900 transition hover:text-primary dark:text-stone-100 dark:hover:text-accent"
                  >
                    {item.title}
                  </Link>

                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
                    {item.readyInMinutes ? (
                      <span className="inline-flex items-center gap-1">
                        <HiOutlineClock className="h-3.5 w-3.5" />
                        {item.readyInMinutes} min
                      </span>
                    ) : null}
                    {item.servings ? (
                      <span className="inline-flex items-center gap-1">
                        <HiOutlineUsers className="h-3.5 w-3.5" />
                        {item.servings} servings
                      </span>
                    ) : null}
                    {item.vegetarian !== undefined &&
                      item.vegetarian !== null && (
                        <span>
                          {item.vegetarian ? "🍀 Veg" : "🥩 Non-veg"}
                        </span>
                      )}
                  </div>

                  {promptTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {promptTags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600 dark:bg-natural-cream dark:text-stone-300"
                        >
                          {tag}
                        </span>
                      ))}
                      {promptTags.length > 5 && (
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-500 dark:bg-natural-cream dark:text-stone-400">
                          +{promptTags.length - 5} more
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-200 pt-4 dark:border-stone-700/60">
                    <div onClick={(e) => e.stopPropagation()}>
                      <RecipeCardButtons recipeData={item} />
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/recipeDetail?recipeId=${item.id}`}
                        className="rounded-lg bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/25 dark:bg-primary/20 dark:text-accent dark:hover:bg-primary/30"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        disabled={isDeletingAiRecipe}
                        onClick={() => deleteAiRecipe(item.historyId)}
                        title="Remove from history"
                        aria-label={`Remove ${item.title} from history`}
                        className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
