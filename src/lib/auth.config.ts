import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as {
          id: string;
          role: string;
          roleLabel: string;
          section?: string | null;
          permissions: string[];
        };
        token.id = u.id;
        token.role = u.role;
        token.roleLabel = u.roleLabel;
        token.section = u.section ?? null;
        token.permissions = u.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const su = session.user as unknown as {
          id: string;
          role: string;
          roleLabel: string;
          section?: string | null;
          permissions: string[];
        };
        su.id = token.id as string;
        su.role = token.role as string;
        su.roleLabel = token.roleLabel as string;
        su.section = (token.section as string | null) ?? null;
        su.permissions = (token.permissions as string[]) ?? ["/dashboard"];
      }
      return session;
    },
  },
};
