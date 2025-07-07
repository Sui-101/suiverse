import { signOut } from 'next-auth/react'
import Cookies from 'js-cookie'


export async function logout(options?: Parameters<typeof signOut>[0]) {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
  }
  Cookies.remove('authToken')
  Cookies.remove('refreshToken')
  await signOut(options)
}