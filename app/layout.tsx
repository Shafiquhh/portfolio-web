import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Shafiq — Portfolio',
  description:
    "A running log of what I've shipped: habit trackers, AI tools, an agent, an Android app, and an LLM monitoring SaaS.",
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ minHeight: '100%', overflowX: 'hidden', background: '#080511' }}>
      <head>
        {/* Critical for correct mobile scaling — without this the browser zooms out to desktop width */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          minHeight: '100%',
          overflowX: 'hidden',
          margin: 0,
          background: '#080511',
          color: '#f0eaff',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
