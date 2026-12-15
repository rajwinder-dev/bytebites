"use client";
import Link from "next/link";
import {
  HiCalendar,
  HiClock,
  HiHeart,
  HiHome,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineShoppingBag,
  HiOutlineShoppingCart,
  HiOutlineSparkles,
  HiOutlineThumbUp,
  HiOutlineUser,
  HiShoppingBag,
  HiShoppingCart,
  HiSparkles,
  HiThumbUp,
  HiUser,
} from "react-icons/hi";
import UserNavigation from "../features/Navigation/UserNavigation";
import { usePathname } from "next/navigation";
import { cloneElement } from "react";
import { useSession } from "next-auth/react";
import { useRecipeData } from "@/app/_context/RecipeDataContext";

function UserNavLinks() {
  const session = useSession();
  const user = session.data?.user;
  const pathName = usePathname();
  const { unreadAiRecipesCount } = useRecipeData();
  const userNavigation = [
    {
      name: "Home",
      link: "/",
      icon: <HiOutlineHome />,
      active: <HiHome />,
    },
    {
      name: "Dashboard",
      link: "/dashboard",
      icon: <HiOutlineClock />,
      active: <HiClock />,
    },
    {
      name: "AI Recipes",
      link: "/ai-recipes",
      icon: <HiOutlineSparkles />,
      active: <HiSparkles />,
      badgeCount: unreadAiRecipesCount,
    },
    {
      name: "Bookmarks",
      link: "/bookmarks",
      icon: <HiOutlineHeart />,
      active: <HiHeart />,
    },
    {
      name: "Shopping List",
      link: "/shopping",
      icon: <HiOutlineShoppingBag />,
      active: <HiShoppingBag />,
    },
    {
      name: "Cart",
      link: "/shoppingList",
      icon: <HiOutlineShoppingCart />,
      active: <HiShoppingCart />,
    },
    {
      name: "Meal Planning",
      link: "/mealPlanner",
      icon: <HiOutlineCalendar />,
      active: <HiCalendar />,
    },
    {
      name: "Likes",
      link: "/likes",
      icon: <HiOutlineThumbUp />,
      active: <HiThumbUp />,
    },
    {
      name: "Profile",
      link: "/profile",
      icon: <HiOutlineUser />,
      active: <HiUser />,
    },
  ];
  if (!user) return null;
  return (
    <UserNavigation>
      <ul className="w-full py-1">
        {userNavigation.map((item) => {
          const isActive = item.link === pathName;
          return (
            <li key={item.name}>
              <Link
                href={item.link}
                prefetch={true}
                className={`my-1 flex items-center justify-start gap-2.5 p-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/15 font-semibold text-primary dark:bg-primary/20 dark:text-orange-300"
                    : "hover:bg-accent/20 hover:text-orange-950 dark:hover:bg-accent/20 dark:hover:text-orange-100"
                }`}
              >
                <span className="relative shrink-0">
                  {isActive
                    ? cloneElement(item.active, {
                        className: `h-5 w-5 shrink-0`,
                      })
                    : cloneElement(item.icon, {
                        className: `h-5 w-5 shrink-0`,
                      })}
                  {item.badgeCount ? (
                    <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                    </span>
                  ) : null}
                </span>
                <span className="flex flex-1 items-center justify-between whitespace-nowrap">
                  <span>{item.name}</span>
                  {item.badgeCount ? (
                    <span className="ml-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:text-stone-950">
                      {item.badgeCount > 9 ? "9+" : item.badgeCount}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </UserNavigation>
  );
}

export default UserNavLinks;
