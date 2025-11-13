import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vote Website',
  description: 'Cast your vote on various topics',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
