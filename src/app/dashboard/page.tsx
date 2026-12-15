import ActivityCard from "../_components/features/dashboard/ActivityCard";
import MakeRecipeCard from "../_components/features/dashboard/MakeRecipeCard";
import MealCalendarCard from "../_components/features/MealPlanning/MealCalanderCard";
import RequiredIngredientCard from "../_components/features/dashboard/RequiredIngredientCard";
import { auth } from "../_lib/Auth";
import { Metadata } from "next";
import DashBoardCards from "../_components/features/dashboard/DashBoardCards";
import CartCard from "../_components/features/dashboard/CartCard";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
};

async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold capitalize tracking-tight text-stone-900 dark:text-stone-100">
            Welcome back, {session.user.name || "Chef"}
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Here&apos;s your kitchen overview, upcoming meals, and shopping status.
          </p>
        </div>
      </div>

      <div className="grid min-h-[calc(100vh-180px)] grid-cols-1 place-content-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <DashBoardCards />
        <ActivityCard />
        <RequiredIngredientCard />
        <CartCard />
        <MakeRecipeCard />
        <MealCalendarCard />
      </div>
    </div>
  );
}

export default DashboardPage;
