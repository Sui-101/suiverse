import ExamContainer from '@/components/certificates/ExamContainer';

export const metadata = {
  title: 'Certification Exam | SuiVerse',
  description: 'Take your Sui blockchain certification exam',
};

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="min-h-screen">
      <ExamContainer examId={parseInt(id)} />
    </main>
  );
}
