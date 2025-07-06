"use client";

import "../styles/globals.css";
import { Inter } from "next/font/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReactNode, useState } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import Cookies from 'js-cookie'

const VideoBackground = dynamic(
  () => import("@/components/VideoBackground"),
  { ssr: false }
);

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-black text-gray-100 overflow-x-hidden">
        <VideoBackground />      

        <QueryClientProvider client={client}>
          <SessionProvider>
            <PersistBackendJwt>
              <ThemeProvider attribute="class" defaultTheme="dark">
                <Navbar />
                <main className="flex flex-col items-center flex-1 px-4 pt-20">{children}</main>
                <Footer />
              </ThemeProvider>
            </PersistBackendJwt>
          </SessionProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}

function PersistBackendJwt({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()

  useEffect(() => {
    const jwt = (session as any)?.backendJwt as string | undefined
    const refresh = (session as any)?.refreshToken as string | undefined
    if (jwt) {
      localStorage.setItem("authToken", jwt)
      Cookies.set('authToken', jwt)
    }
    if (refresh) {
      localStorage.setItem('refreshToken', refresh)
      Cookies.set('refreshToken', refresh)
    }
  }, [session])

  return <>{children}</>
}