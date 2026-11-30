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

/* ------------------------------------------------------------ designs in a link */

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** "bear.teddy-brown.blush-pink.kids": a design that fits in a link. */
export function encodeDesign(d: { style: HatStyle; main: Colour; accent: Colour; size: HatSize }) {
  return [d.style.key, slug(d.main.name), slug(d.accent.name), d.size.key].join('.');
}

export function decodeDesign(text: string | null | undefined) {
  if (!text) return null;
  const [s, m, a, z] = text.split('.');
  const style = STYLES.find((x) => x.key === s);
  const main = COLOURS.find((x) => slug(x.name) === m);
  const accent = COLOURS.find((x) => slug(x.name) === a);
  const size = SIZES.find((x) => x.key === z);
  return style && main && accent ? { style, main, accent, size: size ?? null } : null;
}

/** The colour with this hex, for presets from the product cards. */
export const colourByHex = (hex: string) => COLOURS.find((c) => c.hex === hex) ?? COLOURS[0];

/* ------------------------------------------------------------ size guide */

/** Typical head sizes from common crochet hat charts. Measuring is always better. */
export const SIZE_GUIDE: { size: string; age: string; head: string }[] = [
  { size: 'Baby', age: '0–12 months', head: '35–46 cm' },
  { size: 'Toddler', age: '1–3 years', head: '46–51 cm' },
  { size: 'Kids', age: '4–8 years', head: '51–53 cm' },
  { size: 'Big kids', age: '9–12 years', head: '53–56 cm' },
];

/* ------------------------------------------------------------ questions */

export const FAQ: { q: string; a: string }[] = [
  {
    q: 'How much does a hat cost?',
    a: 'It depends on the style and the size. Send your design on WhatsApp and Dylan replies with the price.',
  },
  {
    q: 'How long does an order take?',
    a: 'Each piece is made by hand, so it depends on the piece and how many orders are waiting. Dylan tells you when yours will be ready.',
  },
  {
    q: 'Can I choose other colours?',
    a: 'Yes. The colours in the designer are a starting point. Ask for the colour you want and Dylan will tell you if the yarn is available.',
  },
  {
    q: 'What if I don’t know the size?',
    a: 'Choose by age, or better, measure the head (see the size guide) and add the number to your order so Dylan can get the size right.',
  },
  {
    q: 'Can I order a hat as a gift?',
    a: 'Yes. Baby hats make lovely baby-shower and newborn gifts. Tell Dylan it is a gift when you message.',
  },
  {
    q: 'Do you take bigger orders?',
    a: 'Matching hats for siblings, a class or a party? Send the number you need on WhatsApp and ask.',
  },
];
