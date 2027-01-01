# Mike Whyle's portfolio: notes for Claude

A static site on GitHub Pages (portfolio.mikewhyle.com), deployed from
`main`. Since December 2026 it is Mike's general portfolio, ordered for
GenAI creative lead roles: film, design, writing and creative tech, with the
showreel first. It must never read as tailored to one job: no wording from a
job ad goes on it. The October scroll journey (`journey.html`) and the old
`legacy/index-v1.html` were deleted in December 2026 at Mike's request; they
are in git history if ever needed. The site works as one cohesive whole,
with no links to older versions of it.

## Working with Mike

- Push straight to `main` after each significant batch, so he can watch the
  Pages deployments in the Actions tab. No pull requests unless he asks.
- Quality over speed, but be efficient: he is mindful of usage credits.
- He values nuanced, precise, well-made prose, in copy and in replies.
- Writing rules, in copy, comments and commit messages: no em dashes (use a
  spaced en dash, a colon or a semicolon); no "This is not X. It is Y."
  constructions; British English; sentence case; short sentences on the
  page; end when the content ends.
- When editing his copy, stay close to his wording and polish it.

## The writer's portfolio (`index.html`)

`index.html` and everything in `writing/` are **generated**. Do not edit
them by hand. Edit the sources, then run `python3 scripts/build-site.py`:

- `templates/home.html`: the home page, with `{{PLACEHOLDERS}}` for the
  writing cards and the filters.
- `content/writing/index.json`: one entry per piece (title, group, format,
  client, publication and date, logo, link to the published version, the
  `passage` shown on its card, the `tag` on its cursor). The order here is
  the order of the cards.
- `content/writing/<slug>.txt`: the text of each piece that has a reading
  page. Blank line between paragraphs, `## ` for a subheading, `- ` for a
  list item, `[[double brackets]]` round a sentence to highlight it.
- `content/design.json`: the design boards (see below).
- `templates/loader.js`: the loading screen, inlined into the page.
- `css/writer.css` and `js/writer.js`: shared by the home page and the
  reading pages. Bump `V` in `scripts/build-site.py` when either changes.

A writing entry may also carry `cover` (an image above the passage; the
Pencil guides use their own og:image, in `images/writing-covers/`), `go`
(the button label), and `related` (`{href, label}`: a second button; the card
face then opens the first). An `href` without `http` opens on this site.

**Only Mike's words go on the page.** He asked for every line he did not
write to be removed. Headlines, intros and captions come from his old site,
the October build or his CV; a card's passage is lifted verbatim from its
piece (the build does not check this, so check it yourself); a subtitle is
shown only where the piece has one of its own. Do not add intros,
explainers, summaries or taglines unless he asks. Short functional labels
(nav, buttons, format names) are fine.

The page, top to bottom (Mike set this order in December 2026):

1. `#intro`: the 2026 showreel on a dark screen, a silent loop until it is
   played with sound (upright cut on phones held upright). Nothing sits on
   the picture: the pointer is the play button, and the label is below the
   card (the Kalimba award line was removed at Mike's request); then `#about`, "Hi, I'm Mike." with Mike's intro (it is also
   his CV's profile), the CV and contact buttons.
2. `#proof`: kind words and clients. Elbé Smith's testimonial (TQ Group)
   stays: Mike has her permission. Mentioning TQ is fine; never link to
   tqai.mikewhyle.com.
3. `#film`: the films travelling sideways, each card opening its sub-page.
4. `#design`: every design board as a card (same dark screen as the films).
5. `#writing`: the cards, with the "Published in" strip above the filters.
   The four Pencil cards lead: Seedance in Pencil, Pencil Prompting
   Playbook, Product and Packshot Fidelity Playbook, The News Drop.
6. `#code`, titled "Creative Tech" (Mike's blanket term for the vibe-coded
   apps, the games and the agents): the six artefacts, then the help centre
   agent as one wide card opening `projects/help-centre-agent/`.
7. `#services`, in Mike's wording, AI, creative production and training
   first (the `order` on each group sets the phone order), then contact.

House spellings: "The Brandtech Group" (never BTG or BrandTech), "Twintech",
"startups". Mike left Pencil in December 2026: nothing may say he is
currently there. The silent showreel must always loop.

The link preview image is `assets/brand/og-portfolio.jpg` (name, the four
descriptors from the page title, a showreel still), on every page.

There is no headline hero any more ("Clarity that cuts through the noise"
was dropped); the noise script in `writer.js` returns early without `#noise`.

- **One card format for every piece**, modelled on the testimonial cards:
  format and client along the top, a passage of the piece itself with one
  phrase highlighted, then title, publication and date. The essay is one
  card among the others. Mike rejected a table of pieces, word counts in
  the margin, and showing the essay at several lengths: do not bring them
  back.
- Motion is GSAP, ScrollTrigger and Lenis (`js/vendor/`), loaded on the
  home page only: cards are dealt in on a scrub, tilt under the pointer and
  reshuffle when filtered; columns drift and lean with the scroll; the
  films pin and travel sideways on desktop. With reduced motion, or without
  the libraries, the page is a plain two-column layout.
- GSAP folds the CSS `rotate`, `scale` and `translate` properties into its
  own transform and then sets them to `none`. Never rely on those
  properties on an element GSAP animates.
- Call `ScrollTrigger.refresh()` only while the cards are at rest (no FLIP
  offsets), or their triggers are measured in the wrong place.
- **No links to older versions of the site**: not `journey.html`, not
  mikewhyle.com. The film sub-pages in `projects/` are part of the site:
  every film card opens its own sub-page (Vast Island has none, so it
  opens YouTube). Mike was annoyed when these links were removed without
  asking: do not re-point or drop links on your own inference; ask.
- The design boards come from `content/design.json`: 30 cards, each a 900
  px copy in `images/design-cards/` that opens the full image in the
  viewer. A new board needs its thumb and its entry there.
- The creative tech cards are written by hand in `templates/home.html`: SLUMBR,
  Afrikan Tarot, Seven Serpents, Kalymba, I Am Lightning, Magic Carpet
  Wizard, then the help centre agent card. Manuscript Maker came out at
  Mike's request (December 2026). Six artefacts sit in one row on desktop.
  Kalymba (Mike's VST synth; not Kalimba, his film) opens
  kalymba.mikewhyle.com. Personal projects link to their own subdomains:
  tarot., slumbr., kalymba.mikewhyle.com. Those are fine; mikewhyle.com
  itself is not.
- The first Mythopoeic board (`id: mythopoeic`) links out to the spec site,
  mythopoeic.mikewhyle.com, at Mike's request (January 2027), so that the
  design and writing magazines do not point at each other. The Product and
  Packshot Fidelity Playbook page still links back to `#mythopoeic`.
- Seven Serpents opens its own sub-page, `projects/seven-serpents/`, and that
  card is the only way in: nothing else links to it. The page is hand-built
  (not from `data.js`): one line of Mike's copy, the teaser
  (`video/seven-serpents/`, with a 720p copy for phones) and his six paintings
  (`images/seven-serpents/`; the `-full` copies open in the lightbox). He
  wants little text there. `scripts/seven-serpents-teaser/` records how the
  teaser was cut.
- The credit line reads "Made with the help of Claude" (not one model's
  name: several did the work).
- Client logos are in `images/clients/`; a client without one is set as
  text (Iziko, Deep Atomic, SAPVIA).
- The News Drop is back (December 2026): one card, opening `news-drop/`, a
  hand-built page with the heading, Mike's line and the editions, newest
  first, each linking to its LinkedIn article in a new tab. No page per
  edition. Add a new edition at the top of the list.
- `news-drop/` and `projects/help-centre-agent/` are hand-built in the film
  pages' style (`css/style.css`, `cohesion.css`) plus `css/subpage.css`. The
  case study is Mike's text word for word.
- The SMR explainer is labelled by format and client only. Never tag it
  "unpublished".
- **Loading must never fail visibly.** Mike had trouble with lazy loading
  and asked for everything upfront: no `loading="lazy"`, no
  `preload="none"`, nothing fetched on scroll. A loading screen
  (`templates/loader.js`) holds the page until every image, every video
  poster, the paper texture, the fonts and the showreel's first frames are
  in. Each image is retried once; one that still fails is hidden
  (`img.is-missing`), never shown broken. Every wait has a limit (images
  12 s, reel 8 s, all 15 s), so the screen can never stick. Once it lifts,
  every film loop starts loading at once (`video/loops/`, `video/loops-m/` on
  phones); they play only in view, to spare batteries, and sit on their
  posters (`images/posters/`) until they play, so a slow or refused video
  shows a still, not a gap. Then the full-size design boards preload for the
  viewer. `writer.js` waits on `window.siteReady`. Keep all of this intact.

## The CV

`cv/Mike-Whyle-CV.pdf` is Mike's own file (December 2026), and every CV
link on the site points to it. To update it, replace that file with the
one he supplies; the build reads its size for the button. Do not run
`scripts/build-cv.py`: `templates/cv.html` is the older CV's source, kept
for reference only, and no longer feeds the site.

## Old addresses

`film/`, `design/` and `projects/writing/` are redirects to their sections
on the home page, for old links. The legacy project pages in `projects/`
use `css/style.css` and `css/cohesion.css`; their nav and footer link to
the portfolio home. `js/core/`, `css/overhaul.css` and the journey tests in
`tests/` belonged to the deleted journey and are unused.

## Testing in a cloud session

Use a small Node static server with Range support, and Playwright with
`/usr/bin/google-chrome` (real Chrome decodes H.264, so the reel and the
loops play). Wait for `html.is-ready` before testing the home page. The
journey notes below are historical:

```js
await page.addInitScript(() => {
  HTMLMediaElement.prototype.load = function () { setTimeout(() => this.dispatchEvent(new Event('loadeddata')), 30); };
  const ae = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, f, o) { if (this instanceof HTMLMediaElement && t === 'error') return; return ae.call(this, t, f, o); };
  HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  const dec = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () { return dec.call(this).catch(() => {}); };
});
```

## Not published

`_config.yml` keeps these notes, `templates/`, `scripts/`, `tests/` and
`content/` off the public site. Private files (job descriptions, notes to
colleagues, reviews) never go into this repo: it is public.

## Handovers

- `HANDOVER-SHOWREEL.md`: the v1 showreel, its source and pipeline.
- `HANDOVER.md`: an earlier task brief for the journey (July 2026).
- The December 2026 brief (new order, Pencil cards, News Drop, help centre
  agent, CV) is summarised above.
