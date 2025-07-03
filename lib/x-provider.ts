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

/** Custom provider using x.com OAuth endpoints */
export default function XProvider(
  config: OAuthUserConfig<XProfile>
): OAuthConfig<XProfile> {
  return {
    id: "twitter",
    name: "X",
    type: "oauth",
    checks: ["pkce", "state"],
    authorization:
      "https://x.com/i/oauth2/authorize?scope=users.read tweet.read offline.access users.email",
    token: "https://api.x.com/2/oauth2/token",
    userinfo: "https://api.x.com/2/users/me?user.fields=profile_image_url,confirmed_email",
    profile({ data }) {
      const image = data.profile_image_url?.replace("_normal", "_400x400");
      return {
        id: data.id,
        name: data.name,
        email: data.confirmed_email ?? null,
        image,
      };
    },
    style: { bg: "#1da1f2", text: "#fff" },
    options: config,
  };
}
