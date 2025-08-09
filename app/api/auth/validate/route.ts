import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import jwt from 'jsonwebtoken';
import { BACKEND_BASE_URL } from '@/src/infrastructure/config/AppConfig';

interface TokenPayload {
  user_id: number;
  username: string;
  role: string;
  exp: number;
  iat: number;
}

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    let token = null;

    if (authHeader?.startsWith('Bearer ')) {
      // Extract token from Bearer header
      token = authHeader.substring(7);
    }

    // Also try to get NextAuth session token
    const nextAuthToken = await getToken({ 
      req: request, 
      secret: process.env.NEXTAUTH_SECRET 
    }).catch(() => null);

    // Check if we have any valid token
    if (!token && !nextAuthToken?.accessToken) {
      return NextResponse.json(
        { error: 'No valid token provided' }, 
        { status: 401 }
      );
    }

    // If we have NextAuth token, validate it
    if (nextAuthToken?.accessToken) {
      // Check if token has error
      if (nextAuthToken.error) {
        return NextResponse.json(
          { error: 'Token has error', details: nextAuthToken.error }, 
          { status: 401 }
        );
      }

      // Check if token is expired
      const accessTokenExpires = nextAuthToken.accessTokenExpires ?? 0;
      if (Date.now() >= accessTokenExpires) {
        return NextResponse.json(
          { error: 'Token expired' }, 
          { status: 401 }
        );
      }

      return NextResponse.json({
        valid: true,
        tokenType: 'nextauth',
        expiresAt: accessTokenExpires,
        user: {
          id: nextAuthToken.sub,
          name: nextAuthToken.name,
          email: nextAuthToken.email,
          role: nextAuthToken.role
        }
      });
    }

    // For backend JWT tokens, validate with backend
    if (token) {
      try {
        // First, do a basic JWT format check
        const parts = token.split('.');
        if (parts.length !== 3) {
          throw new Error('Invalid JWT format');
        }

        // Decode without verification to check expiration
        const decoded = jwt.decode(token) as TokenPayload | null;
        if (!decoded) {
          throw new Error('Unable to decode token');
        }

        // Check expiration
        const now = Math.floor(Date.now() / 1000);
        if (decoded.exp && decoded.exp < now) {
          return NextResponse.json(
            { error: 'Token expired' }, 
            { status: 401 }
          );
        }

        // Validate with backend
        const backendRes = await fetch(`${BACKEND_BASE_URL}/api/auth/validate`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!backendRes.ok) {
          const errorData = await backendRes.json().catch(() => ({}));
          return NextResponse.json(
            { error: errorData.error || 'Token validation failed' }, 
            { status: backendRes.status }
          );
        }

        const validationData = await backendRes.json();
        
        return NextResponse.json({
          valid: true,
          tokenType: 'backend',
          expiresAt: decoded.exp ? decoded.exp * 1000 : undefined,
          user: {
            id: decoded.user_id,
            username: decoded.username,
            role: decoded.role
          }
        });
      } catch (error: any) {
        console.error('Token validation error:', error);
        return NextResponse.json(
          { error: 'Invalid token format', details: error.message }, 
          { status: 401 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Unable to validate token' }, 
      { status: 401 }
    );

  } catch (error: any) {
    console.error('Token validation error:', error);
    return NextResponse.json(
      { error: 'Internal server error during token validation', details: error.message }, 
      { status: 500 }
    );
  }
}

// POST endpoint for token refresh
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { refresh_token } = body;

    if (!refresh_token) {
      return NextResponse.json(
        { error: 'No refresh token provided' }, 
        { status: 400 }
      );
    }

    // Call backend to refresh token
    const backendRes = await fetch(`${BACKEND_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh_token }),
      credentials: 'include'
    });

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.error || 'Token refresh failed' }, 
        { status: backendRes.status }
      );
    }

    const refreshData = await backendRes.json();
    const res = NextResponse.json(refreshData);

    // Forward set-cookie headers from backend
    const setCookie = backendRes.headers.get('set-cookie');
    if (setCookie) {
      res.headers.set('set-cookie', setCookie);
    }

    return res;

  } catch (error: any) {
    console.error('Token refresh error:', error);
    return NextResponse.json(
      { error: 'Internal server error during token refresh', details: error.message }, 
      { status: 500 }
    );
  }
}