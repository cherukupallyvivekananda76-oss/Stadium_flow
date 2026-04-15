import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'StadiumFlow — Emerald Arena Fan Wayfinding',
  description:
    'Digital wayfinding and fan assistance app for Emerald Arena, Mumbai. Find your gate, stand, food stalls, and washrooms with ease.',
  keywords: ['stadium', 'wayfinding', 'cricket', 'fan', 'navigation', 'Emerald Arena', 'Mumbai'],
  authors: [{ name: 'StadiumFlow' }],
  openGraph: {
    title: 'StadiumFlow — Never Get Lost at the Stadium',
    description: 'Smart fan assistance for Emerald Arena, Mumbai',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
