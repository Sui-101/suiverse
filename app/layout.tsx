import '../src/infrastructure/api/setup-globals';
import { Metadata, Viewport } from 'next';
import { Inter } from "next/font/google";
import Script from 'next/script';
import "../styles/globals.css";
import ClientLayout from './ClientLayout';
import { DependencyProvider } from '../src/presentation/providers/DependencyProvider';
import ThemeInitializer from '@/components/ThemeInitializer';

const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://suiverse.org'),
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
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.className} dark`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0ea5e9" />
        <style>{`
          body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100vw !important;
            overflow-x: hidden !important;
          }
          
          /* Ensure all containers respect full width */
          #__next, main {
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        `}</style>
      </head>
      <body className="flex flex-col min-h-screen bg-transparent text-gray-900 dark:text-gray-100 w-screen overflow-x-hidden m-0 p-0" suppressHydrationWarning>
        <ThemeInitializer />
        <Script
          src="/chrome-extension-fix.js"
          strategy="beforeInteractive"
        />
        <DependencyProvider>
          <ClientLayout>{children}</ClientLayout>
        </DependencyProvider>
      </body>
    </html>
  );
}