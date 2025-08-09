import { NextResponse } from 'next/server';

export async function GET() {
  console.log('=== Force clearing all sessions ===');
  
  // Create response
  const response = NextResponse.json({ 
    success: true, 
    message: 'All sessions force cleared' 
  });
  
  // List of all possible auth-related cookies
  const cookiesToClear = [
    'next-auth.session-token',
    '__Secure-next-auth.session-token',
    'next-auth.csrf-token',
    '__Secure-next-auth.csrf-token',
    'next-auth.callback-url',
    '__Secure-next-auth.callback-url',
    '__Host-next-auth.csrf-token',
    'authToken',
    'refreshToken'
  ];
  
  // Clear each cookie with all possible settings
  cookiesToClear.forEach(cookieName => {
    // Clear with various path and domain combinations
    response.cookies.set(cookieName, '', {
      maxAge: -1,
      expires: new Date(0),
      path: '/'
    });
    
    // Also try with secure flag for __Secure- prefixed cookies
    if (cookieName.startsWith('__Secure-')) {
      response.cookies.set(cookieName, '', {
        maxAge: -1,
        expires: new Date(0),
        path: '/',
        secure: true,
        sameSite: 'none'
      });
    }
    
    // Also try with httpOnly
    response.cookies.set(cookieName, '', {
      maxAge: -1,
      expires: new Date(0),
      path: '/',
      httpOnly: true
    });
  });
  
  console.log('=== Force clear complete ===');
  return response;
}

export async function POST() {
  return GET();
}