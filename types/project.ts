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
  PENDING = 0,
  APPROVED = 1,
  REJECTED = 2,
}