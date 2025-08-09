import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    console.log('=== Clearing all auth sessions ===');
    
    // Get all cookies - await it in Next.js 15
    const cookieStore = await cookies();
    
    // Clear NextAuth session cookies
    const cookiesToClear = [
      'next-auth.session-token',
      '__Secure-next-auth.session-token',
      'next-auth.csrf-token',
      '__Secure-next-auth.csrf-token',
      'next-auth.callback-url',
      '__Secure-next-auth.callback-url',
      'authToken',
      'refreshToken'
    ];
    
    // Delete each cookie properly
    for (const cookieName of cookiesToClear) {
      try {
        cookieStore.delete(cookieName);
        console.log(`Deleted cookie: ${cookieName}`);
      } catch (e) {
        console.log(`Could not delete cookie: ${cookieName}`);
      }
    }
    
    // Create response with cookie clearing headers
    const response = NextResponse.json({ success: true, message: 'Session cleared' });
    
    // Add Set-Cookie headers to clear cookies on client
    cookiesToClear.forEach(cookieName => {
      response.cookies.set(cookieName, '', {
        maxAge: 0,
        expires: new Date(0),
        path: '/',
        sameSite: 'lax'
      });
    });
    
    // Also try with Secure prefix
    response.cookies.set('__Secure-next-auth.session-token', '', {
      maxAge: 0,
      expires: new Date(0),
      path: '/',
      secure: true,
      sameSite: 'none'
    });
    
    console.log('=== Auth sessions cleared ===');
    return response;
    
  } catch (error) {
    console.error('Error clearing session:', error);
    return NextResponse.json(
      { error: 'Failed to clear session' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}