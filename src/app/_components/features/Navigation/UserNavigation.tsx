import React from "react";
import SignOutButton from "../../ui/SignOutButton";
interface props {
  children: React.ReactNode;
}
function UserNavigation({ children }: props) {
  return (
    <nav className="fixed left-0 top-12 z-40 h-[calc(100%-3rem)] w-9 overflow-hidden border-r border-orange-900/10 bg-natural-beige text-orange-900 transition-all hover:w-48 hover:shadow-md dark:border-orange-200/10 dark:text-orange-200">
      <div className="flex h-full w-48 flex-col justify-between">
        {children}
        <ul>
          <SignOutButton />
        </ul>
      </div>
    </nav>
  );
}

export default UserNavigation;
