import { relations } from "drizzle-orm";
import {
  aiGeneratedRecipes,
  bitebytesRecipes,
  bitebytesUser,
  extendedIngredients,
  likedRecipes,
  mealPlanning,
  passwordResetTokens,
  requiredIngredients,
  savedRecipes,
  userIngredientList,
} from "./schema";

export const bitebytesUserRelations = relations(bitebytesUser, ({ many }) => ({
  savedRecipes: many(savedRecipes),
  likedRecipes: many(likedRecipes),
  mealPlannings: many(mealPlanning),
  requiredIngredients: many(requiredIngredients),
  shoppingList: many(userIngredientList),
  passwordResetTokens: many(passwordResetTokens),
  aiGeneratedRecipes: many(aiGeneratedRecipes),
}));

export const passwordResetTokensRelations = relations(
  passwordResetTokens,
  ({ one }) => ({
    user: one(bitebytesUser, {
      fields: [passwordResetTokens.userId],
      references: [bitebytesUser.id],
    }),
  }),
);

export const bitebytesRecipesRelations = relations(
  bitebytesRecipes,
  ({ many }) => ({
    ingredients: many(extendedIngredients),
    savedBy: many(savedRecipes),
    likedBy: many(likedRecipes),
    mealPlannings: many(mealPlanning),
    requiredIngredients: many(requiredIngredients),
    aiGenerations: many(aiGeneratedRecipes),
  }),
);

export const extendedIngredientsRelations = relations(
  extendedIngredients,
  ({ one, many }) => ({
    recipe: one(bitebytesRecipes, {
      fields: [extendedIngredients.recipeId],
      references: [bitebytesRecipes.id],
    }),
    requiredIngredients: many(requiredIngredients),
  }),
);

export const savedRecipesRelations = relations(savedRecipes, ({ one }) => ({
  user: one(bitebytesUser, {
    fields: [savedRecipes.userId],
    references: [bitebytesUser.id],
  }),
  recipe: one(bitebytesRecipes, {
    fields: [savedRecipes.recipeId],
    references: [bitebytesRecipes.id],
  }),
}));

export const likedRecipesRelations = relations(likedRecipes, ({ one }) => ({
  user: one(bitebytesUser, {
    fields: [likedRecipes.userId],
    references: [bitebytesUser.id],
  }),
  recipe: one(bitebytesRecipes, {
    fields: [likedRecipes.recipeId],
    references: [bitebytesRecipes.id],
  }),
}));

export const mealPlanningRelations = relations(mealPlanning, ({ one }) => ({
  user: one(bitebytesUser, {
    fields: [mealPlanning.userId],
    references: [bitebytesUser.id],
  }),
  recipe: one(bitebytesRecipes, {
    fields: [mealPlanning.recipeId],
    references: [bitebytesRecipes.id],
  }),
}));

export const requiredIngredientsRelations = relations(
  requiredIngredients,
  ({ one }) => ({
    user: one(bitebytesUser, {
      fields: [requiredIngredients.userId],
      references: [bitebytesUser.id],
    }),
    recipe: one(bitebytesRecipes, {
      fields: [requiredIngredients.recipeId],
      references: [bitebytesRecipes.id],
    }),
    ingredient: one(extendedIngredients, {
      fields: [requiredIngredients.uniqueIngredientId],
      references: [extendedIngredients.uniqueId],
    }),
  }),
);

export const userIngredientListRelations = relations(
  userIngredientList,
  ({ one }) => ({
    user: one(bitebytesUser, {
      fields: [userIngredientList.userId],
      references: [bitebytesUser.id],
    }),
  }),
);

export const aiGeneratedRecipesRelations = relations(
  aiGeneratedRecipes,
  ({ one }) => ({
    user: one(bitebytesUser, {
      fields: [aiGeneratedRecipes.userId],
      references: [bitebytesUser.id],
    }),
    recipe: one(bitebytesRecipes, {
      fields: [aiGeneratedRecipes.recipeId],
      references: [bitebytesRecipes.id],
    }),
  }),
);
