import { UserResponse } from "./user";

export interface AuthSyncRequest {
    access_token: string;
    refresh_token: string;
  }
  
  export interface AuthRefreshRequest {
    refresh_token: string;
  }
  
  export interface AuthSignupRequest {
    username: string;
    display_name: string;
    email: string;
    password: string;
  }
  
  export interface AuthVerifyEmailRequest {
    email: string;
    code: string;
  }
  
  export interface AuthLoginRequest {
    email: string;
    password: string;
  }
  
  export interface AuthConnectTwitterRequest {
    access_token: string;
  }
  
  export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    user: UserResponse;
  }
  