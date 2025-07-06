import NextAuth from "next-auth"
import type { NextAuthOptions } from "next-auth"
import XProvider from "@/lib/x-provider"
import { serverRequest } from "@/lib/serverApi"

declare module "next-auth" {
  interface Session {
    backendJwt?: string
    refreshToken?: string
  }
  interface JWT {
    backendJwt?: string
    refreshToken?: string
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
  callbacks: {
    // Twitter 로그인 직후, Go 백엔드 /sync 호출해서 JWT 받아와서 token에 저장
    async jwt({ token, user, account }) {
      if (user && account?.provider === "twitter" && account.access_token) {
        try {
          const res = await serverRequest<{ jwt: string; refresh_token?: string }>(
            "/api/auth/twitter/sync",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ access_token: account.access_token }),
            }
          )
          token.backendJwt = res.jwt
          if (res.refresh_token) {
            token.refreshToken = res.refresh_token
          }
        } catch (e) {
          console.error("backend sync failed", e)
        }
      }
      return token
    },

    // useSession() 호출 시, session에 backendJwt, refreshToken 필드로 노출
    async session({ session, token }) {
      if (token.backendJwt) {
        session.backendJwt = token.backendJwt
      }
      if (token.refreshToken) {
        session.refreshToken = token.refreshToken
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
