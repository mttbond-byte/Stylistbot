import NextAuth from "next-auth";
import EmailProvider from "next-auth/providers/email";
import type { NextAuthConfig } from "next-auth";
import { getUserByEmail, createUser } from "./notion";

export const authConfig: NextAuthConfig = {
  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM || "noreply@stylistbot.com",
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    verifyRequest: "/auth/verify",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      // Auto-create user in Notion if they don't exist
      const existing = await getUserByEmail(user.email);
      if (!existing) {
        await createUser({
          email: user.email,
          name: user.name || user.email.split("@")[0],
          onboardingComplete: false,
        });
      }
      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        const notionUser = await getUserByEmail(session.user.email);
        if (notionUser) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (session as any).userId = notionUser.id;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (session as any).onboardingComplete = notionUser.onboardingComplete;
        }
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
