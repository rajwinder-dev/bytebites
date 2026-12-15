import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcrypt";
import { signInSchema } from "./zod";
import {
  createUserAccount,
  getUserByEmail,
} from "@/modules/users/user.service";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Google,
    Credentials({
      name: "credentials",
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        try {
          const { email: inputEmail, password: inputPassword } =
            await signInSchema.parseAsync(credentials);

          const user = await getUserByEmail(inputEmail);
          if (!user || !user.password || user.password === "NOT DEFINED") {
            return null;
          }

          const isValidPassword = await bcrypt.compare(
            inputPassword,
            user.password,
          );
          if (!isValidPassword) return null;

          return {
            id: String(user.id),
            name: user.username || user.email.split("@")[0],
            email: user.email,
            image: user.image || "/user.png",
          };
        } catch (error) {
          console.error("[Auth] Credentials authorize error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "credentials") return true;

      if (account?.provider === "google") {
        try {
          const email = profile?.email || user.email;
          if (!email) return false;

          const existing = await getUserByEmail(email);
          if (!existing) {
            const { user: created, error } = await createUserAccount({
              email,
              username: profile?.name || user.name || email.split("@")[0],
              image:
                (profile as { picture?: string } | undefined)?.picture ||
                user.image ||
                "/user.png",
              password: null,
              initialPoints: 25,
            });
            if (error || !created) {
              console.error("[Auth] Error creating Google user:", error);
              return false;
            }
            user.id = String(created.id);
            user.name = created.username;
            user.image = created.image;
          } else {
            user.id = String(existing.id);
            user.name = existing.username;
            user.image = existing.image;
          }
          return true;
        } catch (error) {
          console.error("[Auth] Error during Google sign-in:", error);
          return false;
        }
      }
      return false;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
      }
      if (trigger === "update" && session?.user) {
        if (session.user.name) token.name = session.user.name;
        if (session.user.image) token.picture = session.user.image;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: String(token.id ?? ""),
        name: (token.name as string) || "",
        email: (token.email as string) || "",
        image: (token.picture as string) || "/user.png",
        emailVerified: null,
      };
      return session;
    },
  },
});
