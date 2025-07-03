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

/** Author of an article */
export type Author = Profile;

/** Organization associated with the article */
export type Organization = Profile;

/** Registrar (submitter) of the article registration request */
export type Registrar = Profile;
