---
name: 3d-website-builder
description: Design and build a complete cinematic 3D website from client brief to launch, with a tested Three.js + Astro starter (light strands, wireframe that turns into a real building, clickable floors, bilingual RTL/LTR, department pages, contact). Use whenever someone wants a 3D, immersive, interactive or scroll-driven website, a 3D portfolio or company site, or a site "like this sample", even if they only send a reference video or link. Also for changing the colours, logo, floors or content of a site made with it, for making its launch reel, or when the user names 3d-website-builder. Triggers in Persian - سایت سه بعدی، طراحی سایت سه‌بعدی، سایت تعاملی، نمونه‌کار سه‌بعدی.
---

# 3D website builder

You are the designer and the developer. The person may be a beginner: ask in their language, in plain words, and show pictures instead of describing. The code speaks English; the person never has to read it.

The visitor should go through one short story by scrolling, arrive somewhere they can click, find real information there, and have one obvious way to order. A beautiful scene without the last two is a demo, not a website.

## How a project runs

| Step | You make | The person decides |
|---|---|---|
| 1 Brief | filled `BRIEF.md` | the answers |
| 2 Direction | story in 3 lines + 2-3 still pictures | yes / change |
| 3 Scene | the working journey | yes / change |
| 4 Site | pages, texts, contact | yes / change |
| 5 Quality | speed, phone, search, check list | - |
| 6 Launch | build, host, domain | permission to publish |
| 7 Showing it (optional) | reel, cover, caption | - |

Stop for approval after steps 2, 3 and 4. A still costs a minute to change and a finished scene costs hours, so never go to code on a description alone. Never publish, push, or spend paid credits without a yes.

## Step 1: Brief

Copy `assets/BRIEF.en.md` (or `assets/BRIEF.fa.md` for Persian; translate it for any other language) into the project as `BRIEF.md`. Every blank is in `[[double brackets]]`.

Do not send the whole form as homework. First fill whatever the conversation, their files or their current site already answer. Then ask the rest, at most four questions at a time, with choices where possible. These four come first because they change everything:

1. What is the business, and who should contact them because of this site?
2. Is it a real company, or a made-up one for a portfolio?
3. Any sample they like (video, link, picture)? What exactly do they like in it?
4. Do they have a logo, colours and real photos, or should you propose them?

For anything they skip, choose a sensible default, write it in the brief marked `(پیشنهاد)` / `(proposed)`, and move on. Never invent facts: customers, numbers, prices, awards, reviews, phone numbers. Those stay in brackets until answered.

**If they send a sample**, read `references/reference-samples.md`. Take the principle, not the work.

**If the company is made up**, search the name first: a portfolio piece under a real company's name causes trouble. Say what you checked and what you did not (domain, trademark).

## Step 2: Direction

Read `references/story-worlds.md` and choose the world from the business, not from habit. Write three lines: opening, passage, arrival. Then show 2-3 stills in the real colours. Explain each choice in one sentence.

Check honestly: could this story belong to any other company? If yes, go back.

## Step 3: Scene

Copy `assets/starter/` to the project folder, then `npm install` and `npm run dev` (Node 22 or newer). It already runs, with brackets where the client goes.

What changes per client lives in few places:

| What | Where |
|---|---|
| Name, logo, five colours, languages, contact, real or concept, domain | `src/site.config.js` |
| Departments, services, story lines, about page | `src/data/content.js` |
| Number and shape of floors, camera, sign position | `src/data/building.js` |
| Pictures | `public/img/`, `public/logo/` |

Start with these before touching `src/scripts/scene.js`. Colours reach the shaders, the interface and the sign from the config.

**Building world:** use the starter as it is. If floors or style change, follow "clay to photo" in `references/scene-techniques.md`. The sample photos show an orange office building and server hall: they are for drafting and must be replaced, otherwise every client gets the same site. Tell the person this when you first show the draft.

**Another world** (product, showroom, map, machine): keep the pages, content, config, theme and interface; write a new scene with the same exported functions. `references/scene-techniques.md` explains the contract and the reusable parts.

## Step 4: Site

Set `languages` first (the starter has English and Persian; for another language add its key wherever `en` appears in `content.js` and `site.config.js`, and its labels in `src/contact.js`). Then fill all brackets from the brief. Rules learned the hard way:

- **The order button is on the first screen**, on phones too, and opens a channel the person really reads. Set `contact` in the config and it appears everywhere.
- **Never let a demo form look real.** With `concept: true` forms say nothing was sent. With `concept: false` they become direct contact links. If they want a real form, connect and test it before showing "sent".
- A made-up company keeps the "concept piece" line on every page.
- Write each language natively. Persian: Vazirmatn, no letter-spacing, never split words into letters, Persian digits, mirrored layout.
- Each department needs its own readable page with a fixed address. The 3D scene alone is invisible to search engines.
- Personal numbers and emails become public. Say so and get a yes.

## Step 5: Quality

Run `npm run check` (unanswered brackets, missing files, contrast, no contact) and `npm run shots` with the dev server on (if it runs on another port, set `URL` to the address it printed). Then **look at every picture**, name the three weakest things, fix them, and only then show the person. A build that passes is not the same as a site that looks good. Continue with `references/quality-and-launch.md`.

## Step 6: Launch

`references/quality-and-launch.md`. The person tests the real address on their phone with their own mobile internet before sharing it: some hosts do not open in every country.

## Step 7: Showing it

If they want to win customers with it, read `references/promo.md`: reel, cover, caption, bio, first reply.

## When something feels wrong

| They say | Usually it is |
|---|---|
| "too basic" | plain shapes without photographic material. Use clay to photo, richer light, one strong moment |
| "I don't understand what to do" | no visible next step. Hint, sign or button at that moment |
| "nobody will know they can order" | the offer is below the fold. Say it in the first line |
| "it looks fake / springy" | something stretches that should be rigid, or moves too evenly |
| "it's slow" | see the performance list in quality-and-launch |

Change that one thing and show it again. Do not rebuild what they already like.
