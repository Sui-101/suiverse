import type { OAuthConfig, OAuthUserConfig } from "next-auth/providers";

export interface XProfile {
  data: {
    id: string;
    name: string;
    confirmed_email?: string;
    username: string;
    profile_image_url?: string;
  };
  [claim: string]: unknown;
}

/** Custom provider using Twitter OAuth endpoints */
export default function XProvider(
  config: OAuthUserConfig<XProfile>
): OAuthConfig<XProfile> {
  console.log("=== Twitter Provider Configuration ===");
  console.log("Client ID:", config.clientId);
  console.log("Has Client Secret:", !!config.clientSecret);
  console.log("=====================================");
  
  return {
    id: "twitter",
    name: "X",
    type: "oauth",
    checks: ["pkce", "state"],
    authorization:
      "https://x.com/i/oauth2/authorize?scope=users.read%20tweet.read%20offline.access%20users.email",
    token: "https://api.twitter.com/2/oauth2/token",
    // Only request basic user info without special fields
    userinfo: "https://api.twitter.com/2/users/me",
    profile({ data }) {
      console.log("=== Twitter Profile Data ===");
      console.log("Profile data:", JSON.stringify(data, null, 2));
      console.log("============================");
      
      const image = data.profile_image_url?.replace("_normal", "_400x400");
      return {
        id: data.id,
        name: data.name,
        email: data.username ? `${data.username}@twitter.com` : null,
        image,
      };
    },
    style: { bg: "#1da1f2", text: "#fff" },
    options: config,
  };
}