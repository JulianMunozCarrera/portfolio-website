# Portfolio website

My personal site. The opening scene is a guitar neck running into a sunrise, and you can play the strings. Every project below it has a small demo that runs on the page.

![The opening scene](docs/home.png)

## What is in it

- **The guitar neck.** Three.js scene with real fret spacing. Scrolling moves down the neck through my story. The sound is made in the browser with the Karplus-Strong algorithm, so there are no guitar samples.
- **Rubato.** The same guitar track with and without the AI band, switched while it plays.
- **Wheels In.** The real emergency planner from the repo, running in the page.
- **Ghost XI.** Two real goals with the ghosts the model predicted.
- **Ontario energy.** Three real days from the 2025 test.
- **The rest.** A Stroop test, a signal averaging slider, a report comparison and a class imbalance demo.

## How I build

I build with AI and I am open about it. I decide what to make, test it, and can explain how it works.

## Run it

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Change the text

Most of the text is in `src/config/portfolio.ts`. Project text is in `src/components/projects.tsx`.

## Put it online

Import the repo on Vercel and set `NEXT_PUBLIC_SITE_URL` to the address of the site. It is used for the share preview.

## Built with

Next.js, React, TypeScript, Three.js and GSAP.

## Credits

- Claude (Anthropic)
- Font: Archivo, SIL Open Font License
- Goal tracking data: Last Row
- Electricity data: IESO
