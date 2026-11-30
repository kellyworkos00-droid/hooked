import Image from 'next/image';

import { HatMaker } from '@/components/HatMaker';
import { HeroScene } from '@/components/HeroScene';
import { DesignThis } from '@/components/DesignThis';
import { ChatIcon, HookIcon } from '@/components/icons';
import { ProductPicture } from '@/components/ProductPicture';
import { SiteEffects } from '@/components/SiteEffects';
import { FAQ, INSTAGRAM, INSTAGRAM_URL, SIZE_GUIDE, WHATSAPP, wa, type HatStyle } from '@/lib/site';
import type { ModelKey } from '@/lib/three/models';

const PRODUCTS: { model: ModelKey; main: string; accent: string; alt: string; title: string; text: string; ask: string; label?: string }[] = [
  {
    model: 'beanie', main: '#c8283b', accent: '#f3e9d8', label: 'Most loved',
    alt: 'A red crochet beanie with a cream pom-pom',
    title: 'Pom-pom beanie',
    text: 'The classic. A snug crochet beanie with a folded brim and a big fluffy pom-pom on top.',
    ask: 'Hi Dylan! How much is the pom-pom beanie?',
  },
  {
    model: 'bear', main: '#a8754f', accent: '#f2b8c2',
    alt: 'A brown crochet bear-ear hat with pink inner ears',
    title: 'Bear-ear hat',
    text: 'Two round little ears for the cutest photos. Pick any animal colour, from teddy brown to panda black.',
    ask: 'Hi Dylan! How much is the bear-ear hat?',
  },
  {
    model: 'earflap', main: '#8ec5e8', accent: '#f6c945',
    alt: 'A blue crochet earflap hat with yellow ties',
    title: 'Earflap hat',
    text: 'Keeps little ears warm on cold mornings, with ties and tiny pom-poms that stay on.',
    ask: 'Hi Dylan! How much is the earflap hat?',
  },
  {
    model: 'bucket', main: '#a8dcc6', accent: '#f3e9d8',
    alt: 'A mint crochet bucket hat with a cream band',
    title: 'Bucket hat',
    text: 'A soft sun hat with a wide brim for sunny days, school trips and the beach.',
    ask: 'Hi Dylan! How much is the bucket hat?',
  },
  {
    model: 'scarf', main: '#c8283b', accent: '#f3e9d8',
    alt: 'A striped red and cream crochet scarf',
    title: 'Striped scarf',
    text: 'Match it to your hat. Two colours, soft stripes and a fringe at both ends.',
    ask: 'Hi Dylan! How much is a striped scarf to match a hat?',
  },
  {
    model: 'ball', main: '#b9a3de', accent: '#c8283b',
    alt: 'A ball of lilac yarn with two crochet hooks',
    title: 'Something else?',
    text: 'Have an idea? A gift, a toy, a name on a hat? Send Dylan a picture and ask.',
    ask: 'Hi Dylan! I have an idea for something custom. Can I send you a picture?',
  },
];

function WaLink({ text, className, children }: { text: string; className?: string; children: React.ReactNode }) {
  return (
    <a className={className} href={wa(text)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <>
      <SiteEffects />
      <script
        type="application/ld+json"
        // Business details for Google: name, what it sells, how to reach it.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Store',
            name: 'Hooked by Dylan Designs',
            description: 'Handmade crochet hats for babies and kids, made to order, and beginner crochet classes.',
            telephone: `+${WHATSAPP}`,
            sameAs: [INSTAGRAM_URL],
            areaServed: 'KE',
            slogan: 'Handmade with love',
          }),
        }}
      />

      <header className="top" id="top">
        <div className="wrap">
          <a className="brand" href="#hero" aria-label="Hooked by Dylan Designs, home">
            <Image src="/logo.png" alt="" width={46} height={46} priority />
            <span>
              Hooked <em>by Dylan</em>
            </span>
          </a>
          <nav className="nav" aria-label="Main">
            <a className="hide-sm" href="#make">Design a hat</a>
            <a className="hide-sm" href="#hats">Hats</a>
            <a className="hide-sm" href="#classes">Classes</a>
            <a className="hide-sm" href="#faq">Questions</a>
            <WaLink className="btn btn-red btn-small" text="Hi Dylan! I saw your website and I'd like to order a crochet hat.">
              Order
            </WaLink>
          </nav>
        </div>
      </header>

      <main>
        {/* ---------------------------------------------------------- hero */}
        <section className="hero" id="hero">
          <div className="wrap">
            <div className="hero-copy reveal">
              <span className="eyebrow">Hooked by Dylan Designs</span>
              <h1>
                Soft crochet hats for <span className="loop">little heads.</span>
              </h1>
              <p className="lead">Handmade with love, one stitch at a time. Pick the colours, choose the size, and Dylan crochets it just for you.</p>
              <div className="ctas">
                <a className="btn btn-red" href="#make">
                  <HookIcon />
                  Design your hat
                </a>
                <WaLink className="btn btn-line" text="Hi Dylan! I'd like to order a crochet hat. Can you tell me more?">
                  <ChatIcon />
                  Order on WhatsApp
                </WaLink>
              </div>
              <p className="made">
                <span className="heart" aria-hidden="true">♥</span> Handmade in Kenya · Kids, teens and grown-ups
              </p>
            </div>
            <div className="stage-wrap">
              <div className="blob" aria-hidden="true" />
              <HeroScene />
              <span className="sticker sticker-a" aria-hidden="true">100% handmade <b>♥</b></span>
              <span className="sticker sticker-b" aria-hidden="true">Made to order</span>
              <span className="sticker sticker-c" aria-hidden="true">Any colour ✦</span>
            </div>
          </div>
        </section>

        {/* What Dylan makes, on a ribbon that keeps moving. */}
        <div className="ribbon" aria-hidden="true">
          <div className="ribbon-track">
            {[0, 1].map((copy) => (
              <span key={copy}>
                Pom-pom beanies <i>✦</i> Bear-ear hats <i>✦</i> Earflap hats <i>✦</i> Bucket hats <i>✦</i> Striped scarves <i>✦</i> Crochet classes <i>✦</i> Custom gifts <i>✦</i>{' '}
              </span>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------------- design a hat */}
        <section className="paper-band" id="make">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">Design a hat</span>
              <h2>Make it yours, then send it to Dylan.</h2>
              <p>Choose a style, a main colour and an accent. Turn the hat around to see it from every side. When you like it, one tap sends your design on WhatsApp.</p>
            </div>
            <HatMaker />
          </div>
        </section>

        {/* ---------------------------------------------------------- what Dylan makes */}
        <section id="hats">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">What Dylan makes</span>
              <h2>Warm hats, soft gifts, made to order.</h2>
              <p>Every piece is crocheted by hand, so you can ask for any colour. Ask Dylan for the price and how long it will take.</p>
            </div>
            <div className="grid">
              {PRODUCTS.map((p) => (
                <article className="product reveal" key={p.title}>
                  <div className="pic" style={{ '--tint': p.main } as React.CSSProperties}>
                    {p.label ? <span className="label">{p.label}</span> : null}
                    <ProductPicture model={p.model} main={p.main} accent={p.accent} alt={p.alt} />
                  </div>
                  <div className="body">
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                    <div className="card-actions">
                      {['beanie', 'bear', 'earflap', 'bucket'].includes(p.model) ? (
                        <DesignThis style={p.model as HatStyle['key']} main={p.main} accent={p.accent} />
                      ) : null}
                      <WaLink className="ask" text={p.ask}>
                        {p.model === 'ball' ? 'Ask about a custom piece →' : 'Ask about this →'}
                      </WaLink>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="note reveal">
              The pictures above are 3D drawings. See real pieces on Instagram:{' '}
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @{INSTAGRAM}
              </a>
            </p>
          </div>
        </section>

        {/* ---------------------------------------------------------- classes */}
        <section className="paper-band" id="classes">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">Learn to crochet</span>
              <h2>Fun, relaxing, beginner-friendly classes.</h2>
              <p>Want to learn a fun, relaxing and creative new skill? Whether you are picking up a hook for the very first time or improving your stitches, there is a spot for you.</p>
            </div>
            <div className="classes">
              <div className="panel reveal">
                <h3>Who can join</h3>
                <ul className="list">
                  <li><span className="dot">✦</span><div><strong>Children and teens</strong><span>Fun, hands-on projects to take home.</span></div></li>
                  <li><span className="dot">✦</span><div><strong>Adults</strong><span>Relax, unwind and make something beautiful.</span></div></li>
                  <li><span className="dot">✦</span><div><strong>Complete beginners</strong><span>No experience needed. Just bring yourself.</span></div></li>
                </ul>
              </div>
              <div className="panel red reveal">
                <div>
                  <h3>What you&apos;ll learn</h3>
                  <ul className="list">
                    <li><span className="dot">1</span><div><strong>Basic stitches</strong><span>Chains, single and double crochet.</span></div></li>
                    <li><span className="dot">2</span><div><strong>Holding your yarn and hook</strong><span>The comfortable way, from the start.</span></div></li>
                    <li><span className="dot">3</span><div><strong>Reading simple patterns</strong><span>So you can keep going at home.</span></div></li>
                    <li><span className="dot">4</span><div><strong>Your first handmade piece</strong><span>You leave with something you made.</span></div></li>
                  </ul>
                </div>
                <WaLink className="btn" text="Hi Dylan! I'd like to book a spot in your crochet class. When is the next one?">
                  Book your spot
                </WaLink>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- how ordering works */}
        <section id="how">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">How ordering works</span>
              <h2>Four easy steps.</h2>
            </div>
            <div className="steps">
              <div className="step reveal"><h3>Pick</h3><p>Choose a style, colours and size above, or tell Dylan what you have in mind.</p></div>
              <div className="step reveal"><h3>Message</h3><p>Send your design on WhatsApp. Dylan replies with the price and when it will be ready.</p></div>
              <div className="step reveal"><h3>Crochet</h3><p>Your piece is made by hand, just for you, stitch by stitch.</p></div>
              <div className="step reveal"><h3>Collect</h3><p>Pick it up or arrange delivery. Then wear it with love.</p></div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- size guide */}
        <section className="paper-band" id="sizes">
          <div className="wrap sizes">
            <div className="section-head reveal">
              <span className="eyebrow">Size guide</span>
              <h2>Which size fits?</h2>
              <p>Choose by age, or measure for a perfect fit. These are typical head sizes, and every head is different.</p>
            </div>
            <div className="sizes-grid">
              <table className="size-table reveal">
                <thead>
                  <tr><th scope="col">Size</th><th scope="col">Age</th><th scope="col">Head</th></tr>
                </thead>
                <tbody>
                  {SIZE_GUIDE.map((r) => (
                    <tr key={r.size}><th scope="row">{r.size}</th><td>{r.age}</td><td>{r.head}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="measure-how reveal">
                <div className="tape" aria-hidden="true">
                  <svg viewBox="0 0 120 120">
                    <circle cx="60" cy="64" r="38" fill="#fbe6e8" />
                    <ellipse cx="60" cy="60" rx="46" ry="12" fill="none" stroke="#d22b3f" strokeWidth="5" strokeDasharray="7 5" />
                    <circle cx="60" cy="64" r="38" fill="none" stroke="#1c1a19" strokeWidth="3" />
                  </svg>
                </div>
                <h3>How to measure</h3>
                <ol>
                  <li>Wrap a tape measure, or a piece of string, around the head.</li>
                  <li>Go just above the ears and eyebrows, where a hat sits.</li>
                  <li>Read the number in cm (measure the string with a ruler).</li>
                  <li>Add it in the designer, so Dylan gets it right.</li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- care */}
        <section id="care">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">Caring for crochet</span>
              <h2>Keep it soft for years.</h2>
            </div>
            <div className="care">
              <div className="reveal"><strong>Wash by hand</strong><span>Cool water and a little gentle soap. No washing machine.</span></div>
              <div className="reveal"><strong>Squeeze, don&apos;t wring</strong><span>Press the water out with a towel so the stitches keep their shape.</span></div>
              <div className="reveal"><strong>Dry flat</strong><span>Lay it flat in the shade. Hanging stretches it, and strong sun fades the colour.</span></div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- questions */}
        <section className="paper-band" id="faq">
          <div className="wrap">
            <div className="section-head reveal">
              <span className="eyebrow">Questions</span>
              <h2>Good to know.</h2>
            </div>
            <div className="faq reveal">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- closing */}
        <section className="closing" id="contact">
          <div className="wrap reveal">
            <Image
              className="logo-big"
              src="/logo.png"
              alt="Hooked by Dylan Designs logo: a ball of yarn with two crochet hooks, handmade with love"
              width={180}
              height={180}
            />
            <h2>Ready for something handmade?</h2>
            <p>Message Dylan on WhatsApp to order, ask a price or book a class. Follow along on Instagram for new pieces.</p>
            <div className="ctas">
              <WaLink className="btn btn-red" text="Hi Dylan! I'd like to order something handmade.">
                <ChatIcon />
                Message on WhatsApp
              </WaLink>
              <a className="btn btn-line" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @{INSTAGRAM}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>© {year} Hooked by Dylan Designs · Handmade with love ♥</span>
          <span>
            <WaLink text="Hi Dylan!">WhatsApp</WaLink> ·{' '}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </span>
        </div>
      </footer>

      <a className="btn btn-red float-order" id="float-order" href="#make">
        Design your hat
      </a>
    </>
  );
}
