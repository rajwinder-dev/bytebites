import { eq, ilike, desc } from "drizzle-orm";
import { db, bitebytesRecipes, extendedIngredients } from "@/core/db";
import { uploadImageToStorage } from "@/core/storage/r2";
import type {
  ExtendedIngredients,
  RecipeObject,
} from "@/app/_types/RecipeTypes";

export async function getRecipeFromDB(recipeId: number) {
  const rows = await db
    .select()
    .from(bitebytesRecipes)
    .where(eq(bitebytesRecipes.id, Number(recipeId)))
    .limit(1);
  return { recipeData: rows[0] ?? null, error: null };
}

export async function addRecipeToDB(recipeObject: RecipeObject) {
  const recipeId = Number(recipeObject.id);
  if (!Number.isFinite(recipeId)) {
    throw new Error("Invalid recipe ID");
  }

  const existing = await db
    .select({ id: bitebytesRecipes.id })
    .from(bitebytesRecipes)
    .where(eq(bitebytesRecipes.id, recipeId))
    .limit(1);

  if (existing.length > 0) {
    return existing;
  }

  const inserted = await db
    .insert(bitebytesRecipes)
    .values({
      id: recipeId,
      image: recipeObject.image ?? null,
      title: recipeObject.title ?? null,
      readyInMinutes: recipeObject.readyInMinutes ?? null,
      servings: recipeObject.servings ?? null,
      sourceUrl: recipeObject.sourceUrl ?? null,
      vegetarian: recipeObject.vegetarian ?? null,
      vegan: recipeObject.vegan ?? null,
      glutenFree: recipeObject.glutenFree ?? null,
      dairyFree: recipeObject.dairyFree ?? null,
      veryHealthy: recipeObject.veryHealthy ?? null,
      cheap: recipeObject.cheap ?? null,
      veryPopular: recipeObject.veryPopular ?? null,
      sustainable: recipeObject.sustainable ?? null,
      lowFodmap: recipeObject.lowFodmap ?? null,
      weightWatcherSmartPoints: recipeObject.weightWatcherSmartPoints ?? null,
      gaps: recipeObject.gaps ?? null,
      preparationMinutes:
        recipeObject.preparationMinutes != null
          ? String(recipeObject.preparationMinutes)
          : null,
      cookingMinutes:
        recipeObject.cookingMinutes != null
          ? String(recipeObject.cookingMinutes)
          : null,
      aggregateLikes: recipeObject.aggregateLikes ?? null,
      healthScore: recipeObject.healthScore ?? null,
      creditsText: recipeObject.creditsText ?? null,
      license: recipeObject.license ?? null,
      sourceName: recipeObject.sourceName ?? null,
      pricePerServing:
        recipeObject.pricePerServing != null
          ? String(recipeObject.pricePerServing)
          : null,
      extendedIngredients: (recipeObject.extendedIngredients ??
        []) as unknown as Record<string, unknown>[],
      summary: recipeObject.summary ?? null,
      cuisines: (recipeObject.cuisines ?? []) as unknown as Record<
        string,
        unknown
      >[],
      dishTypes: (recipeObject.dishTypes ?? []) as unknown as Record<
        string,
        unknown
      >[],
      diets: (recipeObject.diets ?? []) as unknown as Record<string, unknown>[],
      occasions: (recipeObject.occasions ?? []) as unknown as Record<
        string,
        unknown
      >[],
      winePairing:
        ((recipeObject as unknown as { winePairing?: unknown }).winePairing ??
          null) as unknown,
      instructions: recipeObject.instructions ?? null,
      analyzedInstructions: (recipeObject.analyzedInstructions ??
        []) as unknown as Record<string, unknown>[],
      originalId:
        recipeObject.originalId != null ? String(recipeObject.originalId) : null,
      spoonacularScore: recipeObject.spoonacularScore ?? null,
      spoonacularSourceUrl: recipeObject.spoonacularSourceUrl ?? null,
      imageType: recipeObject.imageType ?? null,
      language:
        (recipeObject as unknown as { language?: string }).language ?? null,
    })
    .onConflictDoNothing()
    .returning();

  if (
    inserted.length > 0 &&
    Array.isArray(recipeObject.extendedIngredients) &&
    recipeObject.extendedIngredients.length > 0
  ) {
    const ingredientRows = recipeObject.extendedIngredients.map((item, idx) => ({
      id: Number(item.id) || recipeId * 100 + idx,
      recipeId,
      aisle: item.aisle ?? null,
      image: item.image ?? null,
      consistency: item.consistency ?? null,
      name: item.name ?? null,
      nameClean: item.nameClean ?? null,
      original: item.original ?? null,
      originalName: item.originalName ?? null,
      amount: typeof item.amount === "number" ? item.amount : Number(item.amount) || 1,
      unit: item.unit ?? null,
      meta: Array.isArray(item.meta) ? item.meta : null,
      measures: item.measures ?? null,
    }));

    await db.insert(extendedIngredients).values(ingredientRows);
  }

  if (inserted.length === 0 && recipeObject.title) {
    const existingByTitle = await db
      .select({ id: bitebytesRecipes.id })
      .from(bitebytesRecipes)
      .where(eq(bitebytesRecipes.title, recipeObject.title))
      .limit(1);
    if (existingByTitle.length > 0) {
      return existingByTitle;
    }
  }

  return inserted;
}

export async function getIngredientsFromDB(
  recipeId: number,
): Promise<ExtendedIngredients[]> {
  const rows = await db
    .select()
    .from(extendedIngredients)
    .where(eq(extendedIngredients.recipeId, Number(recipeId)));

  return rows.map((row) => ({
    id: row.id,
    uniqueIngredientId: row.uniqueId,
    aisle: row.aisle ?? "",
    image: row.image ?? "",
    consistency: row.consistency ?? "",
    name: row.name ?? "",
    nameClean: row.nameClean ?? "",
    original: row.original ?? "",
    originalName: row.originalName ?? "",
    amount: row.amount ?? 0,
    unit: row.unit ?? "",
    meta: row.meta ?? [],
    measures: (row.measures ?? {}) as ExtendedIngredients["measures"],
    count: 1,
    isPurchased: false,
    userId: 0,
  }));
}

export async function getIngredientUniqueIdsFromDB(recipeId: number) {
  return db
    .select({ uniqueId: extendedIngredients.uniqueId })
    .from(extendedIngredients)
    .where(eq(extendedIngredients.recipeId, Number(recipeId)));
}

export async function searchLocalRecipesFromDB(
  query: string,
  limit = 12,
  offset = 0,
) {
  const trimmed = query.trim();
  const rows = trimmed
    ? await db
        .select()
        .from(bitebytesRecipes)
        .where(ilike(bitebytesRecipes.title, `%${trimmed}%`))
        .orderBy(desc(bitebytesRecipes.createdAt))
        .limit(limit)
        .offset(offset)
    : await db
        .select()
        .from(bitebytesRecipes)
        .orderBy(desc(bitebytesRecipes.createdAt))
        .limit(limit)
        .offset(offset);

  return rows;
}

export async function uploadGeneratedRecipeImage(
  userId: number,
  buffer: Buffer,
  imageName: string,
): Promise<string> {
  return uploadImageToStorage({
    folder: "generated",
    filename: `${userId}-${imageName}.png`,
    body: buffer,
    contentType: "image/png",
  });
}
