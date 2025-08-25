import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const archia = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archia",
})

export const metadata: Metadata = {
  title: "Kipesa Dashboard",
  description: "Financial management dashboard",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${archia.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
