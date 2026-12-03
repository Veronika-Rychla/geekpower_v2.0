import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { getUserByEmail } from "@/lib/data";
import type { Role } from "@/lib/types";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await getUserByEmail(email);

        if (!user || !user.passwordHash || user.status !== "Active") {
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          password,
          user.passwordHash,
        );

        if (!passwordMatches) {
          return null;
        }

        return {
          id: user.guid,
          name: `${user.firstName} ${user.lastName}`.trim(),
          email: user.email,
          role: user.role ?? undefined,
          locale: user.locale,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          role: (user as { role?: Role }).role,
          locale: user.locale,
        };
      }
      return token;
    },
    async session({ session, token }) {
      if (!session.user) {
        return session;
      }
      return {
        ...session,
        user: {
          ...session.user,
          role: token.role,
          guid: token.sub,
          locale: token.locale,
        },
      };
    },
  },
});
