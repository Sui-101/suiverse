import { NextResponse } from 'next/server';
import { usersApi } from '@/src/infrastructure/api';
import { apiClient } from '@/src/infrastructure/api/axios-instance';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    let token: string | null = null;
    
    if (authHeader) {
      // Extract token from Bearer header
      token = authHeader.replace('Bearer ', '');
    } else {
      // Try to get token from cookies
      token = req.headers.get('cookie')?.match(/authToken=([^;]+)/)?.[1] || null;
    }
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'No authentication token provided' },
        { status: 401 }
      );
    }
    
    // Temporarily set the token in the axios instance
    const originalAuth = apiClient.defaults.headers.common['Authorization'];
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    try {
      // Use the OpenAPI client to fetch user profile
      const response = await usersApi.v1UsersMeGet();
      
      // Return the response data
      return NextResponse.json(response.data, { status: response.status });
    } finally {
      // Restore original auth header
      if (originalAuth) {
        apiClient.defaults.headers.common['Authorization'] = originalAuth;
      } else {
        delete apiClient.defaults.headers.common['Authorization'];
      }
    }
    
  } catch (error: any) {
    console.error('[users/me] Error:', error);
    
    // Check if it's a connection error
    if (error.cause?.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      // Return mock data in development mode
      if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENV === 'dev') {
        return NextResponse.json({
          success: true,
          data: {
            id: 1,
            username: 'dev_user',
            display_name: 'Development User',
            bio: 'This is a mock user for development',
            twitter_username: 'dev_twitter',
            twitter_verified: false,
            created_at: new Date().toISOString(),
            articles_count: 0,
            projects_count: 0,
            followers_count: 0,
            following_count: 0,
            reputation_score: 0,
            activity_score: 0
          }
        }, { status: 200 });
      }
      
      return NextResponse.json(
        { 
          error: 'Backend Connection Failed', 
          message: 'Unable to connect to backend server'
        },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}