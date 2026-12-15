import "dotenv/config";
import bcrypt from "bcrypt";
import { addDays } from "date-fns";
import { eq } from "drizzle-orm";
import {
  db,
  bitebytesUser,
  bitebytesRecipes,
  extendedIngredients,
  savedRecipes,
  likedRecipes,
  mealPlanning,
  requiredIngredients,
  userIngredientList,
} from "./index";

const DEMO_EMAIL = "demo@bytebites.local";
const DEMO_PASSWORD = "DemoPassword123!";

const SEED_RECIPES = [
  {
    id: 900001,
    title: "Mediterranean Lemon Herb Salmon Bowl",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80",
    readyInMinutes: 25,
    servings: 2,
    vegetarian: false,
    vegan: false,
    glutenFree: true,
    dairyFree: true,
    veryHealthy: true,
    cheap: false,
    veryPopular: true,
    healthScore: 94,
    pricePerServing: "4.50",
    summary:
      "A vibrant, protein-packed Mediterranean bowl featuring flaky roasted salmon, fluffy quinoa, crisp cucumber, cherry tomatoes, and a zesty lemon-oregano drizzle.",
    cuisines: ["Mediterranean"],
    dishTypes: ["lunch", "dinner", "main course"],
    diets: ["gluten free", "dairy free", "pescatarian"],
    instructions:
      "1. Season salmon fillets with olive oil, lemon zest, garlic, and oregano.\n2. Roast at 400°F (200°C) for 12-14 minutes until flaky.\n3. Assemble warm quinoa, halved cherry tomatoes, sliced cucumber, and roasted salmon in bowls.\n4. Finish with fresh lemon juice and chopped parsley.",
    ingredients: [
      { id: 9001, name: "salmon fillets", amount: 2, unit: "fillets", consistency: "SOLID", image: "salmon.png" },
      { id: 9002, name: "quinoa", amount: 1, unit: "cup", consistency: "SOLID", image: "uncooked-quinoa.png" },
      { id: 9003, name: "cherry tomatoes", amount: 1, unit: "cup", consistency: "SOLID", image: "cherry-tomatoes.png" },
      { id: 9004, name: "cucumber", amount: 1, unit: "medium", consistency: "SOLID", image: "cucumber.jpg" },
      { id: 9005, name: "lemon", amount: 1, unit: "whole", consistency: "SOLID", image: "lemon.png" },
    ],
  },
  {
    id: 900002,
    title: "Creamy Tuscan Garlic Chickpea Pasta",
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80",
    readyInMinutes: 20,
    servings: 4,
    vegetarian: true,
    vegan: false,
    glutenFree: false,
    dairyFree: false,
    veryHealthy: true,
    cheap: true,
    veryPopular: true,
    healthScore: 86,
    pricePerServing: "2.25",
    summary:
      "Rich sun-dried tomato and roasted garlic sauce tossed with al dente rigatoni, baby spinach, and crispy chickpeas for a 20-minute weeknight favorite.",
    cuisines: ["Italian"],
    dishTypes: ["dinner", "main course"],
    diets: ["vegetarian"],
    instructions:
      "1. Cook pasta in salted water until al dente, reserving 1/2 cup pasta water.\n2. Saute minced garlic, sun-dried tomatoes, and chickpeas in olive oil for 3 minutes.\n3. Stir in cream, parmesan, and baby spinach until wilted.\n4. Toss with pasta and a splash of pasta water to coat.",
    ingredients: [
      { id: 9011, name: "rigatoni pasta", amount: 12, unit: "oz", consistency: "SOLID", image: "rigatoni.jpg" },
      { id: 9012, name: "chickpeas", amount: 1, unit: "can", consistency: "SOLID", image: "chickpeas.png" },
      { id: 9013, name: "baby spinach", amount: 3, unit: "cups", consistency: "SOLID", image: "spinach.jpg" },
      { id: 9014, name: "sun-dried tomatoes", amount: 0.5, unit: "cup", consistency: "SOLID", image: "sundried-tomatoes.jpg" },
      { id: 9015, name: "garlic", amount: 4, unit: "cloves", consistency: "SOLID", image: "garlic.png" },
    ],
  },
  {
    id: 900003,
    title: "Avocado & Poached Egg Sourdough Toast",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80",
    readyInMinutes: 12,
    servings: 2,
    vegetarian: true,
    vegan: false,
    glutenFree: false,
    dairyFree: true,
    veryHealthy: true,
    cheap: true,
    veryPopular: true,
    healthScore: 89,
    pricePerServing: "2.80",
    summary:
      "Artisanal toasted sourdough layered with smashed lime-avocado, silky poached eggs, chili flakes, and toasted sesame seeds.",
    cuisines: ["American"],
    dishTypes: ["breakfast", "brunch"],
    diets: ["vegetarian", "dairy free"],
    instructions:
      "1. Toast thick sourdough slices until golden and crisp.\n2. Mash ripe avocado with lime juice, sea salt, and black pepper.\n3. Poach eggs in simmering water for 3 minutes.\n4. Spread avocado on toast, top with poached eggs and chili flakes.",
    ingredients: [
      { id: 9021, name: "sourdough bread", amount: 2, unit: "slices", consistency: "SOLID", image: "sourdough-bread.jpg" },
      { id: 9022, name: "ripe avocado", amount: 1, unit: "large", consistency: "SOLID", image: "avocado.jpg" },
      { id: 9023, name: "eggs", amount: 2, unit: "large", consistency: "SOLID", image: "egg.png" },
      { id: 9024, name: "lime", amount: 0.5, unit: "whole", consistency: "SOLID", image: "lime.jpg" },
    ],
  },
  {
    id: 900004,
    title: "Spicy Teriyaki Crispy Tofu Stir-Fry",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80",
    readyInMinutes: 25,
    servings: 3,
    vegetarian: true,
    vegan: true,
    glutenFree: true,
    dairyFree: true,
    veryHealthy: true,
    cheap: true,
    veryPopular: true,
    healthScore: 91,
    pricePerServing: "2.40",
    summary:
      "Golden pan-seared tofu tossed with broccoli florets, bell peppers, and snap peas in a glossy ginger-garlic teriyaki glaze over jasmine rice.",
    cuisines: ["Asian", "Japanese"],
    dishTypes: ["lunch", "dinner", "main course"],
    diets: ["vegan", "vegetarian", "gluten free", "dairy free"],
    instructions:
      "1. Press and cube firm tofu; pan-sear in sesame oil until golden on all sides.\n2. Stir-fry broccoli, sliced bell pepper, and ginger for 4 minutes.\n3. Pour in soy sauce, maple syrup, rice vinegar, and chili paste glaze.\n4. Toss tofu back in and serve warm over steamed jasmine rice.",
    ingredients: [
      { id: 9031, name: "extra-firm tofu", amount: 14, unit: "oz", consistency: "SOLID", image: "tofu.png" },
      { id: 9032, name: "broccoli florets", amount: 2, unit: "cups", consistency: "SOLID", image: "broccoli.jpg" },
      { id: 9033, name: "red bell pepper", amount: 1, unit: "medium", consistency: "SOLID", image: "red-bell-pepper.png" },
      { id: 9034, name: "jasmine rice", amount: 1, unit: "cup", consistency: "SOLID", image: "uncooked-white-rice.png" },
    ],
  },
];

async function seed() {
  console.log("Seeding ByteBites demo database...");

  // 1. Upsert Demo User
  const existingUsers = await db
    .select()
    .from(bitebytesUser)
    .where(eq(bitebytesUser.email, DEMO_EMAIL))
    .limit(1);

  let demoUser = existingUsers[0];
  if (!demoUser) {
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
    const [created] = await db
      .insert(bitebytesUser)
      .values({
        email: DEMO_EMAIL,
        password: hashedPassword,
        username: "Demo Chef",
        image: "/user.png",
        userPoints: 50,
      })
      .returning();
    demoUser = created;
    console.log(`Created demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log(`Demo user already exists (id=${demoUser.id})`);
  }

  // 2. Seed Curated Recipes & Extended Ingredients
  for (const recipe of SEED_RECIPES) {
    await db
      .insert(bitebytesRecipes)
      .values({
        id: recipe.id,
        title: recipe.title,
        image: recipe.image,
        readyInMinutes: recipe.readyInMinutes,
        servings: recipe.servings,
        vegetarian: recipe.vegetarian,
        vegan: recipe.vegan,
        glutenFree: recipe.glutenFree,
        dairyFree: recipe.dairyFree,
        veryHealthy: recipe.veryHealthy,
        cheap: recipe.cheap,
        veryPopular: recipe.veryPopular,
        healthScore: recipe.healthScore,
        pricePerServing: recipe.pricePerServing,
        summary: recipe.summary,
        cuisines: recipe.cuisines as unknown as Record<string, unknown>[],
        dishTypes: recipe.dishTypes as unknown as Record<string, unknown>[],
        diets: recipe.diets as unknown as Record<string, unknown>[],
        instructions: recipe.instructions,
        extendedIngredients: recipe.ingredients as unknown as Record<string, unknown>[],
      })
      .onConflictDoNothing();

    const existingIngs = await db
      .select({ uniqueId: extendedIngredients.uniqueId })
      .from(extendedIngredients)
      .where(eq(extendedIngredients.recipeId, recipe.id));

    if (existingIngs.length === 0) {
      await db.insert(extendedIngredients).values(
        recipe.ingredients.map((ing) => ({
          id: ing.id,
          recipeId: recipe.id,
          name: ing.name,
          nameClean: ing.name,
          original: `${ing.amount} ${ing.unit} ${ing.name}`,
          originalName: ing.name,
          amount: ing.amount,
          unit: ing.unit,
          consistency: ing.consistency,
          image: ing.image,
        })),
      );
    }
  }

  // 3. Seed Saved & Liked Recipes for Demo User
  for (const recipe of SEED_RECIPES.slice(0, 3)) {
    await db
      .insert(savedRecipes)
      .values({ userId: demoUser.id, recipeId: recipe.id, quantity: 1 })
      .onConflictDoNothing();
    await db
      .insert(likedRecipes)
      .values({ userId: demoUser.id, recipeId: recipe.id })
      .onConflictDoNothing();
  }

  // 4. Seed Upcoming Meal Plans (if none exist yet for Demo User)
  const existingPlans = await db
    .select({ id: mealPlanning.id })
    .from(mealPlanning)
    .where(eq(mealPlanning.userId, demoUser.id));

  if (existingPlans.length === 0) {
    const today = new Date();
    const plans = [
      { recipe: SEED_RECIPES[2], mealType: "breakfast", date: addDays(today, 0).toISOString() },
      { recipe: SEED_RECIPES[0], mealType: "lunch", date: addDays(today, 1).toISOString() },
      { recipe: SEED_RECIPES[1], mealType: "dinner", date: addDays(today, 2).toISOString() },
    ];

    for (const plan of plans) {
      await db.insert(mealPlanning).values({
        userId: demoUser.id,
        recipeId: plan.recipe.id,
        title: plan.recipe.title,
        mealType: plan.mealType,
        date: plan.date,
      });

      const ingRows = await db
        .select({ uniqueId: extendedIngredients.uniqueId })
        .from(extendedIngredients)
        .where(eq(extendedIngredients.recipeId, plan.recipe.id));

      if (ingRows.length > 0) {
        await db.insert(requiredIngredients).values(
          ingRows.map((row) => ({
            userId: demoUser.id,
            recipeId: plan.recipe.id,
            uniqueIngredientId: row.uniqueId,
            requiredDate: plan.date,
          })),
        );
      }
    }
  }

  // 5. Seed Shopping List items (if none exist yet for Demo User)
  const existingShopping = await db
    .select({ id: userIngredientList.id })
    .from(userIngredientList)
    .where(eq(userIngredientList.userId, demoUser.id));

  if (existingShopping.length === 0) {
    await db.insert(userIngredientList).values([
      { userId: demoUser.id, name: "salmon fillets", amount: 2, unit: "fillets", isPurchased: false, consistency: "SOLID", image: "salmon.png" },
      { userId: demoUser.id, name: "ripe avocado", amount: 2, unit: "large", isPurchased: false, consistency: "SOLID", image: "avocado.jpg" },
      { userId: demoUser.id, name: "baby spinach", amount: 3, unit: "cups", isPurchased: true, consistency: "SOLID", image: "spinach.jpg" },
      { userId: demoUser.id, name: "sourdough bread", amount: 1, unit: "loaf", isPurchased: false, consistency: "SOLID", image: "sourdough-bread.jpg" },
    ]);
  }

  console.log("Demo seed completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
