export interface UserResponse {
  user_id: number;
  username: string;
  email: string;
  name: string;
  bio?: string;
  profile_image_url?: string;
  twitter_id?: string;
  twitter_username?: string;
  role: string;
  points: number;
  created_at: number;
  updated_at: number;
}

export interface UserBriefResponse {
  id: number;
  username: string;
  profile: any | null;
}

export interface UserUpdateRequest {
  name?: string;
  bio?: string;
  profile_image_url?: string;
}

export interface LeaderboardUser {
  user_id: number;
  username: string;
  email: string;
  total_points: number;
  rank: number;
  avatar?: string;
}
