import { and, eq, gte, lte } from "drizzle-orm";
import { addDays, formatISO } from "date-fns";
import {
  db,
  mealPlanning,
  requiredIngredients,
  bitebytesRecipes,
  extendedIngredients,
} from "@/core/db";
import type { MealPlanning } from "@/app/_types/FormData";
import type { RecipeObject } from "@/app/_types/RecipeTypes";

export async function getMealPlanningsForUser(userId: number) {
  const rows = await db
    .select({
      id: mealPlanning.id,
      created_at: mealPlanning.createdAt,
      title: mealPlanning.title,
      recipeId: mealPlanning.recipeId,
      userId: mealPlanning.userId,
      mealType: mealPlanning.mealType,
      date: mealPlanning.date,
      bitebytesRecipes: {
        id: bitebytesRecipes.id,
        title: bitebytesRecipes.title,
        image: bitebytesRecipes.image,
        readyInMinutes: bitebytesRecipes.readyInMinutes,
        servings: bitebytesRecipes.servings,
        vegetarian: bitebytesRecipes.vegetarian,
      },
    })
    .from(mealPlanning)
    .leftJoin(bitebytesRecipes, eq(mealPlanning.recipeId, bitebytesRecipes.id))
    .where(eq(mealPlanning.userId, userId));

  return rows.map((row) => ({
    id: String(row.id),
    created_at: row.created_at,
    title: row.title ?? "",
    recipeId: row.recipeId ?? 0,
    userId: row.userId ?? userId,
    mealType: row.mealType,
    date: row.date ?? new Date().toISOString(),
    bitebytesRecipes: {
      id: row.bitebytesRecipes?.id ?? row.recipeId ?? 0,
      title: row.bitebytesRecipes?.title ?? row.title ?? "",
      image: row.bitebytesRecipes?.image ?? "/missingImage.jpg",
      readyInMinutes: row.bitebytesRecipes?.readyInMinutes ?? 0,
      servings: row.bitebytesRecipes?.servings ?? 1,
      vegetarian: Boolean(row.bitebytesRecipes?.vegetarian),
    } as RecipeObject,
  }));
}

export async function addMealPlanningForUser(
  userId: number,
  mealObject: MealPlanning,
) {
  const rawDate = mealObject.date as unknown as Date | string;
  const dateStr =
    rawDate instanceof Date ? rawDate.toISOString() : String(rawDate);

  return db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(mealPlanning)
      .values({
        title: mealObject.title,
        recipeId: Number(mealObject.recipeId),
        userId,
        mealType: mealObject.mealType,
        date: dateStr,
      })
      .returning();

    if (inserted?.recipeId) {
      const ingredientUniqueIds = await tx
        .select({ uniqueId: extendedIngredients.uniqueId })
        .from(extendedIngredients)
        .where(eq(extendedIngredients.recipeId, inserted.recipeId));

      if (ingredientUniqueIds.length > 0) {
        await tx.insert(requiredIngredients).values(
          ingredientUniqueIds.map((item) => ({
            uniqueIngredientId: item.uniqueId,
            userId,
            recipeId: inserted.recipeId,
            requiredDate: dateStr,
          })),
        );
      }
    }

    return [inserted];
  });
}

export async function removeMealPlanningForUser(
  userId: number,
  mealType: string,
  date: Date | string,
) {
  const dateStr = date instanceof Date ? date.toISOString() : String(date);
  return db
    .delete(mealPlanning)
    .where(
      and(
        eq(mealPlanning.userId, userId),
        eq(mealPlanning.mealType, mealType),
        eq(mealPlanning.date, dateStr),
      ),
    )
    .returning();
}

export async function getUpcomingIngredientsForUser(
  userId: number,
  dayCount = 3,
) {
  const today = formatISO(new Date(), { representation: "date" });
  const nextUpcomingDays = formatISO(addDays(new Date(), dayCount), {
    representation: "date",
  });

  const rows = await db
    .select({
      id: requiredIngredients.id,
      created_at: requiredIngredients.createdAt,
      userId: requiredIngredients.userId,
      uniqueIngredientId: requiredIngredients.uniqueIngredientId,
      recipeId: requiredIngredients.recipeId,
      requiredDate: requiredIngredients.requiredDate,
      bitebytesRecipes: {
        title: bitebytesRecipes.title,
      },
      extendedIngredients: {
        id: extendedIngredients.id,
        name: extendedIngredients.name,
        amount: extendedIngredients.amount,
        consistency: extendedIngredients.consistency,
        unit: extendedIngredients.unit,
        image: extendedIngredients.image,
      },
    })
    .from(requiredIngredients)
    .innerJoin(
      bitebytesRecipes,
      eq(requiredIngredients.recipeId, bitebytesRecipes.id),
    )
    .innerJoin(
      extendedIngredients,
      eq(requiredIngredients.uniqueIngredientId, extendedIngredients.uniqueId),
    )
    .where(
      and(
        eq(requiredIngredients.userId, userId),
        gte(requiredIngredients.requiredDate, today),
        lte(requiredIngredients.requiredDate, nextUpcomingDays),
      ),
    );

  return rows;
}

export async function removeUpcomingIngredientForUser(
  userId: number,
  id: number,
) {
  return db
    .delete(requiredIngredients)
    .where(
      and(
        eq(requiredIngredients.id, Number(id)),
        eq(requiredIngredients.userId, userId),
      ),
    )
    .returning();
}
