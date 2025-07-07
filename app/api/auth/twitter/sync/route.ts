import { NextResponse } from 'next/server'
import { BACKEND_BASE_URL } from '@/lib/config'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const { access_token } = await req.json()
    if (!access_token) {
      return NextResponse.json({ error: 'Missing access token' }, { status: 400 })
    }
    const res = await fetch(`${BACKEND_BASE_URL}/api/auth/twitter/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access_token }),
      credentials: 'include',
    })
    const body = await res.json()
    if (!res.ok || body.error) {
      return NextResponse.json(
        { error: body.error || 'Failed to sync auth' },
        { status: res.status }
      )
    }
    const access = body.access_token ?? body.result?.access_token
    const refresh = body.refresh_token ?? body.result?.refresh_token
    const store = await cookies()

    if (access) store.set('authToken', access)
    if (refresh) store.set('refreshToken', refresh)
    return NextResponse.json({ access, refresh_token: refresh })
  } catch (e) {
    console.error('Auth sync failed', e)
    return NextResponse.json({ error: 'Failed to sync auth' }, { status: 500 })
  }
}
