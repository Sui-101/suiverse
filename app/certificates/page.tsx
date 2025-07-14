import CertificationDashboard from '@/components/certificates/CertificationDashboard';

export const metadata = {
  title: 'Certificates | SuiVerse',
  description: 'Earn industry-recognized certifications for Sui blockchain expertise',
};

export default function CertificatesPage() {
  return (
    <main className="min-h-screen pt-20">
      <CertificationDashboard />
    </main>
  );
}