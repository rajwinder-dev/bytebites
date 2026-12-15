"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRecipeFilter } from "../_context/RecipeFilterContext";
import {
  deleteAiRecipeHistoryItem,
  getAiRecipeHistory,
  makeARecipe,
} from "../_actions/recipesActions";
import toast from "react-hot-toast";
import { useCallback, useEffect, useState } from "react";
import { getSessionStorage } from "../_helper/clientheper";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { showAiRecipeReadyToast } from "../_components/ui/AiRecipeReadyToast";
import type { AiGeneratedRecipeHistoryItem } from "@/modules/recipes/ai-history.service";
import type { RecipeObject } from "../_types/RecipeTypes";

const UNREAD_KEY = "unreadAiRecipesCount";

function useGenerateRecipe() {
  const [generatedRecipe, setGeneratedRecipe] = useState<
    RecipeObject | undefined
  >();
  const [unreadAiRecipesCount, setUnreadAiRecipesCount] = useState<number>(0);
  const { selectedIngredients } = useRecipeFilter();
  const queryClient = useQueryClient();
  const session = useSession();
  const router = useRouter();
  const userId = session.data?.user?.id;
  const ingredientArray = [...new Set(selectedIngredients)];

  useEffect(() => {
    try {
      const storedCount = Number(sessionStorage.getItem(UNREAD_KEY) || "0");
      if (Number.isFinite(storedCount) && storedCount > 0) {
        setUnreadAiRecipesCount(storedCount);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const {
    data: aiRecipesHistory = [],
    isLoading: isLoadingAiRecipes,
  } = useQuery<AiGeneratedRecipeHistoryItem[]>({
    queryKey: ["aiGeneratedRecipes", userId],
    queryFn: () => getAiRecipeHistory(),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });

  const notifyAiRecipeReady = useCallback(
    (recipe: RecipeObject) => {
      setGeneratedRecipe(recipe);
      try {
        sessionStorage.setItem("generatedRecipe", JSON.stringify(recipe));
      } catch {
        // ignore storage errors
      }
      setUnreadAiRecipesCount((prev) => {
        const next = prev + 1;
        try {
          sessionStorage.setItem(UNREAD_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["aiGeneratedRecipes"] });
      queryClient.invalidateQueries({ queryKey: ["userData"] });
      showAiRecipeReadyToast(recipe, router);
    },
    [queryClient, router],
  );

  const markAiRecipesAsSeen = useCallback(() => {
    setUnreadAiRecipesCount(0);
    try {
      sessionStorage.removeItem(UNREAD_KEY);
    } catch {
      // ignore
    }
  }, []);

  const { mutate: generateRecipe, status } = useMutation({
    mutationFn: async () => {
      if (!session.data?.user) throw new Error("You need to Login");
      if (ingredientArray.length < 3)
        throw new Error("At least 3 ingredients are required");
      return await makeARecipe({
        ingredient: ingredientArray.map((value) => ({ value })),
      });
    },
    onSuccess: (output) => {
      if (output && "error" in output && output.error) {
        toast.error(String(output.error));
        return;
      }
      notifyAiRecipeReady(output as unknown as RecipeObject);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutate: deleteAiRecipe, isPending: isDeletingAiRecipe } = useMutation(
    {
      mutationFn: (historyId: number) => deleteAiRecipeHistoryItem(historyId),
      onSuccess: () => {
        toast.success("Removed from AI recipe history");
        queryClient.invalidateQueries({ queryKey: ["aiGeneratedRecipes"] });
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete recipe from history");
      },
    },
  );

  useEffect(() => {
    const data = getSessionStorage("generatedRecipe");
    if (data) setGeneratedRecipe(data);
  }, [status]);

  return {
    generateRecipe,
    status,
    generatedRecipe,
    aiRecipesHistory,
    isLoadingAiRecipes,
    unreadAiRecipesCount,
    markAiRecipesAsSeen,
    deleteAiRecipe,
    isDeletingAiRecipe,
    notifyAiRecipeReady,
  };
}

export { useGenerateRecipe };
