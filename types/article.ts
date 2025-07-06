export interface Article {
  id: number;
  title: string;
  link: string;
  thumbnail?: string;
  pubDate?: string;
  categories?: string[];
  language?: string;
  heart: number;
  author: Author;
  org: Organization;
  registrar: Registrar;
  am_i_like?: boolean;
  state: string;
}

export interface Profile {
  /** Display name of the person or organization */
  name: string;
  /** X (formerly Twitter) profile URL */
  X: string;
  /** URL of the profile image/avatar */
  image: string;
}


/** Organization associated with the article */
export type Organization = Profile;

/** Registrar (submitter) of the article registration request */
export type Registrar = Profile;
// API Response Types
export interface Category {
  category_name: string;
}

export interface UserResponse {
  id: number;
  twitter_id: string;
  username: string;
  display_name: string;
  role_name: string;
  profile_url: string;
}

// Form Data Types
export interface Author {
  user_id?: number;
  twitter_id?: string;
  username?: string;
  profile_url?: string;
}

export interface FormData {
  title: string;
  link: string;
  image_uuid: string;
  org: {
    name: string;
    site: string;
  };
  categories: { category_id: string }[];
  authors: Author[];
}

export interface FormErrors {
  title?: string;
  link?: string;
  image?: string;
  org?: {
    name?: string;
    site?: string;
  };
  categories?: string;
  authors?: string;
}

// Component Props Types
export interface ArticleRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: { user: { name: string; email?: string; image?: string | null } } | null;
}

// API Response Types for Image Upload
export interface ImageUploadResponse {
  error: string;
  result: {
    key: string;
    url: string;
    uuid: string;
  };
}

// API Response Types for Categories
export interface CategoriesResponse {
  error: string;
  result: Category[];
}

// API Response Types for User Search
export interface UserSearchResponse {
  error: string;
  result: UserResponse[];
}