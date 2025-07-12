"use client";

import "../styles/globals.css";
import { Inter } from "next/font/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReactNode, useState, useEffect } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import { AuthProvider } from "@/hooks/useAuth";
import { ToastContainer } from '@/components/toast';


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
              <AuthProvider>
                <ThemeProvider attribute="class" defaultTheme="dark">
                  <Navbar />
                  <main className="flex flex-col items-center flex-1 px-4 pt-20">
                    {children}
                  </main>
                  <ToastContainer />
                  <Footer />
                </ThemeProvider>
              </AuthProvider>
            </PersistBackendJwt>
          </SessionProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}

function PersistBackendJwt({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated" && session?.accessToken) {
      // 1) Call sync → backend sets HttpOnly authToken cookie,
      //    and returns JSON with both tokens:
      fetch("/api/auth/twitter/sync", {
        method:      "POST",
        credentials: "include",
        headers:     { "Content-Type": "application/json" },
        body:        JSON.stringify({
          access_token:  session.accessToken,
          refresh_token: session.refreshToken,
        }),
      })
      .then(async (res) => {
        if (!res.ok) {
          console.error("Sync failed:", await res.text());
          return;
        }
        const { result } = await res.json() as {
          result: { access_token: string; refresh_token: string }
        };

        // 2) Now that we have the backend JWT, overwrite our JS cookie + localStorage
        const { access_token, refresh_token } = result;
        localStorage.setItem("authToken", access_token);
        localStorage.setItem("refreshToken", refresh_token);
        // note: these are non-HttpOnly; your clientRequest will read them
        Cookies.set("authToken", access_token,  { sameSite: "lax" });
        Cookies.set("refreshToken", refresh_token, { sameSite: "lax" });
      })
      .catch((err) => {
        console.error("Error syncing backend tokens:", err);
      });
    }
  }, [status, session]);

  return <>{children}</>;
}