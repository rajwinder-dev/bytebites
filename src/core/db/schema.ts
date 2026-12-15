import {
  pgTable,
  foreignKey,
  bigint,
  timestamp,
  unique,
  text,
  real,
  boolean,
  integer,
  jsonb,
  doublePrecision,
  primaryKey,
  pgPolicy,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const bitebytesUser = pgTable(
  "bitebytesUser",
  {
    id: bigint({ mode: "number" }).generatedByDefaultAsIdentity({
      name: "bitebytesuser_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      cache: 1,
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    email: text().notNull(),
    password: text(),
    username: text(),
    image: text().default("/user.png"),
    userPoints: bigint({ mode: "number" }).default(25),
  },
  (table) => [
    primaryKey({
      columns: [table.id, table.email],
      name: "bitebytesUser_pkey",
    }),
    unique("bitebytesUser_id_key").on(table.id),
  ],
);

export const passwordResetTokens = pgTable(
  "passwordResetTokens",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "passwordResetTokens_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    userId: bigint({ mode: "number" }).notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "passwordResetTokens_userId_fkey",
    }).onDelete("cascade"),
    unique("passwordResetTokens_token_hash_unique").on(table.tokenHash),
  ],
);

export const bitebytesRecipes = pgTable(
  "bitebytesRecipes",
  {
    id: bigint({ mode: "number" }).primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    image: text(),
    title: text(),
    readyInMinutes: real(),
    servings: real(),
    sourceUrl: text(),
    vegetarian: boolean(),
    vegan: boolean(),
    glutenFree: boolean(),
    dairyFree: boolean(),
    veryHealthy: boolean(),
    cheap: boolean(),
    veryPopular: boolean(),
    sustainable: boolean(),
    lowFodmap: boolean(),
    weightWatcherSmartPoints: integer(),
    gaps: text(),
    preparationMinutes: text(),
    cookingMinutes: text(),
    aggregateLikes: integer(),
    healthScore: real(),
    creditsText: text(),
    license: text(),
    sourceName: text(),
    pricePerServing: text(),
    extendedIngredients: jsonb().array(),
    summary: text(),
    cuisines: jsonb().array(),
    dishTypes: jsonb().array(),
    diets: jsonb().array(),
    occasions: jsonb().array(),
    winePairing: jsonb(),
    instructions: text(),
    analyzedInstructions: jsonb().array(),
    originalId: text(),
    spoonacularScore: doublePrecision(),
    spoonacularSourceUrl: text(),
    imageType: text(),
    language: text(),
  },
  (table) => [unique("bitebytesRecipes_title_key").on(table.title)],
);

export const extendedIngredients = pgTable(
  "extendedIngredients",
  {
    id: bigint({ mode: "number" }).notNull(),
    recipeId: bigint({ mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    aisle: text(),
    image: text(),
    consistency: text(),
    name: text(),
    nameClean: text(),
    original: text(),
    originalName: text(),
    amount: doublePrecision(),
    unit: text(),
    meta: text().array(),
    measures: jsonb(),
    uniqueId: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "extendedIngredients_uniqueId_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
  },
  (table) => [
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "extendedIngredients_recipeId_fkey",
    }).onDelete("cascade"),
    unique("extendedIngredients_uniqueId_key").on(table.uniqueId),
  ],
);

export const savedRecipes = pgTable(
  "savedRecipes",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "savedRecipes_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: bigint({ mode: "number" }),
    quantity: bigint({ mode: "number" }),
    recipeId: bigint({ mode: "number" }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "savedRecipes_recipeId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "savedRecipes_userId_fkey",
    }).onDelete("cascade"),
    unique("unique_userid_recipeid").on(table.userId, table.recipeId),
  ],
);

export const likedRecipes = pgTable(
  "likedRecipes",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "likedRecipes_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: bigint({ mode: "number" }),
    recipeId: bigint({ mode: "number" }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "likedRecipes_recipeId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "likedRecipes_userId_fkey",
    }).onDelete("cascade"),
    unique("unique_userid_recipeid2").on(table.userId, table.recipeId),
  ],
);

export const mealPlanning = pgTable(
  "mealPlanning",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "MealPlanning_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    title: text(),
    recipeId: bigint({ mode: "number" }),
    userId: bigint({ mode: "number" }),
    mealType: text().notNull(),
    date: timestamp({ withTimezone: true, mode: "string" }),
  },
  (table) => [
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "MealPlanning_recipeId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "MealPlanning_userId_fkey",
    }).onDelete("cascade"),
  ],
);

export const requiredIngredients = pgTable(
  "requiredIngredients",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "RequirededIngredint_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: bigint({ mode: "number" }),
    uniqueIngredientId: bigint({ mode: "number" }),
    recipeId: bigint({ mode: "number" }),
    requiredDate: timestamp({ withTimezone: true, mode: "string" }),
  },
  (table) => [
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "RequirededIngredint_recipeId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "RequirededIngredint_userId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.uniqueIngredientId],
      foreignColumns: [extendedIngredients.uniqueId],
      name: "requiredIngredients_uniqueIngredientId_fkey",
    }).onDelete("cascade"),
  ],
);

export const userIngredientList = pgTable(
  "userIngredientList",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "customIngredients_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: bigint({ mode: "number" }),
    name: text(),
    amount: doublePrecision(),
    unit: text(),
    image: text(),
    isPurchased: boolean().default(false),
    consistency: text(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "customIngredients_userId_fkey",
    }).onDelete("cascade"),
  ],
);

export const aiGeneratedRecipes = pgTable(
  "aiGeneratedRecipes",
  {
    id: bigint({ mode: "number" })
      .primaryKey()
      .generatedByDefaultAsIdentity({
        name: "aiGeneratedRecipes_id_seq",
        startWith: 1,
        increment: 1,
        minValue: 1,
      }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: bigint({ mode: "number" }).notNull(),
    recipeId: bigint({ mode: "number" }).notNull(),
    promptIngredients: text("prompt_ingredients"),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [bitebytesUser.id],
      name: "aiGeneratedRecipes_userId_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.recipeId],
      foreignColumns: [bitebytesRecipes.id],
      name: "aiGeneratedRecipes_recipeId_fkey",
    }).onDelete("cascade"),
  ],
);

export const countries = pgTable(
  "countries",
  {
    id: bigint({ mode: "number" }).notNull(),
    countryCode: text().notNull(),
    countryName: text(),
  },
  (table) => [
    primaryKey({
      columns: [table.id, table.countryCode],
      name: "countries_pkey",
    }),
    pgPolicy("Enable read access for all users", {
      as: "permissive",
      for: "select",
      to: ["public"],
      using: sql`true`,
    }),
  ],
);

export type UserRow = typeof bitebytesUser.$inferSelect;
export type NewUserRow = typeof bitebytesUser.$inferInsert;
export type RecipeRow = typeof bitebytesRecipes.$inferSelect;
export type NewRecipeRow = typeof bitebytesRecipes.$inferInsert;
export type ExtendedIngredientRow = typeof extendedIngredients.$inferSelect;
export type SavedRecipeRow = typeof savedRecipes.$inferSelect;
export type LikedRecipeRow = typeof likedRecipes.$inferSelect;
export type MealPlanningRow = typeof mealPlanning.$inferSelect;
export type RequiredIngredientRow = typeof requiredIngredients.$inferSelect;
export type UserShoppingItemRow = typeof userIngredientList.$inferSelect;
export type PasswordResetTokenRow = typeof passwordResetTokens.$inferSelect;
export type AiGeneratedRecipeRow = typeof aiGeneratedRecipes.$inferSelect;
