import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

/** The picture WhatsApp, Instagram and Facebook show when someone shares the link. */
export const alt = 'Hooked by Dylan Designs: soft crochet hats for little heads, handmade with love';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), 'public', 'logo.png'));
  const src = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f7f4ee', alignItems: 'center', padding: '56px 72px', gap: '60px' }}>
        <div style={{ display: 'flex', width: 440, height: 440, borderRadius: 220, background: '#ffffff', overflow: 'hidden', boxShadow: '0 30px 60px -30px rgba(28,26,25,0.45)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={440} height={440} alt="" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 22 }}>
          <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, letterSpacing: 5, color: '#d22b3f' }}>HOOKED BY DYLAN DESIGNS</div>
          <div style={{ display: 'flex', fontSize: 70, fontWeight: 700, lineHeight: 1.04, color: '#1c1a19' }}>Soft crochet hats for little heads.</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#5e5852' }}>Handmade with love · Design yours and order on WhatsApp</div>
        </div>
      </div>
    ),
    size
  );
}
