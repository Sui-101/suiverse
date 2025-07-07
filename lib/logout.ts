import { signOut } from 'next-auth/react'
import Cookies from 'js-cookie'

/**
 * Signs the user out and removes authentication tokens from
 * both browser storage and cookies.
 */
export async function logout(options?: Parameters<typeof signOut>[0]) {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
  }
  Cookies.remove('authToken')
  Cookies.remove('refreshToken')
  await signOut(options)
}
