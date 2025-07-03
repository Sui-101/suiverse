import { NextResponse } from 'next/server';
import { BACKEND_BASE_URL } from '@/lib/config';

export async function PUT(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/article/heart?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to update heart' },
      { status: 500 }
    );
  }
}
