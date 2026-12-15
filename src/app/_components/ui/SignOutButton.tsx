"use client";
import { HiOutlineLogout } from "react-icons/hi";
import useUserAuth from "@/app/_hooks/useUserAuth";

function SignOutButton() {
  const { userSignOut } = useUserAuth();
  return (
    <button
      className="my-2 flex w-full items-center justify-start gap-2.5 p-2 text-sm font-medium transition-colors hover:bg-accent/20 hover:text-orange-950 dark:hover:bg-accent/20 dark:hover:text-orange-100"
      onClick={() => userSignOut()}
    >
      <HiOutlineLogout className="h-5 w-5 shrink-0" />
      <span className="whitespace-nowrap">Sign Out</span>
    </button>
  );
}

export default SignOutButton;
