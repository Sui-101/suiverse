import { NextResponse } from 'next/server';
import { backendRequest } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await backendRequest(`/api/quizzes`);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch quizzes' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const data = await backendRequest(`/api/quizzes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create quiz' }, { status: 500 });
  }
}