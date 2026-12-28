import Link from 'next/link'
import './globals.css'

export const metadata = {
  title: { default: 'Service status', template: '%s | Service status' },
  description: 'Current status, uptime and incidents of our services.',
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-head">
          <Link href="/">Service status</Link>
          <a href="/feed.xml">RSS feed</a>
        </header>
        <main>{children}</main>
        <footer>
          <Link href="/admin">Team sign-in</Link>
        </footer>
      </body>
    </html>
  )
}
