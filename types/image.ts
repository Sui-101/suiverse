import { UserResponse } from "./user";

export interface ImageCreateRequest {
    filename: string;
    content_type: string;
}
  
export interface ImageCreateResponse {
    uuid: string;
    url: string;
    key: string;
}
  
export interface ImageResponse {
    image_uuid: string;
    image_url: string;
    user: UserResponse;
    created_at: string; // ISO 8601 date string
}

