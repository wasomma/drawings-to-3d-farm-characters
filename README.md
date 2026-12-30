# drawings-to-3d-farm-characters

Fourteen crayon drawings turned into 3D characters who live in a small picture-book Australian neighbourhood. They wander between homes, shops, a playground, a duck pond and the farm on the edge of town, and stop to say g'day when they meet. The Gaytime store sells ice creams, the Juice Pub pours four kinds of juice, and the Milk Bar does milkshakes. Up at the farm there are cows, pigs and hens to visit. Kangaroos, wallabies, koalas and quokkas live there too, along with magpies, cockatoos, rainbow lorikeets and kookaburras.

On the village green a five-a-side cricket match goes on all day. The robot bowls, the bird and Big shoes take turns to bat, and three others field. A ball caught on the full is out, a ball that rolls to a fielder is stopped, and anything over the rope scores four or six. After three wickets everyone has a tea break, then a new side comes on.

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
| `src/2b-treat.js` | The ice cream, the glasses of juice, and the timing of each bite or sip |
| `src/2-characters.js` | The bird, Big shoes and the robot, measured from the drawings |
| `src/2c-newcomers.js` | Heart head, Big teeth and Flippers |
| `src/2d-latecomers.js` | Santa hat, Muscles, Sleepy and the Troll |
| `src/2e-lastfour.js` | Skater, One eye, Noodles and Wheels |
| `src/3-town.js` | The street plan, land, sky, homes, shops, playground, pond, farm and plants |
| `src/3d-wildlife.js` | Kangaroos, wallabies, quokkas, koalas, the birds and the farm animals |
| `src/3e-farmyard.js` | The farm gate, fences, sty, hen house and animal calls |
| `src/3c-cricket.js` | The green, the scoreboard, and the five-a-side match |
| `src/3b-music.js` | The nursery tunes and the instruments that play them |
| `src/4-story.js` | Where everyone goes, greetings, camera, controls and ice cream breaks |
| `src/*.jpg` | Cleaned-up drawings used on the buttons |

`build.py` sets the order the scripts are joined in.

## Tests

`npm install`, then `npx playwright install chromium`, then `npm test`. This clicks through the page and checks music, pausing, ice cream breaks, sending people about, and the match. `node test/life.mjs 5` runs five minutes of town life without drawing it and reports greetings, visits, catches and anyone who got stuck. `test/look.sh`, `test/chars.mjs` and `test/chars.sh` save screenshots to `test/out/`.
