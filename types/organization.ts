export enum OrgStatus {
    UNKNOWN = 0,
    ACTIVE = 1,
    INACTIVE = 2,
    SUSPENDED = 3
}
  
export interface OrganizationRequest {
    name: string;
    website?: string;
    description?: string;
}
  
export interface OrganizationResponse {
    org_id: number;
    name: string;
    website: string;
    description: string;
    org_status: OrgStatus;
}
  
export interface OrganizationBriefRequest {
    id?: number;
    name?: string;
    site?: string;
}
  
export interface OrganizationStatusUpdateRequest {
    status: OrgStatus;
}
