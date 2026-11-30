'use client';

import { useEffect } from 'react';

/** The small things: header line on scroll, sections fading in, the floating order button on phones. */
export function SiteEffects() {
  useEffect(() => {
    const top = document.getElementById('top');
    const float = document.getElementById('float-order');
    const hero = document.getElementById('hero');
    const maker = document.getElementById('make');

    const onScroll = () => {
      top?.classList.toggle('scrolled', window.scrollY > 8);
      if (float && hero && maker) {
        const pastHero = window.scrollY > hero.offsetHeight * 0.8;
        const r = maker.getBoundingClientRect();
        const atMaker = r.top < window.innerHeight && r.bottom > 0;
        float.classList.toggle('show', pastHero && !atMaker);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            reveal.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      reveal.disconnect();
    };
  }, []);

  return null;
}
