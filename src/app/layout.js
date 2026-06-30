import './globals.css'

export const metadata = {
  title: 'Perpustakaan Digital',
  description: 'Sistem manajemen perpustakaan digital',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}