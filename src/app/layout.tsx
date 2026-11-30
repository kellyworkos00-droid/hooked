import type { Metadata, Viewport } from 'next';
import { Fraunces, Nunito } from 'next/font/google';

import './globals.css';

const display = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });
const body = Nunito({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

// Where the site lives, for link previews on WhatsApp and Instagram. Vercel fills this in by itself.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Hooked by Dylan Designs · Handmade crochet hats',
  description:
    'Soft, handmade crochet hats for babies and kids by Hooked by Dylan Designs. Pick your colours and order on WhatsApp. Crochet classes for kids, teens and adults.',
  openGraph: {
    title: 'Hooked by Dylan Designs',
    description: 'Handmade crochet hats for little heads. Made with love, one stitch at a time.',
    images: ['/logo.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#f7f4ee',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {/* Without JavaScript nothing fades in, so show everything at once. */}
        <noscript>
          <style>{'.reveal{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
