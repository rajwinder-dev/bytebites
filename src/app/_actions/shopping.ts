"use server";
import {
  getUserID,
  mergeIngredients,
  mergeUserShoppingList,
} from "../_helper/helper";
import {
  checkAllShoppingItemsForUser,
  clearShoppingListForUser,
  getUserShoppingListForUser,
  removeShoppingListItemForUser,
  replaceUserShoppingList,
  updateShoppingItemStatusForUser,
} from "@/modules/shopping/shopping.service";
import {
  RecipeObject,
  ExtendedIngredients,
  UserShoppingList,
} from "../_types/RecipeTypes";

async function requireUserId(): Promise<number> {
  const id = await getUserID();
  if (!id) throw new Error("You need to login.");
  return Number(id);
}

export async function makeAShoppingList(
  recipeData: RecipeObject[],
  ingredientData: ExtendedIngredients[],
  userId: number,
  oldIngredientData?: UserShoppingList[] | void,
) {
  const authedUserId = await requireUserId();
  let shoppingList = mergeIngredients(recipeData, ingredientData).map(
    (item) => ({ ...item, userId: authedUserId || userId }),
  );
  if (oldIngredientData) {
    shoppingList = mergeUserShoppingList(oldIngredientData, shoppingList);
  }
  return replaceUserShoppingList(authedUserId, shoppingList);
}

export async function removeShoppingListItem(ingredientId: number) {
  const userId = await requireUserId();
  return removeShoppingListItemForUser(userId, ingredientId);
}

export async function updateShoppingItemStates(
  ingredientId: number,
  purchasedStatus: boolean,
) {
  const userId = await requireUserId();
  return updateShoppingItemStatusForUser(userId, ingredientId, purchasedStatus);
}

export async function getUserShoppingList() {
  const id = await getUserID();
  if (!id) return [];
  return getUserShoppingListForUser(Number(id));
}

export async function checkAllItems() {
  const userId = await requireUserId();
  return checkAllShoppingItemsForUser(userId);
}

export async function clearShoppingList() {
  const userId = await requireUserId();
  return clearShoppingListForUser(userId);
}
