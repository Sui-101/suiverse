export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthSignupRequest {
  username: string;
  email: string;
  password: string;
  name?: string;
}

export interface AuthSyncRequest {
  access_token: string;
  refresh_token?: string;
}

export interface AuthVerifyEmailRequest {
  token: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  expires_at: string;
  user: {
    user_id: number;
    username: string;
    email: string;
    name: string;
    profile_image_url?: string;
    role: string;
  };
}