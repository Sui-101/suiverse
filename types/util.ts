import { ArticleAuthorRequest } from "./article";
import { OrganizationBriefRequest } from "./organization";

export function createTwitterAuthor(twitterName: string): ArticleAuthorRequest {
    return { twitter_id: twitterName };
}
  
// For creating authors with existing user IDs
export function createUserAuthor(userId: number): ArticleAuthorRequest {
    return { user_id: userId };
}
  
// Type guard for checking if organization has ID
export function isExistingOrganization(org: OrganizationBriefRequest): org is Required<Pick<OrganizationBriefRequest, 'id'>> {
    return org.id !== undefined;
}
  
// Type guard for checking if organization needs to be created
export function isNewOrganization(org: OrganizationBriefRequest): org is Required<Pick<OrganizationBriefRequest, 'name' | 'site'>> {
    return org.name !== undefined && org.site !== undefined;
}