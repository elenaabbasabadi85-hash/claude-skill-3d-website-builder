# 3D Website Builder: a Claude skill

**Tell Claude about a business. Get a cinematic, clickable 3D website, from the first question to launch.**

![A light grows into a wireframe, the wireframe becomes a real building, and every floor opens](docs/preview.gif)

**[Open the live example](https://nexolum.vercel.app)** (Nexolum is a fictional company)

You scroll. A burst of light runs through a server hall, draws a building line by line, and the drawing turns into a photograph you can move around. Click a floor and you are inside that department.

It is not a prompt that hopes for the best. The skill comes with a tested Three.js + Astro starter, so Claude begins from a working site and changes what is yours.

## What you get

- **A real design process**: brief, story, still pictures, scene, pages, checks, launch, with a stop for your approval at each stage
- **A client form** in English and Persian. Everything that differs per project sits in `[[brackets]]`
- **"I like this one"**: send a video, link or picture. Claude takes the idea from it without copying it
- **One config file** for name, logo, colours, languages, contact and domain. Colours reach the shaders, the buttons and the glowing sign
- **Any number of floors**, each with its own readable page that search engines can find
- **Left-to-right and right-to-left** languages
- **Tools**: a check for unfinished text and poor contrast, screenshots on desktop and phone, and a filming mode
- **Launch help**: reel, cover, caption and first reply to a customer

## Install

### Claude Code

```
/plugin marketplace add elenaabbasabadi85-hash/claude-skill-3d-website-builder
/plugin install 3d-website-builder@elena-3d-skills
```

Or copy the folder `skills/3d-website-builder` into `~/.claude/skills/`.

### Claude app

Download [`3d-website-builder.skill`](3d-website-builder.skill) and upload it where you manage your skills.

## Use

Say what you need:

> Build a 3D website for an architecture office.

> I want a site like this video, but for my furniture showroom.

> Use 3d-website-builder. The company has four departments and the brand colour is teal.

Claude asks a few questions, fills in the form with you and shows still pictures before writing any code.

You need Node.js 22 or newer to run the site, and Chrome or Edge for the screenshot tool.

## How the building works

Simple 3D shapes look basic, and AI video cannot be clicked. This starter joins the two:

1. Floors and walls are plain numbers in `src/data/building.js`
2. `npm run clay` takes a grey picture of them from one exact camera
3. An image model turns that picture into a photograph with the same edges
4. The photograph is projected back onto the 3D shapes

The lines, the photo and the clickable floors then sit exactly on each other.

## Good to know

- The sample photos are AI-generated drafts. **Replace them for every client**, otherwise all your sites look the same
- The skill does not include an image generator. Use your own tool or real photos
- The starter ships the "building" world. For a product, showroom or map, Claude reuses the engine and writes a new scene
- Claude will not invent customers, numbers or reviews for your site

## What is inside

```
skills/3d-website-builder/
  SKILL.md            the process
  assets/BRIEF.*.md   client form
  assets/starter/     the working website project
  references/         story, technique, quality, launch, promotion
```

## Made by

Elena Abbasabadi, architect turned AI consultant · [elenaabbasabadi.ir](https://elenaabbasabadi.ir)

If you build something with it, open an issue and show it. A star helps others find it.

## License

MIT. The Vazirmatn font is under the SIL Open Font License; its text is in `assets/starter/public/fonts/LICENSE.txt`.
