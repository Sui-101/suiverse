/**
 * Utility to clear all authentication data
 * This should be called when tokens are invalid or expired
 */

import { signOut } from 'next-auth/react';

export async function clearAllAuthData() {
  console.log('=== Clearing all authentication data ===');
  
  // Clear localStorage
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    console.log('Clearing localStorage tokens...');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('user');
    // Clear all auth-related items
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.includes('auth') || key.includes('token') || key.includes('session'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      console.log(`Removed localStorage: ${key}`);
    });
  }
  
  // Clear sessionStorage
  if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
    console.log('Clearing sessionStorage...');
    sessionStorage.clear();
  }
  
  // Clear cookies more aggressively
  if (typeof document !== 'undefined') {
    console.log('Clearing cookies...');
    // Get all cookies
    const cookies = document.cookie.split(';');
    
    // Clear each cookie
    cookies.forEach(cookie => {
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      // Clear for all possible paths and domains
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname};`;
      console.log(`Cleared cookie: ${name}`);
    });
  }
  
  // Call server-side clear endpoints
  try {
    console.log('Calling server clear endpoints...');
    // Try both endpoints for maximum clearing
    await Promise.all([
      fetch('/api/auth/clear', { 
        method: 'POST',
        credentials: 'include'
      }).catch(err => console.error('Clear endpoint error:', err)),
      fetch('/api/auth/force-clear', { 
        method: 'GET',
        credentials: 'include'
      }).catch(err => console.error('Force clear endpoint error:', err))
    ]);
  } catch (error) {
    console.error('Error calling clear endpoints:', error);
  }
  
  // Sign out from NextAuth with redirect
  try {
    console.log('Signing out from NextAuth...');
    await signOut({ 
      redirect: true,
      callbackUrl: '/login'
    });
  } catch (error) {
    console.error('Error signing out from NextAuth:', error);
    // Force redirect if signOut fails
    window.location.href = '/login';
  }
  
  console.log('=== Authentication data cleared ===');
}

/**
 * Check if Twitter token is valid by making a test API call
 */
export async function validateTwitterToken(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.twitter.com/2/users/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (response.ok) {
      console.log('Twitter token is valid');
      return true;
    } else {
      console.error('Twitter token is invalid, status:', response.status);
      return false;
    }
  } catch (error) {
    console.error('Error validating Twitter token:', error);
    return false;
  }
}