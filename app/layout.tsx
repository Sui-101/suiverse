"use client";

import "../styles/globals.css";
import { Inter } from "next/font/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReactNode, useState } from "react";
import { SessionProvider } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-[#e0f2fe] text-gray-900">
        <QueryClientProvider client={client}>
          <SessionProvider>
            <ThemeProvider attribute="class" defaultTheme="dark">
              <Navbar />
              <main className="flex flex-col items-center flex-1 px-4 pt-20">{children}</main>
              <Footer />
            </ThemeProvider>
          </SessionProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
