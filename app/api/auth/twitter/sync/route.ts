import { NextResponse } from 'next/server';
import { serverRequest } from '@/lib/serverApi';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = await req.json();
  const { access_token } = body;

  if (!access_token) {
    return NextResponse.json({ error: 'Missing access token' }, { status: 400 });
  }

  const backendRes = await serverRequest<{
    access_token: string;
    refresh_token: string;
    user: any;
  }>(
    `/api/auth/twitter/sync`,
    {
      method:      'POST',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ access_token: access_token }),
      credentials: 'include',
    }
  );

  return NextResponse.json({
    access_token: backendRes.access_token,
    refresh_token: backendRes.refresh_token,
    user: backendRes.user,
  });
}
