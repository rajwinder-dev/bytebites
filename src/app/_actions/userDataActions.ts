"use server";
import { getUserID } from "../_helper/helper";
import { getRecipeDetailsData } from "./recipesActions";
import {
  getLikedRecipesForUser,
  getSavedRecipesForUser,
  toggleLikedRecipeForUser,
  toggleSavedRecipeForUser,
} from "@/modules/bookmarks/bookmarks.service";
import { getIngredientsFromDB } from "@/modules/recipes/recipe.service";
import { RecipeObject } from "../_types/RecipeTypes";

async function requireUserId(): Promise<number> {
  const id = await getUserID();
  if (!id) throw new Error("You need to login.");
  return Number(id);
}

export async function addRemoveSavedRecipe(
  recipeId: number,
  remove: boolean | undefined,
  recipeObject?: RecipeObject | null,
) {
  const userId = await requireUserId();
  if (recipeObject) delete recipeObject.review;
  if (remove === undefined) throw new Error("Value is not boolean");
  return toggleSavedRecipeForUser(
    userId,
    recipeId,
    remove,
    recipeObject,
    (id) => getRecipeDetailsData(id) as Promise<RecipeObject>,
  );
}

export async function addRemoveLikedRecipe(
  recipeId: number,
  remove: boolean | undefined,
  recipeObject?: RecipeObject | null,
) {
  const userId = await requireUserId();
  if (recipeObject) delete recipeObject.review;
  if (remove === undefined) throw new Error("Value is not boolean");
  return toggleLikedRecipeForUser(
    userId,
    recipeId,
    remove,
    recipeObject,
    (id) => getRecipeDetailsData(id) as Promise<RecipeObject>,
  );
}

export async function getSavedRecipes() {
  const id = await getUserID();
  if (!id) return [];
  return getSavedRecipesForUser(Number(id));
}

export async function getLikedRecipes() {
  const id = await getUserID();
  if (!id) return [];
  return getLikedRecipesForUser(Number(id));
}

export async function getSavedRecipeIngredients(recipeId: number) {
  return getIngredientsFromDB(recipeId);
}
