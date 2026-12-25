# Scene techniques

Contents: the idea · clay to photo · picture prompts · scene contract · parts to reuse · movement · test hooks

## The idea

Plain 3D models made in code look basic. Pure AI video cannot be clicked. The starter joins them: **simple geometry with a photograph projected on it from the exact camera that the photograph was made from.** The visitor sees a photo, but the camera moves, floors can be pointed at, and the wireframe lies exactly on it.

## Clay to photo

The one rule: **the numbers and the photo are a pair.** Change one, remake the other.

1. Edit `src/data/building.js`: `FLOORS`, `VOL` (one line per floor), `CAM`, `SIGN`. As many units in `content.js` as floors.
2. With the dev server running: `npm run clay` -> `shots/clay.png` (1920x1080). Check: whole building inside the frame, right third empty for the signs, entrance header visible.
3. Give that picture to an image model as the reference and ask for a photograph. Use whatever image tool the session has; if none, give the person the picture and the prompt below for their own tool. Tell them the cost first if it is paid.
4. Compare photo and clay by laying one over the other. Edges must match within a few pixels: roof corners, slab ends, entrance header. If they drifted, regenerate; do not bend the numbers to fit.
5. Save 1920x1080 or larger JPEG, under 600 KB, as `public/img/building.jpg`.
6. Run `npm run shots` and look at `reveal` and `end`: lines must lie on real edges.

**Prompt for the building**
> Turn this grey model into a real architectural photograph. Keep the exact same camera, perspective, proportions, number of floors and every edge in the same place. Do not add, remove or move any part. Materials: [[materials]]. Time: [[dusk]]. Interior light: [[warm]]. Thin light strips under each slab in [[brand colour]]. Wet dark ground with soft reflections, plain dark sky. Leave the entrance header blank. No text, no logo, no people, no cars, no other buildings.

**Prompt for a corridor or passage (`aisle.jpg`, 16:9)**
> One-point perspective photograph down the exact centre of [[a server hall]]. Camera at mid height, vanishing point in the exact centre of the picture, symmetrical, straight walls. [[brand colour]] light. No people, no text.

The corridor geometry in `scene.js` is a box matched to such a picture. `racks.jpg` is a flat, straight-on, evenly lit tile of the same wall; it keeps the walls sharp close to the camera.

**Prompt for a department (`room1.jpg`...)**
> Wide interior photograph of [[department]] in the same building, same materials and light. Main subject in the left half, right half calm and dark for text. No readable text, no faces.

All pictures must look like one place on one evening: same light colour, same darkness. Real photos of the client are better than generated ones; darken and tint them to match.

`theme.photoHue` turns the sample photos toward another colour so a draft can be judged. It applies to all photos, so set it back to 0 when the real ones arrive.

## Scene contract

`main.js` handles scrolling, signs, panels, language and forms. It needs these from `scene.js`:

- `render(p, time, mx, my, o, f, hot, hotA)`: draw one exact picture. `p` journey 0-1, `mx,my` pointer, `o` 0-1 entering part `f`, `hot` highlighted part.
- `anchor(f)`: screen point where the sign line of part `f` starts.
- `floorAt(x, y)`: which part is under the pointer, or -1.
- `size()`, `setRatio(r)`, `ratio`, `texture(url, tile)`, `loadLogo()`, `drawSign()`, and `hallM`, `photoM` for the textures.

For a new world keep these names and replace the inside. **`render` must depend only on its inputs.** No counters, no "previous frame": then scrolling back plays exactly in reverse, screenshots are repeatable and films do not stutter.

## Parts to reuse from `scene.js`

- `lines(segments)`: thousands of glowing lines in one draw call, with growth over time. Better than bloom: no post-processing, so it runs on weak laptops.
- `strands`: the light bundle.
- `photoM`: photo on geometry with the cell-by-cell reveal.
- `flash`: hides the cut between two spaces.
- `heat(t)` in `theme.js`: any brightness of the brand's light. Never write raw colours in shaders.

## Movement

- Smooth `p` toward the scroll position; do not tie the camera directly to the wheel.
- Camera settles exactly on the photo's camera before anything becomes clickable.
- Pointer parallax stays small (a few degrees), or the projection starts to show.
- Rigid things move rigidly. Stretching a picture to fake movement always looks like rubber.
- `prefers-reduced-motion`: start at the arrival, no flight.

## Test hooks (development only)

`shot(p, time, enter, floor, highlighted)` draws an exact moment, `setLang('en')`, `clay()`. `/?record=1` hides the interface and plays the journey by itself for filming.
