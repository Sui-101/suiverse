import type { NextAuthOptions } from "next-auth";
import XProvider from "./x-provider";
import { appRequest } from './api';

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
        await appRequest(`/api/auth/store`, {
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
