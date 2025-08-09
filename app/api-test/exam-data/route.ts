import { NextResponse } from 'next/server';
import { mockExams } from '@/app/api/mock/data/examData';

export async function GET() {
  const examsWithCounts = mockExams.map(exam => ({
    id: exam.id,
    title: exam.title,
    questionCount: exam.questions?.length || 0,
    duration: exam.duration,
    passScore: exam.pass_score
  }));

  return NextResponse.json({
    success: true,
    data: examsWithCounts
  });
}