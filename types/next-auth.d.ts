import { DefaultSession, DefaultUser, JWT as DefaultJWT } from "next-auth";

declare module "next-auth" {
  /**
   * Extend NextAuth Session to include backend JWTs
   */
  interface Session extends DefaultSession {
    user: DefaultSession["user"] & {
      id: number;
      twitter_id: string;
      username: string;
      display_name: string;
      role_name: string;
      profile_url: string;
    };
    /** Optional backend-issued access token */
    accessToken?: string;
    /** Optional backend-issued refresh token */
    refreshToken?: string;
  }

  /**
   * Extend JWT payload to carry our tokens
   */
  interface JWT extends DefaultJWT {
    accessToken?: string;
    refreshToken?: string;
  }

  /**
   * Extend the default User object
   */
  interface User extends DefaultUser {
    id: number;
    twitter_id: string;
    username: string;
    display_name: string;
    role_name: string;
    profile_url: string;
  }
}
