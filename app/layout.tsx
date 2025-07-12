import { Metadata, Viewport } from 'next';
import { Inter } from "next/font/google";
import "../styles/globals.css";
import ClientLayout from './ClientLayout';

const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: 'SuiVerse - Deep Knowledge Ocean for Sui Blockchain',
  description: 'Explore the deepest encyclopedia for Sui blockchain. Learn, contribute, and dive into the world of Web3.',
  keywords: 'Sui, blockchain, Web3, Move, smart contracts, DeFi',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://suiverse.org',
    siteName: 'SuiVerse',
    images: [{
      url: '/og-image.png',
      width: 1200,
      height: 630,
      alt: 'SuiVerse - Sui Blockchain Knowledge Platform'
    }]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@suiverse',
    creator: '@suiverse'
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  // ⛔️ Removed viewport and themeColor from here
};

// ✅ Separate viewport export
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

// ✅ Add <meta name="theme-color" /> manually in a <head> file
// Or if you're using app/layout.tsx or RootLayout, you can manually inject it:
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0ea5e9" /> {/* ✅ Correct placement */}
      </head>
      <body className="flex flex-col min-h-screen bg-black text-gray-100 overflow-x-hidden">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
