import { and, desc, eq } from "drizzle-orm";
import { aiGeneratedRecipes, bitebytesRecipes, db } from "@/core/db";
import type { RecipeObject } from "@/app/_types/RecipeTypes";

export interface AiGeneratedRecipeHistoryItem extends RecipeObject {
  historyId: number;
  generatedAt: string;
  promptIngredients: string | null;
}

export async function recordAiGeneratedRecipe(
  userId: number,
  recipeId: number,
  promptIngredients?: string | null,
) {
  const [row] = await db
    .insert(aiGeneratedRecipes)
    .values({
      userId,
      recipeId,
      promptIngredients: promptIngredients?.trim() || null,
    })
    .returning();

  return row ?? null;
}

export async function getUserAiGeneratedRecipes(
  userId: number,
): Promise<AiGeneratedRecipeHistoryItem[]> {
  const rows = await db
    .select({
      historyId: aiGeneratedRecipes.id,
      generatedAt: aiGeneratedRecipes.createdAt,
      promptIngredients: aiGeneratedRecipes.promptIngredients,
      recipe: bitebytesRecipes,
    })
    .from(aiGeneratedRecipes)
    .innerJoin(
      bitebytesRecipes,
      eq(aiGeneratedRecipes.recipeId, bitebytesRecipes.id),
    )
    .where(eq(aiGeneratedRecipes.userId, userId))
    .orderBy(desc(aiGeneratedRecipes.createdAt));

  return rows.map((row) => ({
    ...(row.recipe as unknown as RecipeObject),
    historyId: row.historyId,
    generatedAt: row.generatedAt,
    promptIngredients: row.promptIngredients,
  }));
}

export async function deleteUserAiGeneratedRecipe(
  userId: number,
  historyId: number,
) {
  const deleted = await db
    .delete(aiGeneratedRecipes)
    .where(
      and(
        eq(aiGeneratedRecipes.id, historyId),
        eq(aiGeneratedRecipes.userId, userId),
      ),
    )
    .returning({ id: aiGeneratedRecipes.id });

  return deleted.length > 0;
}
