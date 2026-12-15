import UpdateAccount from "@/app/_components/forms/UpdateAccount";
import UpdatePassword from "@/app/_components/forms/UpdatePassword";
import DeleteAccountSection from "@/app/_components/forms/DeleteAccountSection";
import { Metadata } from "next";
import { auth } from "../_lib/Auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <div className="mb-8 border-b border-stone-200 pb-4 dark:border-stone-700/60">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
          Account &amp; Profile Settings
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Manage your profile details, Cloudflare R2 avatar, and password.
        </p>
      </div>

      <div className="space-y-8">
        <section className="rounded-2xl border border-stone-200 bg-white/80 p-6 shadow-sm dark:border-stone-700/60 dark:bg-natural-beige/90">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            Profile Information
          </h2>
          <UpdateAccount />
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white/80 p-6 shadow-sm dark:border-stone-700/60 dark:bg-natural-beige/90">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            Security &amp; Password
          </h2>
          <UpdatePassword />
        </section>

        <DeleteAccountSection />
      </div>
    </div>
  );
}
