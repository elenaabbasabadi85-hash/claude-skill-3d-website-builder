# Quality and launch

## Look
- [ ] `npm run check` prints "ready"
- [ ] Every picture from `npm run shots` was opened and looked at, all languages, desktop and phone
- [ ] No sample photo left; no two sites of yours share pictures
- [ ] Captions readable over the brightest frame
- [ ] Logo clear in the header and on the sign

## Behaviour
- [ ] Slow and fast scrolling, down and up: no jump, blank frame or stuck text
- [ ] Every part opens by its sign, by clicking the scene and by keyboard; Escape closes
- [ ] Language button stays on the matching page
- [ ] `/#slug` opens that part; Back works from ordinary pages
- [ ] Every contact link opened by hand and reaches the right person
- [ ] On a real phone: header buttons fit, nothing jumps when the browser bar hides

## Speed
Aim for 30 fps on an office laptop with integrated graphics. In order of effect: fewer pixels (the starter lowers its ratio by itself), smaller textures (1024 wide on phones), fewer strands, no drawing while a panel covers the scene. Measure on the person's own machine; a fast computer hides problems.

## Fallbacks
Without WebGL the building picture and signs still work; without JavaScript the department links appear. Check both once.

## Search and sharing
Set `domain`, unique titles and descriptions, and make `public/img/share.jpg` (1200x630) from the arrival frame with the name on it. Add a sitemap and robots.txt once the domain is final.

## Launch
1. `npm run build`, then `npm run preview` and one full walk through the result.
2. Search the project for private data: numbers, emails, keys, addresses that were not approved for publishing.
3. Ask for permission, naming the address and the host.
4. Any static host works: upload `dist` to the site root, or connect the repository. The site needs no server and calls no other domain.
5. The person opens the public address on their phone, on mobile data. **If most visitors are in a country where some foreign hosts do not open, use a local host.** You usually cannot test this from where you are, so say so.
6. `localhost` and `192.168...` addresses work only at home. Never put them in a bio or message.

## Handover
Leave a short README in the person's language: how to run it, change a text, replace a photo, change the contact, publish again.
