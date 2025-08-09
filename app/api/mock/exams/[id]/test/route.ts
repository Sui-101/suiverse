import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  return NextResponse.json({
    success: true,
    message: 'Test route working',
    id: params.id,
    path: request.url
  });
}