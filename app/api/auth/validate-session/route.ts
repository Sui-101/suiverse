import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/src/infrastructure/auth/NextAuth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ 
        valid: false, 
        message: 'No session found' 
      });
    }
    
    // Check if we have an access token
    if (!session.accessToken) {
      return NextResponse.json({ 
        valid: false, 
        message: 'No access token in session' 
      });
    }
    
    // Validate the Twitter token by making a test API call
    // Only request basic info without special scopes
    console.log('Validating Twitter token...');
    const response = await fetch('https://api.twitter.com/2/users/me', {
      headers: {
        'Authorization': `Bearer ${session.accessToken}`
      }
    });
    
    if (response.ok) {
      const userData = await response.json();
      return NextResponse.json({ 
        valid: true, 
        message: 'Session is valid',
        user: userData.data
      });
    } else {
      console.error('Twitter token validation failed:', response.status);
      
      // Clear the invalid session
      const clearResponse = NextResponse.json({ 
        valid: false, 
        message: 'Twitter token is invalid',
        error: response.status
      });
      
      // Clear session cookies
      clearResponse.cookies.set('next-auth.session-token', '', {
        maxAge: 0,
        expires: new Date(0),
        path: '/'
      });
      clearResponse.cookies.set('__Secure-next-auth.session-token', '', {
        maxAge: 0,
        expires: new Date(0),
        path: '/',
        secure: true
      });
      
      return clearResponse;
    }
  } catch (error) {
    console.error('Session validation error:', error);
    return NextResponse.json({ 
      valid: false, 
      message: 'Error validating session',
      error: String(error)
    });
  }
}