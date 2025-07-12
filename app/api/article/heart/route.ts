import { NextResponse } from 'next/server';
import { clientRequest } from '@/lib/clientApi';

export async function PUT(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  try {
    const data = await clientRequest(`/api/article/heart?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to update heart' },
      { status: 500 }
    );
  }
}
