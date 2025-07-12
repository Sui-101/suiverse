import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    let token = null;

    if (authHeader?.startsWith('Bearer ')) {
      // Extract token from Bearer header
      const bearerToken = authHeader.substring(7);
      
      // Simple JWT format validation
      if (bearerToken && bearerToken.split('.').length === 3) {
        token = bearerToken;
      }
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

    // If we have NextAuth token, use that for validation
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
        expiresAt: accessTokenExpires
      });
    }

    // For custom backend tokens, you would validate them here
    // This is a placeholder for your backend token validation logic
    if (token) {
      // TODO: Implement your backend token validation
      // For now, just check basic JWT format
      try {
        const parts = token.split('.');
        if (parts.length !== 3) {
          throw new Error('Invalid JWT format');
        }

        // You would typically verify the signature and check expiration here
        // const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
        
        return NextResponse.json({
          valid: true,
          tokenType: 'backend'
        });
      } catch (error) {
        return NextResponse.json(
          { error: 'Invalid token format' }, 
          { status: 401 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Unable to validate token' }, 
      { status: 401 }
    );

  } catch (error) {
    console.error('Token validation error:', error);
    return NextResponse.json(
      { error: 'Internal server error during token validation' }, 
      { status: 500 }
    );
  }
}