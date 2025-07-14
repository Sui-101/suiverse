'use client';

import { withAuth } from '@/providers/AuthProvider';
import ProfileDashboard from '@/components/profile/ProfileDashboard';

function ProfilePage() {
  return (
    <main className="min-h-screen pt-20">
      <ProfileDashboard />
    </main>
  );
}

export default withAuth(ProfilePage);