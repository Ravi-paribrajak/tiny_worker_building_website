# I hired 100 tiny workers to build my website

Open `index.html` in Chrome or Safari. You don't need a server or a build step.

## Filming controls
| Key | Action |
|---|---|
| R | Restart the build from zero |
| S | Slow-motion toggle (0.3×) |
| H | Hide cursor (clean mode) |
| F | Fullscreen |
| M | Mute / unmute |
| L | Loop: 5s pause → demolition → rebuild (seamless) |
| P | Pause |
| ? | Show the controls panel |

Cmd+R still reloads the page. The first click (the start screen) turns on audio.

## Timeline
0–1.2s blueprints · 1–4s 100 workers arrive · 3.8–7.3s crane lowers the heading ·
7.6–9.6s bricklayers · 9.4–13.8s cards carried in · 15.2–19s painters (grey → colour) ·
19–21.8s welders · 22.3s whistle, line-up, salute · 24.1s clock-out · **25.0s stamp**

## What happens on screen
- **Opening shot:** the empty site starts tilted like a drone shot. The floodlights click on and the camera swings down to face the page.
- **Night shift:** the site stays dark, with floodlight beams, dust in the light, a rotating beacon on the crane and hazard tape. When the stamp lands at 25.0s, all the lights come on.
- **Camera:** it pushes in on the crane drop (1.4×), follows the bricks and cards, pulls back for the paint reveal, then pushes in to 1.7× on the welding sparks.
- **Impacts:** shockwave rings, a white flash and a letter ripple when the heading lands. "PROJECT n/8" pops up as each card lands and "WELDED!" after each button.
- **Finished site:** cards tilt in 3D with a spotlight that follows the cursor, the page glows around the cursor, and a shine sweeps across the cards once the build is done.

## The finished site
- **Projects:** 8 builds, each with a real frame from its Short, a muted preview that plays on hover, and the real view count. Click a card to open its **work order**: a preview on a phone, the full write-up, what's inside, stack, how to run it, and links to the Short. Use ← → to flip through and Esc to close. Each one has its own link (`#work/silicon-atlas`).
- **Persona:** the site pass (photo and handle), the "by the numbers" strip, the "How I got here" timeline, More Shorts, the stack and the contact block.

## Editing
- **All content is in `data.js`:** links, stats, the 8 projects (copy, YouTube IDs, view counts, media), More Shorts, the timeline and the stack. The build animation adapts to whatever is there.
- **"Get the code":** set `SITE.codeBase` in `data.js` once your code site is live. Until then the button opens the Short, where the link sits in the description.
- **Media:** `assets/media/<project>/poster.webp` and `preview.mp4`. They were copied from your Ravi_Paribrajak site's `public/media` folder. The Self-Building Portfolio preview was cut from `cursor-style-portfolio-v2/final_video.mp4`.
- **Timings:** the `T` object at the top of `app.js`.
- **Online only:** the Google fonts, the More Shorts cover for "My own AirDrop" (from YouTube) and "Play the Short" inside the work order. The last one only appears when the site is served over http(s), because YouTube embeds don't work from a file.
# tiny_worker_building_website
