import type { NextAuthConfig } from "next-auth";

// Edge-safe config used by middleware (no Node providers here).
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  trustHost: true,
  providers: [],
  callbacks: {
    // next-auth callback typings are loose across edge/node split
    async jwt({ token, user }: { token: Record<string, unknown>; user?: { id?: string; role?: string } }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({
      session,
      token,
    }: {
      session: {
        expires: string;
        user?: {
          id?: string;
          role?: string;
          email?: string | null;
          name?: string | null;
        };
      };
      token: Record<string, unknown>;
    }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
} as unknown as NextAuthConfig;
