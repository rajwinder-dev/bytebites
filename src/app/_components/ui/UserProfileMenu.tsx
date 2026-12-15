import Link from "next/link";
import { Ref } from "react";
import useUserAuth from "@/app/_hooks/useUserAuth";
import { useRecipeData } from "@/app/_context/RecipeDataContext";

interface props {
  ref?: Ref<HTMLDivElement>;
}
function UserProfileMenu({ ref }: props) {
  const { userSignOut } = useUserAuth();
  const { unreadAiRecipesCount } = useRecipeData();
  const menuButtons = [
    { name: "Dashboard", link: "/dashboard" },
    { name: "AI Recipes", link: "/ai-recipes", badge: unreadAiRecipesCount },
    { name: "Bookmarks", link: "/bookmarks" },
    { name: "Shopping List", link: "/shopping" },
    { name: "Profile", link: "/profile" },
  ];
  return (
    <div
      ref={ref}
      className="absolute -right-0 top-[50px] z-40 min-w-40 rounded-md border border-accent bg-natural-beige text-start shadow-md"
    >
      <ul className="flex w-full flex-col items-stretch p-2">
        {menuButtons.map((item) => (
          <li key={item.name}>
            <Link
              href={item.link}
              className="flex items-center justify-between rounded-sm p-1 transition-colors hover:bg-accent/20 hover:text-orange-950 dark:hover:bg-accent/20 dark:hover:text-orange-100"
            >
              <span>{item.name}</span>
              {item.badge ? (
                <span className="ml-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:text-stone-950">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
        <li>
          <a
            onClick={() => userSignOut()}
            className="block w-full cursor-pointer rounded-sm p-1 text-start transition-colors hover:bg-accent/20 hover:text-orange-950 dark:hover:bg-accent/20 dark:hover:text-orange-100"
          >
            Sign Out
          </a>
        </li>

      </ul>
    </div>
  );
}

export default UserProfileMenu;
