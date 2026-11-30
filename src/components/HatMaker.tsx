'use client';

import { useEffect, useRef, useState } from 'react';

import { MakerView } from '@/components/MakerView';
import { ChatIcon } from '@/components/icons';
import { COLOURS, decodeDesign, encodeDesign, SIZES, STYLES, wa, type Colour, type HatStyle } from '@/lib/site';

/** What a product card's "Design this" sends to the designer. */
export type DesignPreset = { style: HatStyle['key']; main: string; accent: string };
export const DESIGN_EVENT = 'hooked:design';

/**
 * Pick a style, colours and a size; see it in 3D; send it to Dylan on WhatsApp.
 * The design lives in the link (?hat=…), so a parent can send it to family first.
 */
export function HatMaker() {
  const [style, setStyle] = useState(STYLES[0]);
  const [main, setMain] = useState(COLOURS[0]);
  const [accent, setAccent] = useState(COLOURS[1]);
  const [size, setSize] = useState(SIZES[1]);
  const [scarf, setScarf] = useState(false);
  const [count, setCount] = useState(1);
  const [head, setHead] = useState('');
  const [shared, setShared] = useState<'idle' | 'copied'>('idle');
  const touched = useRef(false);

  // A shared link opens on its design.
  useEffect(() => {
    const d = decodeDesign(new URLSearchParams(window.location.search).get('hat'));
    if (!d) return;
    setStyle(d.style);
    setMain(d.main);
    setAccent(d.accent);
    if (d.size) setSize(d.size);
  }, []);

  // "Design this" on a product card.
  useEffect(() => {
    const onPreset = (e: Event) => {
      const p = (e as CustomEvent<DesignPreset>).detail;
      touched.current = true;
      setStyle(STYLES.find((s) => s.key === p.style) ?? STYLES[0]);
      setMain(COLOURS.find((c) => c.hex === p.main) ?? COLOURS[0]);
      setAccent(COLOURS.find((c) => c.hex === p.accent) ?? COLOURS[1]);
    };
    window.addEventListener(DESIGN_EVENT, onPreset);
    return () => window.removeEventListener(DESIGN_EVENT, onPreset);
  }, []);

  // Keep the link in step once they start designing (never on a plain visit).
  const code = encodeDesign({ style, main, accent, size });
  useEffect(() => {
    if (!touched.current) return;
    const url = new URL(window.location.href);
    url.searchParams.set('hat', code);
    window.history.replaceState(null, '', url.toString());
  }, [code]);

  const touch = <T,>(set: (value: T) => void) => (value: T) => {
    touched.current = true;
    set(value);
  };

  const surprise = () => {
    const pick = <T,>(list: T[], not?: T) => {
      const options = list.filter((x) => x !== not);
      return options[Math.floor(Math.random() * options.length)];
    };
    const nextMain = pick(COLOURS, main);
    touched.current = true;
    setStyle(pick(STYLES, style));
    setMain(nextMain);
    setAccent(pick(COLOURS, nextMain));
  };

  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('hat', code);
    url.hash = 'make';
    const link = url.toString();
    const text = `Look at this ${style.name.toLowerCase()} I designed for Hooked by Dylan Designs`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My hat design', text, url: link });
        return;
      }
      await navigator.clipboard.writeText(link);
      setShared('copied');
      setTimeout(() => setShared('idle'), 2200);
    } catch {
      // Cancelled.
    }
  };

  const accentWords =
    style.key === 'bucket' ? `a ${accent.name.toLowerCase()} band` : `${accent.name.toLowerCase()} ${style.accent.toLowerCase()}`;
  const headCm = head.trim() && Number(head) >= 25 && Number(head) <= 70 ? `${Number(head)} cm` : null;
  const order = wa(
    [
      'Hi Dylan! I designed a hat on your website:',
      `• Style: ${style.name}`,
      `• Main colour: ${main.name}`,
      `• ${style.accent}: ${accent.name}`,
      `• Size: ${size.name} (${size.note})`,
      headCm ? `• Head size: ${headCm}` : null,
      count > 1 ? `• How many: ${count}` : null,
      scarf ? `• Plus a matching striped scarf (${main.name.toLowerCase()} and ${accent.name.toLowerCase()})` : null,
      'How much is it, and when can it be ready?',
    ]
      .filter(Boolean)
      .join('\n')
  );

  return (
    <div className="maker reveal">
      <div className="maker-view">
        <MakerView
          style={style.key}
          main={main.hex}
          accent={accent.hex}
          scale={size.scale}
          label={`A 3D preview: ${style.name} in ${main.name} with ${accent.name}`}
        />
        <span className="tag">{style.name}</span>
        <div className="view-tools">
          <button type="button" className="tool" onClick={surprise}>
            <span aria-hidden="true">✦</span> Surprise me
          </button>
          <button type="button" className="tool" onClick={() => void share()}>
            <span aria-hidden="true">↗</span> {shared === 'copied' ? 'Link copied' : 'Share design'}
          </button>
        </div>
        <span className="drag">Drag to turn it ↻</span>
        <div className="fallback">
          <p>Your phone can&apos;t show the 3D preview, but you can still pick everything here and send it to Dylan.</p>
        </div>
      </div>

      <div className="controls">
        <div className="control">
          <h3>Style</h3>
          <div className="chips">
            {STYLES.map((s) => (
              <button key={s.key} type="button" className="chip" aria-pressed={s === style} onClick={() => touch(setStyle)(s)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div className="control">
          <h3>
            Main colour <b>{main.name}</b>
          </h3>
          <Swatches value={main} onChange={touch(setMain)} />
        </div>
        <div className="control">
          <h3>
            {style.accent} <b>{accent.name}</b>
          </h3>
          <Swatches value={accent} onChange={touch(setAccent)} />
        </div>
        <div className="control">
          <h3>Size</h3>
          <div className="chips">
            {SIZES.map((s) => (
              <button key={s.key} type="button" className="chip" aria-pressed={s === size} onClick={() => touch(setSize)(s)}>
                {s.name} · {s.note}
              </button>
            ))}
          </div>
          <label className="measure">
            <span>
              Head size <small>(optional, see the <a href="#sizes">size guide</a>)</small>
            </span>
            <span className="measure-input">
              <input
                type="number"
                inputMode="decimal"
                min={25}
                max={70}
                placeholder="e.g. 48"
                value={head}
                onChange={(e) => setHead(e.target.value)}
                aria-label="Head size in centimetres"
              />
              <em>cm</em>
            </span>
          </label>
        </div>
        <div className="control extras">
          <button type="button" className="toggle" aria-pressed={scarf} onClick={() => setScarf((v) => !v)}>
            <span className="box" aria-hidden="true">{scarf ? '✓' : ''}</span>
            Add a matching scarf
          </button>
          <div className="stepper" role="group" aria-label="How many hats">
            <button type="button" onClick={() => setCount((n) => Math.max(1, n - 1))} aria-label="One fewer" disabled={count <= 1}>
              −
            </button>
            <span aria-live="polite">
              {count} {count === 1 ? 'hat' : 'hats'}
            </span>
            <button type="button" onClick={() => setCount((n) => Math.min(10, n + 1))} aria-label="One more" disabled={count >= 10}>
              +
            </button>
          </div>
        </div>
        <div className="summary">
          <p>
            {count > 1 ? `${count} × ` : ''}
            <strong>{style.name}</strong> in {main.name.toLowerCase()} with {accentWords}. Size <strong>{size.name}</strong> ({size.note})
            {headCm ? `, head ${headCm}` : ''}
            {scarf ? ', with a matching scarf' : ''}.
          </p>
          <a className="btn btn-red" href={order} target="_blank" rel="noopener noreferrer">
            <ChatIcon />
            Send this design on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function Swatches({ value, onChange }: { value: Colour; onChange: (colour: Colour) => void }) {
  return (
    <div className="swatches">
      {COLOURS.map((c) => (
        <button
          key={c.hex}
          type="button"
          className="swatch"
          style={{ background: c.hex }}
          title={c.name}
          aria-label={c.name}
          aria-pressed={c === value}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}
