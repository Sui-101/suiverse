import NextAuth from 'next-auth';
import type { NextAuthOptions } from 'next-auth';
import XProvider from '@/lib/x-provider';

declare module 'next-auth' {
  interface Session {
    backendJwt?: string;
    refreshToken?: string;
  }
  interface JWT {
    backendJwt?: string;
    refreshToken?: string;
  }
}

export const authOptions: NextAuthOptions = {
  // ────────────────────────────────────────────────────────────────────────────
  // 1) Configure your OAuth provider (Twitter, in this case)
  // ────────────────────────────────────────────────────────────────────────────
  providers: [
    XProvider({
      clientId: process.env.TWITTER_CLIENT_ID!,
      clientSecret: process.env.TWITTER_CLIENT_SECRET!,
    }),
  ],

  // ────────────────────────────────────────────────────────────────────────────
  // 2) Override built-in pages for signIn & error
  // ────────────────────────────────────────────────────────────────────────────
  pages: {
    signIn: '/login',
    error:  '/login',
  },

  // ────────────────────────────────────────────────────────────────────────────
  // 3) Callbacks: attach your backend JWT & refreshToken to token & session
  // ────────────────────────────────────────────────────────────────────────────
  callbacks: {
    // Called once on sign-in, then on every JWT callback.
    async jwt({ token, user, account }) {
      // Only on initial sign-in via Twitter:
      if (user && account?.provider === 'twitter' && account.access_token) {
        try {
          // Use absolute URL so this works in Node
          const syncRes = await fetch(
            `${process.env.NEXTAUTH_URL}/api/auth/twitter/sync`,
            {
              method:  'POST',
              headers: { 'Content-Type': 'application/json' },
              body:    JSON.stringify({ access_token: account.access_token }),
            }
          );

          if (syncRes.ok) {
            const { jwt: backendJwt, refresh_token } = await syncRes.json();
            token.backendJwt   = backendJwt;
            token.refreshToken = refresh_token;
          } else {
            console.error('Twitter sync endpoint returned', await syncRes.text());
          }
        } catch (err) {
          console.error('Error syncing Twitter auth:', err);
        }
      }
      return token;
    },

    // Called whenever `getSession()` or `useSession()` is invoked.
    async session({ session, token }) {
      // Expose our custom JWT fields on the Session object
      if (token.backendJwt)   session.backendJwt   = token.backendJwt;
      if (token.refreshToken) session.refreshToken = token.refreshToken;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
