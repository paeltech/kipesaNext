import { defaultLocale } from '@/i18n'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang={defaultLocale}>
      <body>
        {children}
      </body>
    </html>
  )
}
