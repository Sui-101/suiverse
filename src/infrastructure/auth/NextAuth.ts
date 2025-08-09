import NextAuth from "next-auth";
import type { NextAuthOptions, Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";
import XProvider from "./providers/TwitterProvider";

// Extend NextAuth types to include our custom fields
declare module "next-auth" {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    error?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    refreshTokenExpires?: number;
    error?: string;
  }
}

// Helper function to refresh Twitter tokens
async function refreshTwitterToken(token: JWT): Promise<JWT> {
  try {
    if (!token.refreshToken) {
      throw new Error("No refresh token available");
    }

    console.log("Refreshing Twitter OAuth tokens...");

    const response = await fetch("https://api.twitter.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(
          `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
        ).toString("base64")}`,
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
        client_id: process.env.TWITTER_CLIENT_ID!,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      console.error("Token refresh failed:", refreshedTokens);
      throw refreshedTokens;
    }

    console.log("Twitter tokens refreshed successfully");

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      accessTokenExpires: Date.now() + (refreshedTokens.expires_in ?? 7200) * 1000,
      refreshTokenExpires: Date.now() + 90 * 24 * 60 * 60 * 1000, // 90 days
      error: undefined,
    };
  } catch (error) {
    console.error("Error refreshing token:", error);

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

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
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // Update session every hour
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 24 hours
    // Use proper secret for JWT encryption
    secret: process.env.NEXTAUTH_SECRET!,
  },
  secret: process.env.NEXTAUTH_SECRET!,
  callbacks: {
    async jwt({ token, account, user, trigger }): Promise<JWT> {
      try {
        // Handle force update trigger (used to clear invalid tokens)
        if (trigger === "update" && !token.accessToken) {
          console.log("=== Clearing invalid tokens ===");
          return {};
        }
        
        // Initial sign in
        if (account?.provider === "twitter") {
          console.log("=== Twitter OAuth Initial Login ===");
          console.log("Account object:", JSON.stringify(account, null, 2));
          console.log("User object:", JSON.stringify(user, null, 2));
          console.log("Access Token:", account.access_token);
          console.log("Refresh Token:", account.refresh_token);
          console.log("Token Type:", account.token_type);
          console.log("Expires At:", account.expires_at);
          console.log("Scope:", account.scope);
          console.log("================================");
          
          return {
            ...token,
            accessToken: account.access_token ?? "",
            refreshToken: account.refresh_token ?? "",
            accessTokenExpires: account.expires_at 
              ? account.expires_at * 1000 
              : Date.now() + 7200 * 1000, // Default 2 hours
            refreshTokenExpires: Date.now() + 90 * 24 * 60 * 60 * 1000, // 90 days
          };
        }

        // If we already have valid tokens, return them
        if (token.accessToken && token.refreshToken) {
          // Check if access token has expired
          const accessTokenExpires = token.accessTokenExpires ?? 0;
          if (Date.now() < accessTokenExpires) {
            // Token is still valid
            return token;
          }

          // Check if refresh token is still valid
          const refreshTokenExpires = token.refreshTokenExpires ?? 0;
          if (Date.now() >= refreshTokenExpires) {
            console.log("Refresh token expired, user needs to re-authenticate");
            return {
              ...token,
              error: "RefreshTokenExpired",
            };
          }

          // Access token has expired, try to refresh it
          console.log("Access token expired, attempting to refresh...");
          return refreshTwitterToken(token);
        }

        // No tokens available, return as is
        return token;
      } catch (error) {
        console.error("JWT callback error details:", error);
        console.error("Error stack:", (error as any)?.stack);
        // Don't set error if tokens are already present
        if (token.accessToken && token.refreshToken) {
          return token;
        }
        return {
          ...token,
          error: "JWTError",
        };
      }
    },

    async session({ session, token }): Promise<Session> {
      try {
        console.log("=== NextAuth Session Callback ===");
        console.log("Token in session:", JSON.stringify(token, null, 2));
        console.log("Session user:", JSON.stringify(session.user, null, 2));
        console.log("=================================");
        
        // Only propagate error if we don't have valid tokens
        if (token.error && (!token.accessToken || !token.refreshToken)) {
          console.error("Session error (no valid tokens):", token.error);
          return {
            ...session,
            error: token.error,
          };
        }

        // Add tokens to session (ignore error if we have valid tokens)
        return {
          ...session,
          accessToken: token.accessToken ?? "",
          refreshToken: token.refreshToken ?? "",
        };
      } catch (error) {
        console.error("Session callback error:", error);
        return {
          ...session,
          error: "SessionError",
        };
      }
    },

    async redirect({ url, baseUrl }) {
      // Handle callback redirects
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      
      // Handle OAuth callback
      if (url.includes("/api/auth/callback")) {
        return `${baseUrl}/auth/callback`;
      }
      
      // Default redirect
      return baseUrl;
    },
  },
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      if (process.env.NODE_ENV === "development") {
        console.log("User signed in:", {
          userId: user.id,
          provider: account?.provider,
          isNewUser,
        });
      }
    },
    
    async signOut() {
      if (process.env.NODE_ENV === "development") {
        console.log("User signed out");
      }
    },
  },
  // Only enable debug in development and if explicitly set
  debug: process.env.NODE_ENV === "development" && process.env.NEXTAUTH_DEBUG === "true",
  
  // Add logger to handle errors gracefully
  logger: {
    error(code, metadata) {
      console.error(`NextAuth Error [${code}]:`, metadata);
    },
    warn(code) {
      if (process.env.NODE_ENV === "development") {
        console.warn(`NextAuth Warning [${code}]`);
      }
    },
    debug(code, metadata) {
      if (process.env.NODE_ENV === "development" && process.env.NEXTAUTH_DEBUG === "true") {
        console.debug(`NextAuth Debug [${code}]:`, metadata);
      }
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };