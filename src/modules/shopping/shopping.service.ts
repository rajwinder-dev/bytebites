import { and, desc, eq } from "drizzle-orm";
import { db, userIngredientList } from "@/core/db";
import type { UserShoppingList } from "@/app/_types/RecipeTypes";

export interface ShoppingListInsertItem {
  userId?: number;
  name?: string;
  amount?: number;
  unit?: string;
  image?: string;
  isPurchased?: boolean;
  consistency?: string;
}

export async function replaceUserShoppingList(
  userId: number,
  items: ShoppingListInsertItem[],
) {
  return db.transaction(async (tx) => {
    await tx
      .delete(userIngredientList)
      .where(eq(userIngredientList.userId, userId));

    if (items.length === 0) return [];

    const rowsToInsert = items.map((item) => ({
      userId,
      name: item.name ?? "Ingredient",
      amount: typeof item.amount === "number" ? item.amount : Number(item.amount) || 1,
      unit: item.unit ?? "",
      image: item.image ?? null,
      isPurchased: Boolean(item.isPurchased),
      consistency: item.consistency ?? null,
    }));

    return tx.insert(userIngredientList).values(rowsToInsert).returning();
  });
}

export async function getUserShoppingListForUser(
  userId: number,
): Promise<UserShoppingList[]> {
  const rows = await db
    .select()
    .from(userIngredientList)
    .where(eq(userIngredientList.userId, userId))
    .orderBy(desc(userIngredientList.id));

  return rows.map((row) => ({
    id: row.id,
    created_at: row.createdAt,
    userId: row.userId ?? userId,
    name: row.name ?? "",
    amount: row.amount ?? 0,
    unit: row.unit ?? "",
    image: row.image ?? "",
    isPurchased: Boolean(row.isPurchased),
    consistency: row.consistency ?? "",
  }));
}

export async function removeShoppingListItemForUser(
  userId: number,
  ingredientId: number,
) {
  return db
    .delete(userIngredientList)
    .where(
      and(
        eq(userIngredientList.id, Number(ingredientId)),
        eq(userIngredientList.userId, userId),
      ),
    )
    .returning();
}

export async function updateShoppingItemStatusForUser(
  userId: number,
  ingredientId: number,
  isPurchased: boolean,
) {
  return db
    .update(userIngredientList)
    .set({ isPurchased })
    .where(
      and(
        eq(userIngredientList.id, Number(ingredientId)),
        eq(userIngredientList.userId, userId),
      ),
    )
    .returning();
}

export async function clearShoppingListForUser(userId: number) {
  return db
    .delete(userIngredientList)
    .where(eq(userIngredientList.userId, userId))
    .returning();
}

export async function checkAllShoppingItemsForUser(userId: number) {
  return db
    .update(userIngredientList)
    .set({ isPurchased: true })
    .where(eq(userIngredientList.userId, userId))
    .returning();
}
