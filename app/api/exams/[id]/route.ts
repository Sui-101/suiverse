import { NextResponse } from 'next/server';
import { mockExams } from '@/app/api/mock/data/examData';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const examId = parseInt(id);
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  try {
    const exam = mockExams.find(e => e.id === examId);
    
    if (!exam) {
      return NextResponse.json(
        { error: 'Exam not found' },
        { status: 404 }
      );
    }
    
    // Return exam details with actual question count and duration
    const examDetails = {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      pass_score: exam.pass_score,
      passing_score: exam.pass_score, // alias for compatibility
      duration: exam.duration || 600,
      time_limit: exam.duration || 600, // alias for compatibility
      status: exam.status,
      question_count: exam.questions?.length || 10,
      difficulty: exam.title?.includes('Fundamental') || exam.title?.includes('Basics') ? 'Beginner' :
                  exam.title?.includes('Advanced') || exam.title?.includes('Developer') ? 'Intermediate' :
                  exam.title?.includes('Expert') ? 'Expert' : 
                  exam.title?.includes('Master') ? 'Master' : 'Intermediate',
      created_at: exam.created_at,
      start_at: exam.start_at,
      end_at: exam.end_at
    };
    
    return NextResponse.json({
      success: true,
      data: examDetails
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch exam details' },
      { status: 500 }
    );
  }
}