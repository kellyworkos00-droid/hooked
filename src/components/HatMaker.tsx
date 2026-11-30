'use client';

import { useState } from 'react';

import { MakerView } from '@/components/MakerView';
import { ChatIcon } from '@/components/icons';
import { COLOURS, SIZES, STYLES, wa, type Colour } from '@/lib/site';

/** Pick a style, colours and a size; see it in 3D; send it to Dylan on WhatsApp. */
export function HatMaker() {
  const [style, setStyle] = useState(STYLES[0]);
  const [main, setMain] = useState(COLOURS[0]);
  const [accent, setAccent] = useState(COLOURS[1]);
  const [size, setSize] = useState(SIZES[1]);

  const accentWords =
    style.key === 'bucket' ? `a ${accent.name.toLowerCase()} band` : `${accent.name.toLowerCase()} ${style.accent.toLowerCase()}`;
  const order = wa(
    `Hi Dylan! I designed a hat on your website:\n• Style: ${style.name}\n• Main colour: ${main.name}\n• ${style.accent}: ${accent.name}\n• Size: ${size.name} (${size.note})\nHow much is it, and when can it be ready?`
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
              <button key={s.key} type="button" className="chip" aria-pressed={s === style} onClick={() => setStyle(s)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div className="control">
          <h3>
            Main colour <b>{main.name}</b>
          </h3>
          <Swatches value={main} onChange={setMain} />
        </div>
        <div className="control">
          <h3>
            {style.accent} <b>{accent.name}</b>
          </h3>
          <Swatches value={accent} onChange={setAccent} />
        </div>
        <div className="control">
          <h3>Size</h3>
          <div className="chips">
            {SIZES.map((s) => (
              <button key={s.key} type="button" className="chip" aria-pressed={s === size} onClick={() => setSize(s)}>
                {s.name} · {s.note}
              </button>
            ))}
          </div>
        </div>
        <div className="summary">
          <p>
            <strong>{style.name}</strong> in {main.name.toLowerCase()} with {accentWords}. Size <strong>{size.name}</strong> ({size.note}).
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
