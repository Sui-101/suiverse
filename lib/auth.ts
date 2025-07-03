import type { NextAuthOptions } from "next-auth";
import XProvider from "./x-provider";
import { APP_BASE_URL } from "./config";

export const authOptions: NextAuthOptions = {
  providers: [
    XProvider({
      clientId: process.env.TWITTER_CLIENT_ID!,
      clientSecret: process.env.TWITTER_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      try {
        await fetch(`${APP_BASE_URL}/api/auth/store`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, account }),
        });
      } catch (err) {
        console.error("mock store failed", err);
      }
      return true;
    },
  },
};
