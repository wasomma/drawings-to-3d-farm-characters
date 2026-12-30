# drawings-to-3d-farm-characters

Crayon drawings turned into 3D characters who parade around a picture-book farm: a long-necked bird with two bodies, a tiny person in enormous shoes, a very tall robot, a heart-headed one with a stitched-up mouth, a wide-headed one full of teeth, and a winged one in striped flippers. They walk, do tricks, stop for Gaytime ice creams, and have a band playing nursery tunes. The Cricket button turns the farm into an Australian cricket oval, where the robot bowls, the bird and Big shoes bat, and the others field.

Play it at https://wasomma.github.io/drawings-to-3d-farm-characters/

## Build and open

```
python3 build.py
```

This writes `index.html`, one self-contained page. Open it in a browser. It loads three.js 0.170.0 from a CDN, so it needs an internet connection. The built page is not committed: every push to `main` rebuilds it and deploys it to GitHub Pages (`.github/workflows/pages.yml`).

## Files

| File | What it holds |
| --- | --- |
| `src/page.html` | Page layout, styles and buttons |
| `src/1-crayon.js` | Crayon materials, outlines, and the shape builders |
| `src/2b-treat.js` | The ice cream and the timing of each bite |
| `src/2-characters.js` | The bird, Big shoes and the robot, measured from the drawings |
| `src/2c-newcomers.js` | Heart head, Big teeth and Flippers |
| `src/3-farm.js` | Land, sky, buildings, plants and animals |
| `src/3c-cricket.js` | The cricket oval, its spectators, and the bowling and batting |
| `src/3b-music.js` | The nursery tunes and the instruments that play them |
| `src/4-story.js` | The parade, camera, controls and ice cream breaks |
| `src/*.jpg` | Cleaned-up drawings used on the buttons |

`build.py` sets the order the scripts are joined in.

## Tests

`npm install`, then `npx playwright install chromium`, then `npm test`. This clicks through the page and checks music, pausing, ice cream breaks, rejoining the parade, and cricket. `test/farm.mjs`, `test/chars.mjs`, `test/sheet.sh` and `test/cricket.sh` save screenshots to `test/out/`.
