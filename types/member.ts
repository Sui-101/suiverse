import { UserInfo } from '@/presentation/hooks/auth/useAuth';

// Legacy member structure (kept for backward compatibility)
export interface LegacyMember {
    name: string;
    link: string;
    bio: string;
    profile: string;
    role: string;
}

// Member list API response structure
export interface MemberListResponse {
    success: boolean;
    data: UserInfo[];
    meta: {
        page: number;
        per_page: number;
        total: number;
        total_pages: number;
    };
}

// For consistency, use UserInfo as Member type
export type Member = UserInfo;
  