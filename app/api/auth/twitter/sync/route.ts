import { NextResponse } from 'next/server'
import { BACKEND_BASE_URL } from '@/lib/config'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  // 1) parse incoming body
  const body = await req.json()
  const { access_token } = body
  if (!access_token) {
    return NextResponse.json({ error: 'Missing access token' }, { status: 400 })
  }

  // 2) forward to backend sync endpoint
  const backendRes = await fetch(
    `${BACKEND_BASE_URL}/api/auth/twitter/sync`,
    {
      method:      'POST',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ access_token }),
      credentials: 'include',
    }
  )

  // 3) read backend response
  const data = await backendRes.json()
  const res  = NextResponse.json(data, { status: backendRes.status })

  // 4) forward authToken cookie from backend
  const setCookie = backendRes.headers.get('set-cookie')
  if (setCookie) {
    res.headers.set('set-cookie', setCookie)
  }

  // 5) set our own HttpOnly refreshToken cookie
  const refreshToken = (data.result as any)?.refresh_token
  if (refreshToken) {
    res.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'none',
      path:     '/',
      maxAge:   24 * 3600,
    })
  }

  return res
}
