import NextAuth from "next-auth";
import type { NextAuthOptions } from "next-auth";
import XProvider from "@/lib/x-provider";

export const authOptions: NextAuthOptions = {
  providers: [
    XProvider({
      clientId:     process.env.TWITTER_CLIENT_ID!,
      clientSecret: process.env.TWITTER_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
    error:  "/login",
  },
  session: {
    strategy: "jwt",
    maxAge:   24 * 60 * 60, // 24h
  },
  secret: process.env.NEXTAUTH_SECRET!,
  callbacks: {
    async jwt({ token, account }) {
      if (account?.provider === "twitter") {
        token.accessToken  = account.access_token  ?? "";
        token.refreshToken = account.refresh_token ?? "";
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken  = token.accessToken  ?? "";
      session.refreshToken = token.refreshToken ?? "";
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as POST };
