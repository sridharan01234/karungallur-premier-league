import crypto from "crypto";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

if (!process.env.NEXTAUTH_SECRET)
  throw new Error("NEXTAUTH_SECRET not defined");
if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)
  throw new Error(
    "ADMIN_USERNAME and ADMIN_PASSWORD must be defined in environment",
  );

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const validUsername = safeEqual(
          credentials.username,
          process.env.ADMIN_USERNAME ?? "",
        );
        const validPassword = safeEqual(
          credentials.password,
          process.env.ADMIN_PASSWORD ?? "",
        );
        if (!validUsername || !validPassword) return null;

        return {
          id: "1",
          name: credentials.username,
          email: `${credentials.username}@admin.local`,
        };
      },
    }),
  ],
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token }) {
      if (token.sub) {
        session.user = {
          ...session.user,
          name: token.name ?? null,
          email: token.email ?? null,
        };
      }
      return session;
    },
  },
};
