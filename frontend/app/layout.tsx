import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { SWRProvider } from '@/components/providers/swr-provider'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pet Health Tracker',
  description: 'Track your pet\'s health, get AI recommendations, and connect with other pet owners',
  generator: 'Pet Health Tracker App',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <SWRProvider>
          {children}
        </SWRProvider>
        <Analytics />
      </body>
    </html>
  )
}
