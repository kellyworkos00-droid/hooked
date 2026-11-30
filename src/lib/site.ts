/**
 * Everything about the business in one place: change the number or the
 * Instagram handle here and every button follows.
 */

/** Dylan's WhatsApp, in international form without "+" or spaces. */
export const WHATSAPP = '254184976587';
export const INSTAGRAM = 'crochet.dylan.ke';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM}/`;

/** A WhatsApp chat with the message already typed. */
export const wa = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export type Colour = { name: string; hex: string };
export const COLOURS: Colour[] = [
  { name: 'Cherry red', hex: '#c8283b' },
  { name: 'Cream', hex: '#f3e9d8' },
  { name: 'Blush pink', hex: '#f2b8c2' },
  { name: 'Sky blue', hex: '#8ec5e8' },
  { name: 'Mint', hex: '#a8dcc6' },
  { name: 'Sunshine', hex: '#f6c945' },
  { name: 'Lilac', hex: '#b9a3de' },
  { name: 'Teddy brown', hex: '#a8754f' },
  { name: 'Ocean', hex: '#2c5d8f' },
  { name: 'Charcoal', hex: '#3a3a3d' },
];

export type HatStyle = { key: 'beanie' | 'bear' | 'earflap' | 'bucket'; name: string; accent: string };
export const STYLES: HatStyle[] = [
  { key: 'beanie', name: 'Pom-pom beanie', accent: 'Brim and pom-pom' },
  { key: 'bear', name: 'Bear-ear hat', accent: 'Brim and inner ears' },
  { key: 'earflap', name: 'Earflap hat', accent: 'Ties and pom-poms' },
  { key: 'bucket', name: 'Bucket hat', accent: 'Band' },
];

export type HatSize = { key: string; name: string; note: string; scale: number };
export const SIZES: HatSize[] = [
  { key: 'baby', name: 'Baby', note: '0–12 months', scale: 0.84 },
  { key: 'toddler', name: 'Toddler', note: '1–3 years', scale: 0.92 },
  { key: 'kids', name: 'Kids', note: '4–8 years', scale: 1 },
  { key: 'big', name: 'Big kids', note: '9–12 years', scale: 1.06 },
];
