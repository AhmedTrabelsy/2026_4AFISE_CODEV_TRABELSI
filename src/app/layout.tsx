export const metadata = {
  title: 'Terre & Troupeau — Regenerative Farm Steward',
  description: 'A 2D serious game of agriculture and livestock management',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
