import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Providers } from './providers';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const restaurantName = process.env.NEXT_PUBLIC_RESTAURANT_NAME ?? 'Luxe Bistro';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://luxebistro.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${restaurantName} — Premium Dining Experience`,
    template: `%s | ${restaurantName}`,
  },
  description:
    'Experience culinary excellence at Luxe Bistro. Premium dark-dining experience with chef-crafted dishes, delivered fresh to your door in Islamabad.',
  keywords: ['restaurant', 'fine dining', 'food delivery', 'Islamabad', 'premium restaurant', 'order food online'],
  authors: [{ name: restaurantName }],
  creator: restaurantName,
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: siteUrl,
    siteName: restaurantName,
    title: `${restaurantName} — Premium Dining Experience`,
    description: 'Experience culinary excellence. Chef-crafted dishes delivered fresh.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: restaurantName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${restaurantName} — Premium Dining`,
    description: 'Experience culinary excellence.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large' },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="bg-surface text-white font-body antialiased selection:bg-brand-600/40 selection:text-white">
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <CartDrawer />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a1a1a',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                fontFamily: 'var(--font-dm-sans)',
              },
              success: { iconTheme: { primary: '#f94f14', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
