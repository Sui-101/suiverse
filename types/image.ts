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
    id?: number;
    url?: string;
    key?: string;
    size?: number;
    mime_type?: string;
    created_at?: string;
}

