"use server";
import { getUserID } from "../_helper/helper";
import {
  addMealPlanningForUser,
  getMealPlanningsForUser,
  getUpcomingIngredientsForUser,
  removeMealPlanningForUser,
  removeUpcomingIngredientForUser,
} from "@/modules/meal-planner/meal-planner.service";
import { MealPlanning } from "../_types/FormData";

async function requireUserId(): Promise<number> {
  const id = await getUserID();
  if (!id) throw new Error("You need to login.");
  return Number(id);
}

export async function getMealPlannings() {
  const id = await getUserID();
  if (!id) return [];
  return getMealPlanningsForUser(Number(id));
}

export async function addMealPlanning(mealObject: MealPlanning) {
  const userId = await requireUserId();
  return addMealPlanningForUser(userId, mealObject);
}

export async function removeMealPlanning(mealType: string, date: Date) {
  const userId = await requireUserId();
  return removeMealPlanningForUser(userId, mealType, date);
}

export async function getUpcomingIngredients(dayCount = 3) {
  const id = await getUserID();
  if (!id) return [];
  return getUpcomingIngredientsForUser(Number(id), dayCount);
}

export async function removeUpcomingIngredientItem(id: number) {
  const userId = await requireUserId();
  return removeUpcomingIngredientForUser(userId, id);
}
