"use server";
import { recipeCost } from "../_config/aiConfig";
import { RANDOM_RECIPE_COUNT, USE_API } from "../_config/foodApiConfig";
import {
  recipeData,
  recipeDetails,
  recipeSearchBased,
  sampleAIrecipe,
  searchRecipe,
  similarRecipe,
} from "../_data/dataSamples";
import { simulateApiRequest } from "../_helper/helper";
import { makeAQuestion, aiOutputToObject } from "../_lib/apiFunctions";
import { auth } from "../_lib/Auth";
import { askAi, generateAiImage } from "../_servers/AIapi";
import {
  getSearchedRecipe,
  getRandomRecipes,
  getRecipeDetails,
  getRecipeByIngredients,
  getSimilarRecipes,
} from "../_servers/foodApi";
import {
  addRecipeToDB,
  getRecipeFromDB,
  searchLocalRecipesFromDB,
  uploadGeneratedRecipeImage,
} from "@/modules/recipes/recipe.service";
import {
  deleteUserAiGeneratedRecipe,
  getUserAiGeneratedRecipes,
  recordAiGeneratedRecipe,
  type AiGeneratedRecipeHistoryItem,
} from "@/modules/recipes/ai-history.service";
import {
  getSafeUserProfile,
  updateUserPointsById,
} from "@/modules/users/user.service";
import { RecipeObject, SearchData } from "../_types/RecipeTypes";

export async function getSearchedRecipeData({
  query,
  searchObject,
  filterObject,
  offSet,
}: SearchData) {
  const complexQuery = toQueryString(query, searchObject, filterObject);
  const data = await getSearchedRecipe(complexQuery, offSet);

  // Unbreakable demo fallback: if external API returns quota/error, query local Postgres recipes or sample data
  if (!data || data.error) {
    const localRecipes = await searchLocalRecipesFromDB(query, 12, offSet || 0);
    if (localRecipes.length > 0) {
      return {
        results: localRecipes,
        offset: offSet || 0,
        number: localRecipes.length,
        totalResults: localRecipes.length,
      };
    }
    return searchRecipe;
  }
  return data;
}

export async function getRandomRecipeData(): Promise<RecipeObject[]> {
  if (!USE_API) return (await simulateApiRequest(recipeData)) as RecipeObject[];
  const data = await getRandomRecipes(RANDOM_RECIPE_COUNT);
  if (!data || data.error) {
    const localRecipes = await searchLocalRecipesFromDB("", RANDOM_RECIPE_COUNT, 0);
    if (localRecipes.length > 0) {
      return { recipes: localRecipes } as unknown as RecipeObject[];
    }
    return recipeData as unknown as RecipeObject[];
  }
  return data;
}

export async function getRecipeDetailsData(id: number) {
  const { recipeData: cached } = await getRecipeFromDB(id);
  if (cached) return cached;

  if (USE_API) {
    const fetched = await getRecipeDetails(id);
    if (fetched && !fetched.error) return fetched;
  }

  return simulateApiRequest(recipeDetails[0]);
}

export async function getRecipeByIngredientsData(
  ingredients: { name: string }[],
) {
  if (!USE_API) return simulateApiRequest(recipeSearchBased);
  const ingredient = ingredients.map((item) => item.name.trim()).join(",");
  const data = await getRecipeByIngredients(ingredient);
  if (!data || data.error) {
    return recipeSearchBased;
  }
  return data;
}

export async function getSimilarRecipesData(id: number) {
  if (!USE_API) return similarRecipe;
  const data = await getSimilarRecipes(id);
  if (!data || data.error) return similarRecipe;
  return data;
}

export async function makeARecipe(data: {
  ingredient: {
    value: string;
  }[];
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("You need to login");
  const userId = Number(session.user.id);

  const userProfile = await getSafeUserProfile(userId);
  const userPoints = Number(userProfile?.userPoints ?? 0);
  if (userPoints <= 0) {
    throw new Error("You don't have enough points. Claim free demo credits or top up!");
  }

  const ingredients = data.ingredient.map((item) => item.value).join(", ");
  if (!ingredients) throw new Error("Recipe ingredients are required");

  if (!USE_API) {
    const demoRecipe = {
      ...sampleAIrecipe,
      id: Math.floor(1000000 + Math.random() * 900000),
      image: "/missingImage.jpg",
    };
    const savedRows = await addRecipeToDB(
      demoRecipe as unknown as RecipeObject,
    ).catch(() => []);
    const persistedId = savedRows?.[0]?.id ?? demoRecipe.id;
    await recordAiGeneratedRecipe(userId, persistedId, ingredients).catch(
      (err) => console.warn("[AI History] Failed to record demo recipe:", err),
    );
    await updateUserPointsById(userId, -recipeCost);
    return simulateApiRequest({
      ...demoRecipe,
      id: persistedId,
    });
  }

  try {
    const generatedAIData = await askAi(makeAQuestion(ingredients));
    const errorSplit = generatedAIData.split("__");
    if (errorSplit[1]) {
      return { error: errorSplit[1] };
    }
    const generatedRecipe = aiOutputToObject(generatedAIData);
    if (!generatedRecipe?.title) {
      throw new Error("Failed to parse generated recipe");
    }

    let imageUrl = "/missingImage.jpg";
    try {
      const generatedRecipeImage = await generateAiImage(generatedRecipe.title);
      imageUrl = await uploadGeneratedRecipeImage(
        userId,
        generatedRecipeImage,
        generatedRecipe.id.toString(),
      );
    } catch (imgErr) {
      console.warn("[AI Recipe] Image generation failed, using fallback image:", imgErr);
    }

    const recipePayload = {
      ...generatedRecipe,
      image: imageUrl,
    };

    const savedRows = await addRecipeToDB(
      recipePayload as unknown as RecipeObject,
    ).catch(() => []);
    const persistedId = savedRows?.[0]?.id ?? Number(recipePayload.id);
    await recordAiGeneratedRecipe(userId, persistedId, ingredients).catch(
      (err) => console.warn("[AI History] Failed to record AI recipe:", err),
    );
    await updateUserPointsById(userId, -recipeCost);
    return {
      ...recipePayload,
      id: persistedId,
    };
  } catch (aiErr) {
    console.warn("[AI Recipe] External AI failed, returning safe demo recipe:", aiErr);
    const fallbackRecipe = {
      ...sampleAIrecipe,
      id: Math.floor(1000000 + Math.random() * 900000),
      title: `Chef's Special with ${ingredients.slice(0, 40)}`,
      image: "/missingImage.jpg",
    };
    const savedRows = await addRecipeToDB(
      fallbackRecipe as unknown as RecipeObject,
    ).catch(() => []);
    const persistedId = savedRows?.[0]?.id ?? fallbackRecipe.id;
    await recordAiGeneratedRecipe(userId, persistedId, ingredients).catch(
      (err) => console.warn("[AI History] Failed to record fallback recipe:", err),
    );
    await updateUserPointsById(userId, -recipeCost);
    return {
      ...fallbackRecipe,
      id: persistedId,
    };
  }
}

export async function getAiRecipeHistory(): Promise<
  AiGeneratedRecipeHistoryItem[]
> {
  const session = await auth();
  if (!session?.user?.id) return [];
  return getUserAiGeneratedRecipes(Number(session.user.id));
}

export async function deleteAiRecipeHistoryItem(historyId: number) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("You need to login");
  return deleteUserAiGeneratedRecipe(Number(session.user.id), Number(historyId));
}

function toQueryString(
  query: string,
  searchObject: Set<string>,
  filterObject: Record<string, string[]>,
): string {
  let queryString = "";
  queryString += `&query=${query.toLowerCase()}`;
  if (searchObject.size > 0) {
    queryString += `&includeIngredients=${[...searchObject]
      .map((ingredient) => ingredient.toLowerCase())
      .join(",")}`;
  }
  for (const [key, value] of Object.entries(filterObject)) {
    if (value.length > 0) {
      queryString += `&${key.toLowerCase()}=${value
        .map((item) => item.toLowerCase())
        .join(",")}`;
    }
  }
  return queryString;
}
