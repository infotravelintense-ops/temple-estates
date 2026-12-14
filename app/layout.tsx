import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

/* Helvetica Neue is the client's chosen typeface.
   Inter (Google Fonts) provides a near-identical free fallback
   for systems where Helvetica Neue is not installed. */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['300', '400', '500', '600'],
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXTAUTH_URL ?? 'https://temple-estates.com'
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: 'Temple Estates — Costa del Sol',
      template: '%s | Temple Estates',
    },
    description: 'Temple Estates represents properties of outstanding calibre on the Costa del Sol for a highly discerning clientele.',
    icons: {
      icon: '/favicon.svg',
      shortcut: '/favicon.svg',
    },
    alternates: {
      canonical: baseUrl,
      languages: {
        en: baseUrl,
        es: `${baseUrl}/es`,
      },
    },
    openGraph: {
      title: 'Temple Estates — Costa del Sol',
      description: 'Properties of outstanding calibre on the Costa del Sol.',
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
      type: 'website',
      siteName: 'Temple Estates',
    },
    robots: {
      index: true,
      follow: true,
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    },
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js" />
      </head>
      <body className={`${inter.variable} font-body bg-alabaster text-ink`}>
        <Providers>
          {children}
          <ChunkLoadErrorHandler />
        </Providers>
      </body>
    </html>
  )
}
