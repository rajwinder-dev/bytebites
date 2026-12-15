import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/app/_lib/Auth";
import { getUserAiGeneratedRecipes } from "@/modules/recipes/ai-history.service";
import AiRecipesHistory from "@/app/_components/features/ai/AiRecipesHistory";

export const metadata: Metadata = {
  title: "AI Recipes",
};

export default async function AiRecipesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  let initialHistory = [] as Awaited<
    ReturnType<typeof getUserAiGeneratedRecipes>
  >;
  try {
    initialHistory = await getUserAiGeneratedRecipes(Number(session.user.id));
  } catch (err) {
    console.warn("[AiRecipesPage] Could not load AI recipe history:", err);
  }

  return <AiRecipesHistory initialHistory={initialHistory} />;
}
