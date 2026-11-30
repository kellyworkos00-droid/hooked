# Hooked by Dylan Designs

The website for Dylan's handmade crochet hats and classes. It's built with Next.js 15 and three.js, and every 3D yarn ball, hat and pom-pom is made in code, so there are no model files.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all static)
```

## Change the WhatsApp number or Instagram
Both are in `src/lib/site.ts`:
- `WHATSAPP`: international form, no `+` or spaces (e.g. `254712345678`)
- `INSTAGRAM`: the handle without `@`

Every button on the site uses these. The colours, hat styles and sizes in the hat designer are in the same file.

## What's where
| File | What it does |
|---|---|
| `src/app/page.tsx` | The page: hero, hat designer, products, classes, ordering, care, contact |
| `src/components/HeroScene.tsx` | The 3D welcome: yarn ball, hooks, a strand into a beanie |
| `src/components/HatMaker.tsx` + `MakerView.tsx` | Pick a style, colours and size, turn the hat in 3D, send the design on WhatsApp |
| `src/components/ProductPicture.tsx` | Draws each product card's picture once with the 3D code |
| `src/lib/three/models.ts` | The hats, pom-poms, yarn ball, hooks and scarf |
| `src/lib/three/textures.ts` | Crochet stitch, rib and yarn-twist textures |

Phones that can't do 3D get the logo instead, and every button still works.

## Deploy
Import the repository in Vercel. It's a standard Next.js app and needs no settings.

## Real photos later
To show a real photo on a product card, in `src/app/page.tsx` replace that card's `<ProductPicture …/>` with `<Image src="/photos/beanie.jpg" alt="…" width={560} height={420} className="ready" />` and put the photo in `public/photos/`.
