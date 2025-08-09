import { NextRequest, NextResponse } from 'next/server';

// GET /api/mock/exams/[id]/submit (for testing)
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await context.params;
  return NextResponse.json({
    success: true,
    message: 'Submit endpoint is accessible',
    examId: resolvedParams.id
  });
}

// POST /api/mock/exams/[id]/submit
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await context.params;
    const id = resolvedParams.id;
    
    // Simple response for testing
    let body;
    try {
      body = await request.json();
    } catch (e) {
      body = { error: 'Failed to parse JSON' };
    }
    
    // For now, just return a mock success response
    const result = {
      success: true,
      data: {
        instance_id: body.instance_id || 1,
        exam_id: parseInt(id),
        score: 85,
        passed: true,
        correct_answers: 8,
        total_questions: 10,
        passing_score: 70,
        time_spent: body.time_spent || 300,
        certificate_issued: true,
        feedback: 'Great job! You passed the exam with 85%!'
      }
    };
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in POST /api/mock/exams/[id]/submit:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: { 
          code: 'INTERNAL_ERROR', 
          message: error?.message || 'Internal server error',
          details: error?.toString()
        } 
      },
      { status: 500 }
    );
  }
}