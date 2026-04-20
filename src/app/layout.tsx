import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'StadiumFlow — Premium Stadium Experience',
  description:
    'Navigate, Order, Collect. Experience the stadium like never before. Your ultimate companion for live sports events.',
  keywords: ['stadium', 'wayfinding', 'sports', 'fan experience', 'navigation', 'live events'],
  authors: [{ name: 'StadiumFlow' }],
  openGraph: {
    title: 'StadiumFlow — The Ultimate Stadium Companion',
    description: 'Navigate, Order, Collect. Experience the stadium like never before.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
