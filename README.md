# My portfolio website

My personal site. It opens with a guitar neck you can play, and most of my projects have a small demo you can try right on the page.

![Home page](docs/home.png)

## Run it

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Where things are

- `src/config/portfolio.ts`: almost all the text
- `src/components/projects.tsx`: the projects
- `src/components/demos`: the small demos
- `src/three`: the guitar scene

## Made with

Next.js, React, TypeScript, Three.js, GSAP

## Credits

- Claude (Anthropic)
- Font: Archivo
- Brain scan: BraTS 2024
- Goal tracking data: Last Row
- Electricity data: IESO
- Music: J. S. Bach, Cello Suite No. 1, Prelude. Score from the Mutopia Project (public domain)
- Guitar notes: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) (CC BY 3.0), tuned and trimmed
