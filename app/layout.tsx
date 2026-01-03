import { Poppins } from 'next/font/google'
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata = {
  title: 'Global Trotter',
  description: 'Your ultimate travel planning companion',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // This Layout replaces index.html in Next.js
  // It contains the <html> and <body> tags
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-poppins antialiased">
        {children}
      </body>
    </html>
  )
}
