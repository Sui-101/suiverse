import { UserBriefResponse } from "./user";

export interface PointLog {
    user_id: number;
    points: number;
}
  
export interface PointTopResponse {
    user: UserBriefResponse;
    total_points: number;
    rank: number;
}
  