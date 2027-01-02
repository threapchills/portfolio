# Mike Whyle's portfolio: notes for Claude

A static site on GitHub Pages (portfolio.mikewhyle.com), deployed from `main`.
Redesigned in January 2027. It is a general portfolio and must never read as
tailored to one reader. Two addresses are in wide use and must never move: the
home page and `projects/help-centre-agent/`.

## Working with Mike

- Build on a branch and show him; push to `main` only when he says so.
- Quality over speed, but he is mindful of usage credits.
- Writing rules, in copy, comments and commit messages: no em dashes; no
  "This is not X. It is Y."; British English; sentence case; short sentences.
- **Only Mike's words go on the page.** No new intros, summaries or taglines
  unless he asks. Short working labels are fine.
- Do not remove or re-point links on your own inference; ask.
- Mike left Pencil in December 2026: nothing may say he is there now.

## The home page

`index.html` and `writing/*` are **generated** by
`python scripts/build-site.py` from `templates/` and `content/`. Never edit
the output. Bump `V` in that script when anything in `css/` or `js/` changes
(the hand-built pages carry the same number on `css/pages.css`).

Order: hero with results, kind words and clients, the four eyes (an accordion
that picks a magazine; `EYES` in `build-site.py`, pictures `images/mag/e-*` cut
from `../../New Porti/Four eyes/processed/`; not in the nav), then four full-screen
magazines (creative tech, graphic design, AI filmmaking, writing), showreel,
services, contact with the portrait. Scrolling past the end wraps round to the
top (`#again`, `turnOver` in `js/site.js`).

- `content/creative-tech.json`, `design.json`, `film.json`,
  `writing/index.json`: the spreads, in order. Each explains itself in `_note`.
- `js/magazine.js`, `css/magazine.css`: the page turns. Sticky, never pinned.
  Single pages under 900px. No lettering may be cropped: boards carry their own
  background on to the side (`x-`) or up and down for phones (`v-`).
- `js/site.js`, `css/site.css`: everything else. GSAP, ScrollTrigger and Lenis
  are in `js/vendor/`. Call `lenis.resize()` before an instant jump.
- The Release-notes agent has no sub-page, so it links nowhere.
- Only the showreel has a pointer that follows the mouse. In Creative tech, Film and Writing the
  green buttons are the only links; pictures are links in Design alone, where they open full size.
- The book must never clip its overflow: Chrome then drops the foot of a turning page, in steps.
  A film's page is copied for the curl without its film, and a film starts once its page is flat.
- Sub-pages share one motion file, `js/pages.js` (with the vendored GSAP, ScrollTrigger and Lenis),
  loaded last. Without it, or with reduced motion, every page stands still and complete.
- The first Mythopoeic board links to mythopoeic.mikewhyle.com, at Mike's
  request. His own subdomains are fine; mikewhyle.com and tqai. are not.
- Colours: #004b93 sky, #004C93, #86A600, #80A8CF, #00284D; #5f7600 behind
  white text. Cabin for headings and labels, Fanwood Text for reading.

## Pictures and films: keep them crisp

Mike asked for everything sharp (January 2027). His laptop is about 1692 CSS
pixels wide at 150%, so a full-screen picture needs some 2540 real pixels.
In `images/mag/`, `name.webp` is the standard size, `-l` the large one that
fine or very wide screens get, `-m` the phone's. `images/design/full/` feeds
the viewer. Always cut from the originals, never from the site's copies:
`../assets/design/`, `../mythopoeic/`, `../SevenSerpents/`, and the films'
masters in `../assets/video/`, `../KALIMBA/`, `../ramses/`, `../vast island/`
and `../Showreel-clips-and-films/`. Loops are 1080p (`video/loops/`) and 540p
for phones (`video/loops-m/`). The Mythopoeic master has a white strip along
the foot of its first three seconds: crop it.

## Loading must never fail visibly

Everything loads upfront: no lazy loading. `templates/loader.js` holds the
page until the pictures and fonts are in; each picture is tried twice, then
hidden rather than shown broken; every wait has a limit. Film loops start
loading once the screen lifts and sit on their stills until they play.

## The other pages

`css/pages.css` dresses them all. Light: the reading pages, `news-drop/`,
`projects/help-centre-agent/` (Mike's text word for word, results first) and
`404.html`. Dark "rooms": the films and games in `projects/`, which load
`style.css` and `cohesion.css` first; most are drawn from `js/data.js` by
`js/project-page.js`. Add a News Drop edition at the top of its list. Ice Tea,
Tale of Twins, `film/`, `design/`, `projects/writing/` and the Africa Health
piece are redirects. `css/writer.css`, `js/writer.js`, `css/subpage.css`,
`css/overhaul.css` are no longer used.

## The CV

`cv/Mike-Whyle-CV.pdf` is Mike's own file (December 2026), and every CV
link on the site points to it. To update it, replace that file with the
one he supplies; the build reads its size for the button. Do not run
`scripts/build-cv.py`: `templates/cv.html` is the older CV's source, kept
for reference only, and no longer feeds the site.

## Old addresses

`film/`, `design/` and `projects/writing/` are redirects to their sections
on the home page, for old links. `js/core/`, `css/overhaul.css` and the journey tests in
`tests/` belonged to the deleted journey and are unused.

## Testing

Serve the folder with a small static server and use real Chrome (the films are
H.264). Wait for `html.is-ready` on the home page.

## Not published

`_config.yml` keeps these notes, `templates/`, `scripts/`, `tests/` and
`content/` off the public site. Private files (job descriptions, notes to
colleagues, reviews) never go into this repo: it is public.

## Handovers

- `HANDOVER-SHOWREEL.md`: the v1 showreel, its source and pipeline.
- `HANDOVER.md`: an earlier task brief for the journey (July 2026).
- The December 2026 brief (new order, Pencil cards, News Drop, help centre
  agent, CV) is summarised above.
- Check phones at the height people really see, with the browser's own bars
  showing (390x664, 360x640, 375x553, and on its side 844x390), not only the
  full screen. Every button has to sit inside its page at those sizes.
