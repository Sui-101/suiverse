import { NextResponse } from 'next/server'
import { authApi } from '@/src/infrastructure/api'

export const dynamic = 'force-dynamic'

// Mock response for development when backend is not available
const createMockResponse = (access_token: string) => {
  return {
    success: true,
    result: {
      access_token: access_token,
      refresh_token: access_token, // Use same token for mock
      user: {
        id: 1,
        username: 'twitter_user',
        email: 'user@twitter.com',
        role: 'member',
        provider: 'twitter',
        created_at: new Date().toISOString(),
        twitter_username: 'twitter_user',
        profile_image: 'https://pbs.twimg.com/profile_images/default.png'
      }
    }
  }
}

export async function POST(req: Request) {
  try {
    // 1) parse incoming body
    let body: any
    try {
      body = await req.json()
    } catch (parseErr: any) {
      return NextResponse.json(
        { error: 'Invalid JSON', message: parseErr.message },
        { status: 400 }
      )
    }

    console.log('=== Twitter Sync Route - Incoming Request ===')
    console.log('Body:', JSON.stringify(body, null, 2))
    console.log('Access Token:', body.access_token)
    console.log('Refresh Token:', body.refresh_token)
    console.log('Token length:', body.access_token?.length)
    console.log('Token preview:', body.access_token?.substring(0, 50) + '...')
    console.log('============================================')

    const { access_token, refresh_token } = body
    if (!access_token) {
      console.error('ERROR: Missing access token in request body')
      return NextResponse.json({ error: 'Missing access token' }, { status: 400 })
    }

    // First, fetch user info from Twitter using the access token
    // Note: This is a direct Twitter API call, not our backend, so we use fetch
    console.log('=== Fetching Twitter User Info ===')
    console.log('Using access token for Twitter API call')
    let isTwitterTokenValid = false
    try {
      // Only request basic fields that don't require special scopes
      const twitterUserResponse = await fetch('https://api.twitter.com/2/users/me', {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      })
      
      console.log('Twitter API Response Status:', twitterUserResponse.status)
      console.log('Twitter API Response Headers:', JSON.stringify(Object.fromEntries(twitterUserResponse.headers.entries()), null, 2))
      
      if (twitterUserResponse.ok) {
        const twitterData = await twitterUserResponse.json()
        console.log('Twitter user data SUCCESS:', JSON.stringify(twitterData, null, 2))
        isTwitterTokenValid = true
      } else {
        console.error('Twitter API call FAILED with status:', twitterUserResponse.status)
        // Twitter API v2 might have different response format
        const errorData = await twitterUserResponse.text()
        console.error('Twitter error response:', errorData)
        
        // If token is invalid (401), return error to trigger re-authentication
        if (twitterUserResponse.status === 401) {
          console.error('=== TWITTER TOKEN IS INVALID - NEED TO RE-AUTHENTICATE ===')
          return NextResponse.json(
            { 
              error: 'Invalid Twitter Token', 
              message: 'Twitter access token is invalid or expired. Please login again.',
              code: 'INVALID_TWITTER_TOKEN'
            },
            { status: 401 }
          )
        }
      }
    } catch (twitterError) {
      console.error('Exception while fetching Twitter user info:', twitterError)
    }
    console.log('==================================')

    // 2) Call backend sync endpoint using OpenAPI client
    console.log('=== Calling Backend Twitter Sync API ===')
    console.log('Sending to backend:')
    console.log('  - access_token:', access_token?.substring(0, 50) + '...')
    console.log('  - refresh_token:', refresh_token?.substring(0, 50) + '...')
    
    let response: any
    try {
      // Use the OpenAPI client to call the Twitter sync endpoint
      // The API expects a wrapper object with 'request' property
      response = await authApi.v1AuthTwitterSyncPost({
        request: {
          access_token: access_token,
          refresh_token: refresh_token
        }
      })
      
      console.log('Backend Response Status:', response.status)
      console.log('Backend Response Data:', JSON.stringify(response.data, null, 2))
      console.log('Backend JWT Token:', response.data?.result?.access_token?.substring(0, 50) + '...')
      console.log('=======================================')
      
      const res = NextResponse.json(response.data, { status: response.status })
      
      // 4) forward authToken cookie from backend if present
      const refreshToken = response.data?.result?.refresh_token || response.data?.data?.refresh_token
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
      
    } catch (fetchError: any) {
      console.error('[sync] Failed to connect to backend:', fetchError)
      
      // If in development mode and backend is not available, use mock response
      if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'dev') {
        console.log('[sync] Using mock response for development')
        const mockData = createMockResponse(access_token)
        const res = NextResponse.json(mockData, { status: 200 })
        
        // Set mock refresh token cookie
        res.cookies.set('refreshToken', access_token, {
          httpOnly: true,
          secure:   process.env.NODE_ENV === 'production',
          sameSite: 'none',
          path:     '/',
          maxAge:   24 * 3600,
        })
        
        return res
      }
      
      // Check if it's a connection error
      if (fetchError.code === 'ECONNREFUSED' || fetchError.message?.includes('ECONNREFUSED')) {
        return NextResponse.json(
          { 
            error: 'Backend Connection Failed', 
            message: 'Unable to connect to backend server. Please ensure the backend is running.'
          },
          { status: 503 }
        )
      }
      
      // Check if it's an API error response
      if (fetchError.response?.data) {
        return NextResponse.json(
          fetchError.response.data,
          { status: fetchError.response.status || 500 }
        )
      }
      
      throw fetchError
    }

  } catch (err: any) {
    console.error('[sync] unexpected server error:', err)
    console.error('[sync] Error stack:', err.stack)

    // Check if it's a connection error
    if (err.cause?.code === 'ECONNREFUSED' || err.message?.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { 
          error: 'Backend Connection Failed', 
          message: 'Unable to connect to backend server. Please ensure the backend is running.',
          details: `Attempted to connect to backend server`
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: 'Internal Server Error', message: err.message },
      { status: 500 }
    )
  }
}
