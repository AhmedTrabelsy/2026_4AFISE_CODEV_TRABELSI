import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Terre & Troupeau — Regenerative Farm Steward',
  description: 'A 2D serious game of agriculture and livestock management',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-pasture-950 text-slate-100 antialiased">{children}</body>
    </html>
  )
}
