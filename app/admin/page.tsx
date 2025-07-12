import { Metadata } from 'next';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard | SuiVerse',
  description: 'Administrative dashboard for managing categories and articles',
};

export default function AdminPage() {
  return <AdminDashboard />;
}