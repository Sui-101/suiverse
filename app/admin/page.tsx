'use client';

import { withAdmin } from '@/providers/AuthProvider';
import AdminDashboard from '@/components/admin/AdminDashboard';

function AdminPage() {
  return (
    <main className="min-h-screen pt-20">
      <AdminDashboard />
    </main>
  );
}

export default withAdmin(AdminPage);
