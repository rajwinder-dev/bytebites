import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getUpcomingIngredients,
  removeUpcomingIngredientItem,
} from "../_actions/mealPlanning";
import { useSession } from "next-auth/react";
import { ExtendedIngredients, RecipeObject } from "../_types/RecipeTypes";

function useRequiredIngredients() {
  const queryclient = useQueryClient();
  const session = useSession();
  const userId = session.data?.user?.id;
  const { data: IngredientData } = useQuery({
    queryFn: () => getUpcomingIngredients(),
    queryKey: ["upComingIngredients"],
    staleTime: Infinity,
    enabled: Boolean(userId),
  });
  const requiredIngredientsList = groupRecipesById(
    (IngredientData as unknown as RequiredIngredientRecord[]) || [],
    Number(userId),
  );

  const { mutate: removeUpcomingIngredient } = useMutation({
    mutationFn: (id: number) => {
      if (!userId) throw new Error("userId undefined");
      return removeUpcomingIngredientItem(id);
    },
    onSuccess: () => {
      queryclient.invalidateQueries({ queryKey: ["upComingIngredients"] });
    },
  });
  return { removeUpcomingIngredient, requiredIngredientsList, IngredientData };
}

export default useRequiredIngredients;

interface RequiredIngredientRecord {
  id: number;
  recipeId: number;
  bitebytesRecipes: RecipeObject;
  extendedIngredients: ExtendedIngredients;
}

function groupRecipesById(
  data: RequiredIngredientRecord[],
  userId: number,
) {
  return Object.values(
    data.reduce(
      (
        acc: {
          [key: number]: {
            recipeId: number;
            title: string;
            id: number;
            extendedIngredients: ExtendedIngredients[];
          };
        },
        item,
      ) => {
        const { recipeId, bitebytesRecipes, extendedIngredients, id } = item;

        if (!acc[recipeId]) {
          acc[recipeId] = {
            recipeId,
            id,
            title: bitebytesRecipes.title,
            extendedIngredients: [],
          };
        }
        acc[recipeId].extendedIngredients.push({
          ...extendedIngredients,
          uniqueIngredientId: id,
          userId: Number(userId),
        });
        return acc;
      },
      {},
    ),
  );
}
