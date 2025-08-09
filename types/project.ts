import { CategoryResponse } from "./category";
import { UserResponse } from "./user";

export interface ProjectListingRequest {
  name: string;
  description: string;
  website?: string;
  github?: string;
  twitter?: string;
  logo_url?: string;
  category_ids?: number[];
  tags?: string[];
  contact_email: string;
  additional_info?: string;
}

export interface ProjectResponse {
  project_id: number;
  name: string;
  description: string;
  website?: string;
  github?: string;
  twitter?: string;
  logo?: {
    url: string;
    width: number;
    height: number;
  };
  categories: CategoryResponse[];
  tags: string[];
  hearts: number;
  submitter: UserResponse;
  status: ProjectStatus;
  created_at: number;
  updated_at: number;
}

export enum ProjectStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

// Project interface for frontend components (matches DtoProjectResponse)
export interface Project {
  id: number;
  project_id?: number; // For backward compatibility
  name: string;
  description: string;
  summary?: string;
  website?: string;
  website_url?: string;
  github?: string;
  github_url?: string;
  repository_url?: string;
  documentation_url?: string;
  demo_url?: string;
  live_url?: string;
  twitter?: string;
  logo_url?: string;
  logo_image_id?: number;
  thumbnail_image_id?: number;
  category?: CategoryResponse;
  categories?: CategoryResponse[];
  tags?: string | string[];
  hearts?: number;
  like_count?: number;
  view_count?: number;
  bookmark_count?: number;
  comment_count?: number;
  submitter?: UserResponse;
  user_id?: number;
  organization_id?: number;
  status?: ProjectStatus | string;
  development_status?: string;
  is_featured?: boolean;
  is_public?: boolean;
  is_opensource?: boolean;
  created_at?: number | string;
  updated_at?: number | string;
  featured_at?: string;
  launched_at?: string;
  difficulty?: string;
  license?: string;
  primary_language?: string;
  version?: string;
  slug?: string;
}

export interface ProjectStats {
  total_projects?: number;
  approved?: number;
  pending?: number;
  rejected?: number;
  featured_count?: number;
  recent_count?: number;
}