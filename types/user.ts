export interface UserResponse {
    id: number;
    twitter_id: string;
    twitter_name: string;
    username: string;
    display_name: string;
    role_name: string;
    profile_url: string;
  }
  
  export interface UserBriefResponse {
    id: number;
    username: string;
    twitter_name: string;
    display_name: string;
    profile_url: string;
  }
  
  export interface TwitterUserResponse {
    twitter_name: string;
  }
  