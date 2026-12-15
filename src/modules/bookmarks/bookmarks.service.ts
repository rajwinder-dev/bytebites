import { and, eq, desc } from "drizzle-orm";
import { db, savedRecipes, likedRecipes, bitebytesRecipes } from "@/core/db";
import { addRecipeToDB } from "@/modules/recipes/recipe.service";
import type { RecipeObject } from "@/app/_types/RecipeTypes";

export async function getSavedRecipesForUser(userId: number) {
  const rows = await db
    .select({
      id: savedRecipes.id,
      created_at: savedRecipes.createdAt,
      userId: savedRecipes.userId,
      quantity: savedRecipes.quantity,
      recipeId: savedRecipes.recipeId,
      bitebytesRecipes: {
        id: bitebytesRecipes.id,
        title: bitebytesRecipes.title,
        image: bitebytesRecipes.image,
        readyInMinutes: bitebytesRecipes.readyInMinutes,
        extendedIngredients: bitebytesRecipes.extendedIngredients,
        servings: bitebytesRecipes.servings,
        summary: bitebytesRecipes.summary,
        cuisines: bitebytesRecipes.cuisines,
        created_at: bitebytesRecipes.createdAt,
      },
    })
    .from(savedRecipes)
    .innerJoin(
      bitebytesRecipes,
      eq(savedRecipes.recipeId, bitebytesRecipes.id),
    )
    .where(eq(savedRecipes.userId, userId))
    .orderBy(desc(savedRecipes.createdAt));

  return rows.map((row) => ({
    ...row,
    bitebytesRecipes: row.bitebytesRecipes as unknown as RecipeObject,
  }));
}

export async function getLikedRecipesForUser(
  userId: number,
): Promise<RecipeObject[]> {
  const rows = await db
    .select({
      id: bitebytesRecipes.id,
      title: bitebytesRecipes.title,
      servings: bitebytesRecipes.servings,
      readyInMinutes: bitebytesRecipes.readyInMinutes,
      pricePerServing: bitebytesRecipes.pricePerServing,
      image: bitebytesRecipes.image,
      created_at: bitebytesRecipes.createdAt,
    })
    .from(likedRecipes)
    .innerJoin(
      bitebytesRecipes,
      eq(likedRecipes.recipeId, bitebytesRecipes.id),
    )
    .where(eq(likedRecipes.userId, userId))
    .orderBy(desc(likedRecipes.createdAt));

  return rows as unknown as RecipeObject[];
}

export async function toggleSavedRecipeForUser(
  userId: number,
  recipeId: number,
  remove: boolean,
  recipeObject?: RecipeObject | null,
  fetchRecipeDetails?: (id: number) => Promise<RecipeObject>,
) {
  if (remove) {
    return db
      .delete(savedRecipes)
      .where(
        and(
          eq(savedRecipes.userId, userId),
          eq(savedRecipes.recipeId, Number(recipeId)),
        ),
      )
      .returning();
  }

  let data = recipeObject;
  if (!data || data.sourceUrl) {
    if (fetchRecipeDetails) {
      data = await fetchRecipeDetails(Number(recipeId));
    }
  }
  if (!data) throw new Error("Recipe data not found");

  await addRecipeToDB(data);

  const [inserted] = await db
    .insert(savedRecipes)
    .values({ recipeId: Number(data.id), userId })
    .onConflictDoNothing()
    .returning();

  return inserted ?? data;
}

export async function toggleLikedRecipeForUser(
  userId: number,
  recipeId: number,
  remove: boolean,
  recipeObject?: RecipeObject | null,
  fetchRecipeDetails?: (id: number) => Promise<RecipeObject>,
) {
  if (remove) {
    return db
      .delete(likedRecipes)
      .where(
        and(
          eq(likedRecipes.userId, userId),
          eq(likedRecipes.recipeId, Number(recipeId)),
        ),
      )
      .returning();
  }

  let data = recipeObject;
  if (!data || data.sourceUrl) {
    if (fetchRecipeDetails) {
      data = await fetchRecipeDetails(Number(recipeId));
    }
  }
  if (!data) throw new Error("Recipe data not found");

  await addRecipeToDB(data);

  const [inserted] = await db
    .insert(likedRecipes)
    .values({ recipeId: Number(data.id), userId })
    .onConflictDoNothing()
    .returning();

  return inserted ?? data;
}
