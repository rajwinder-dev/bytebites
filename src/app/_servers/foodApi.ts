import {
  FOOD_URL,
  SEARCH_RESULTS_COUNT,
  USE_API,
} from "../_config/foodApiConfig";
import { searchRecipe } from "../_data/dataSamples";
import { simulateApiRequest } from "../_helper/helper";
import { addRecipeToDB } from "@/modules/recipes/recipe.service";

const apiKey = process.env.FOOD_API_KEY;

export async function getSearchedRecipe(
  complexSearchQuery: string,
  offset: number,
) {
  if (!USE_API || !apiKey) return simulateApiRequest(searchRecipe);

  const url = `${FOOD_URL}/recipes/complexSearch?apiKey=${apiKey}&addRecipeInformation=true&fillIngredients=true&number=${SEARCH_RESULTS_COUNT}&offset=${offset}${complexSearchQuery}`;

  try {
    const res = await fetch(url);
    if (res.status === 402) return { error: "API Limit Reached" };
    if (!res.ok) return { error: `HTTP error! Status: ${res.status}` };
    return await res.json();
  } catch (error) {
    console.error("Error fetching searched recipes:", error);
    return { error: "Failed to reach recipe API" };
  }
}

export async function getRandomRecipes(count: number) {
  if (!apiKey) return { error: "FOOD_API_KEY not configured" };

  try {
    const res = await fetch(
      `${FOOD_URL}/recipes/random?apiKey=${apiKey}&number=${count}`,
    );
    if (res.status === 402) return { error: "API Limit Reached" };
    if (!res.ok) return { error: `HTTP error! Status: ${res.status}` };
    return await res.json();
  } catch (error) {
    console.error("Error fetching random recipes:", error);
    return { error: "Failed to reach recipe API" };
  }
}

export async function getRecipeDetails(id: number) {
  if (!apiKey) return { error: "FOOD_API_KEY not configured" };

  try {
    const res = await fetch(
      `${FOOD_URL}/recipes/${id}/information?apiKey=${apiKey}`,
    );
    if (res.status === 402) return { error: "API Limit Reached" };
    if (!res.ok) return { error: `HTTP error! Status: ${res.status}` };
    const data = await res.json();
    // Cache recipe in Postgres via Drizzle
    await addRecipeToDB(data);
    return data;
  } catch (error) {
    console.error("Error fetching recipe details:", error);
    return { error: "Failed to reach recipe API" };
  }
}

export async function getSimilarRecipes(id: number) {
  if (!apiKey) return { error: "FOOD_API_KEY not configured" };

  try {
    const res = await fetch(
      `${FOOD_URL}/recipes/${id}/similar?apiKey=${apiKey}`,
    );
    if (res.status === 402) return { error: "API Limit Reached" };
    if (!res.ok) return { error: `HTTP error! Status: ${res.status}` };
    return await res.json();
  } catch (error) {
    console.error("Error fetching similar recipes:", error);
    return { error: "Failed to reach recipe API" };
  }
}

export async function getRecipeByIngredients(ingredients: string) {
  if (!apiKey) return { error: "FOOD_API_KEY not configured" };

  try {
    const res = await fetch(
      `${FOOD_URL}/recipes/findByIngredients?apiKey=${apiKey}&ingredients=${ingredients}&number=10`,
    );
    if (res.status === 402) return { error: "API Limit Reached" };
    if (!res.ok) return { error: `HTTP error! Status: ${res.status}` };
    return await res.json();
  } catch (error) {
    console.error("Error fetching recipes by ingredients:", error);
    return { error: "Failed to reach recipe API" };
  }
}
