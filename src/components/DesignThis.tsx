'use client';

import { DESIGN_EVENT, type DesignPreset } from '@/components/HatMaker';

/** Loads a product card's hat into the designer and scrolls up to it. */
export function DesignThis(preset: DesignPreset) {
  return (
    <button
      type="button"
      className="design-this"
      onClick={() => {
        window.dispatchEvent(new CustomEvent<DesignPreset>(DESIGN_EVENT, { detail: preset }));
        document.getElementById('make')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }}>
      Design this →
    </button>
  );
}
