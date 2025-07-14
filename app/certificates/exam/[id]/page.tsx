import ExamContainer from '@/components/certificates/ExamContainer';

export const metadata = {
  title: 'Certification Exam | SuiVerse',
  description: 'Take your Sui blockchain certification exam',
};

export default function ExamPage({ params }: { params: { id: string } }) {
  return (
    <main className="min-h-screen pt-20">
      <ExamContainer examId={parseInt(params.id)} />
    </main>
  );
}
