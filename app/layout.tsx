import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter"
});

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"],
  variable: "--font-space-grotesk"
});

export const metadata: Metadata = {
  title: 'RST Tischlerei | Robert Stefan – Maßmöbel & Holzarbeiten im Waldviertel',
  description: 'Tischlerei Robert Stefan in Meiseldorf: Maßmöbel, Fenster, Türen, Treppen und Innenausbau. Handwerk seit 2009 – persönlich, zuverlässig und solide.',
  generator: 'Meisterpräsenz',
  keywords: ['Tischlerei', 'Maßmöbel', 'Holzarbeiten', 'Waldviertel', 'Meiseldorf', 'Horn', 'Niederösterreich', 'Fenster', 'Türen', 'Treppen', 'Innenausbau', 'Tischler', 'Robert Stefan', 'RST'],
  authors: [{ name: 'Robert Stefan' }],
  openGraph: {
    title: 'RST Tischlerei | Robert Stefan – Maßmöbel & Holzarbeiten im Waldviertel',
    description: 'Tischlerei Robert Stefan in Meiseldorf: Maßmöbel, Fenster, Türen, Treppen und Innenausbau. Handwerk seit 2009 – persönlich, zuverlässig und solide.',
    type: 'website',
    locale: 'de_AT',
    siteName: 'RST Tischlerei',
    images: [
      {
        url: 'https://images.pexels.com/photos/5711767/pexels-photo-5711767.jpeg?auto=compress&cs=tinysrgb&w=1200&h=630&fit=crop',
        width: 1200,
        height: 630,
        alt: 'RST Tischlerei – Robert Stefan – Holzarbeiten im Waldviertel',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RST Tischlerei | Robert Stefan – Waldviertel',
    description: 'Maßmöbel, Fenster, Türen, Treppen & Innenausbau. Handwerk seit 2009 in Meiseldorf.',
    images: ['https://images.pexels.com/photos/5711767/pexels-photo-5711767.jpeg?auto=compress&cs=tinysrgb&w=1200&h=630&fit=crop'],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#3a2010',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de" className="scroll-smooth">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
