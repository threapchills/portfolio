/* ============================================================
   PROJECT DATA – single source of truth
   Edit here to update project info across the whole site.
   ============================================================ */

const PROJECTS = [
{
  "id": "wishfish",
  "index": "14",
  "title": "Wish Fish",
  "category": "GenAI Filmmaking",
  "type": "Short film",
  "skills": [
    "AI Filmmaking",
    "Writing",
    "Sound Design",
    "Film Editing"
  ],
  "tagline": "A fairy tale for the AI age.",
  "description": "A fairy tale for the AI age about a down-on-his-luck fisherman in Cat Village who meets a magic wish-granting fish. As he tests the literal-minded genie's power, he inadvertently sets off a cascade of chaotic events that threaten to unravel the very fabric of cat society.\n\nTools used: MidJourney + GPT Image 2 + Photoshop (imagery, colour grade), ElevenLabs (dialogue), FL Studio (sound design, music), Seedance 2.5 R2V (video gen), Premiere Pro (edit/grade).\n\nCreated by Mike Whyle.",
  "heroImage": "../../images/wishfish-poster.webp",
  "gallery": [],
  "links": [
    {
      "label": "Watch the film in full HD",
      "url": "https://drive.google.com/file/d/1zlrxc1I8f1DI0zQJlctxAuXIvWBrKB0C/view?usp=drive_link",
      "primary": true
    }
  ]
},
  {
    id: "kalimba",
    index: "01",
    title: "Kalimba",
    category: "GenAI Filmmaking",
    type: "The Brandtech Group GenAI Film Competition",
    skills: ["AI Prompting", "Visual Storytelling", "Writing", "Graphic Design"],
    tagline: "An Afrofuturist mockumentary shortlisted from 400+ entries.",
    description: `KALIMBA, a GenAI film I made, was shortlisted in The Brandtech Group’s $100,000 internal GenAI film competition.

KALIMBA is an Afrofuturist mockumentary in which the ordinary collides with the mythic: a South African innovator discovers a way to measure and record consciousness. The story is told through a surreal chromatic journey, juxtaposing the biblical and the digital, where AI-generated environments morph as fluidly as the soul of the film's protagonist.

I tried to craft something symbolic and layered: a philosophical allegory that leans into what generative filmmaking can actually do when you use it for quiet, intentional storytelling rather than loud chaotic spectacle.`,
    heroVideo: "../../video/kalimba-hero.mp4",
    heroFallback: "../../images/kalimba/thumb.webp",
    gallery: [
      "../../images/kalimba/parliamentcloseupo.webp",
      "../../images/kalimba/grankalib2.webp",
      "../../images/kalimba/banddesert.webp",
      "../../images/kalimba/Portrait_of_a_2k_202601290216.webp",
      "../../images/kalimba/Ancient_buddhist_temple_2k_202601300246.webp"
    ],
    links: [
      { label: "Watch the film", url: "https://www.youtube.com/watch?v=qQjJgnHjRlI", primary: true }
    ]
  },
  {
    id: "ramses",
    index: "02",
    title: "Ramses",
    category: "GenAI Filmmaking",
    type: "Runway 2026 Film Competition",
    skills: ["AI Prompting", "Visual Storytelling", "Writing", "Film Editing"],
    tagline: "A mythic Egyptian animated epic; my entry to the Runway 2026 film competition.",
    description: `My entry to the Runway 2026 film competition. I'm glad I made this, because now it exists!`,
    heroVideo: "../../video/ramses-hero.mp4",
    heroFallback: "../../images/ramses/07-lion-money-shot.webp",
    gallery: [
      "../../images/ramses/01-nile-boat.webp",
      "../../images/ramses/02-family-dock.webp",
      "../../images/ramses/03-sphinx.webp",
      "../../images/ramses/04-seer.webp",
      "../../images/ramses/05-horus.webp",
      "../../images/ramses/06-coronation.webp",
      "../../images/ramses/07-lion-money-shot.webp",
      "../../images/ramses/08-khopesh.webp",
      "../../images/ramses/09-sunset.webp"
    ],
    links: [
      { label: "Watch the film", url: "https://drive.google.com/file/d/1lANyxkWP2oqHhilP28eTMtdJaVXpD-jx/view?usp=sharing", primary: true }
    ]
  },
  {
    id: "writing",
    index: "03",
    title: "Writing",
    category: "Writing",
    type: "Client + Personal",
    skills: ["Content Writing", "Copywriting", "Research", "Thought Leadership"],
    tagline: "Technology, AI, and Africa: reported and argued from Cape Town.",
    description: `We're living through an era where reality is moving faster than fiction. These writings – both personal and client – attempt to track these world-bending shifts in real-time.`,
    heroImage: "../../images/writing-hero.webp",
    stories: [
      { title: "The AI detector dilemma", url: "https://gadget.co.za/aidetector36t/", excerpt: "Using an AI detector to catch a modern LLM is like sending a 1990s-era MS Office Paperclip Helper to fight a T1000 from the Terminator movies." },
      { title: "Why you can't trust Grok 4's benchmarks", url: "https://gadget.co.za/grok4sal78f/", excerpt: "For users in South Africa and across the continent, the stakes are particularly high. Trust is the most critical currency." },
      { title: "Risen from the sea", url: "../../writing/risen-from-the-sea/", excerpt: "Imagine gazing out at a sunset that cascades over the ocean, viewed from the summit of a majestic flat-topped peak that has stood as witness to the passage of time for hundreds of millions of years." },
      { title: "What in the SMR is this?!", url: "../../writing/what-in-the-smr/", excerpt: "Generative AI and the digital economy are advancing at breakneck pace, but looming energy shortfalls could thwart Big Tech's best-laid plans for expansion." },
      { title: "The future of insurance in Africa", url: "https://mikewhyle.com/the-future-of-insurance-in-africa/", excerpt: "To adapt to the current circumstances and secure the longevity of their businesses, insurers must move beyond being resilient to being disruptive." },
      { title: "What's causing the skyrocketing demand for compute?", url: "https://mikewhyle.com/whats-causing-the-skyrocketing-demand-for-compute/", excerpt: "Data centers have evolved from repositories of information to become the operational bedrock of modern businesses." },
      { title: "Pioneering progress", url: "../../writing/pioneering-progress/", excerpt: "Experts are concerned about resource limits and insufficient radiology skills and services in Africa, particularly for cancer detection and treatment." },
      { title: "Blood, books and bots: the true origins of AI", url: "../../writing/blood-books-and-bots/", excerpt: "The first known use of AI is actually much earlier than people think. In fact it was during the Palaeolithic era, probably around 100,000 years ago." }
    ],
    links: []
  },
  {
    id: "mythopoeic",
    index: "04",
    title: "Mythopoeic",
    category: "Graphic Design",
    type: "Made for Pencil",
    skills: ["Graphic Design", "AI Prompting", "Brand Building", "Visual Storytelling"],
    tagline: "A speculative jewellery brand demonstrating the power of AI for advertising and visual identity.",
    description: `A fake jewellery brand built entirely with AI tools, commissioned by Pencil to showcase what AI-powered advertising, branding, and visual storytelling can achieve at the highest end of the market. The result: a fully realised luxury identity; editorial imagery, product visualisation, campaign assets indistinguishable from what a full crew and major production budget would deliver.`,
    heroVideo: "../../video/mythopoeic-hero.mp4",
    heroFallback: "../../images/mythopoeic/hero1.webp",
    gallery: [
      "../../images/mythopoeic/hero1.webp",
      "../../images/mythopoeic/hero2.webp",
      "../../images/mythopoeic/hero3.webp",
      "../../images/mythopoeic/hero4.webp",
      "../../images/mythopoeic/hero5.webp",
      "../../images/mythopoeic/hero6.webp",
      "../../images/mythopoeic/bracelet-model.webp",
      "../../images/mythopoeic/bracelet-showcase.webp",
      "../../images/mythopoeic/necklace-showcase-1.webp",
      "../../images/mythopoeic/necklace-showcase--on-model.webp",
      "../../images/mythopoeic/necklace-showcase-bust-display.webp",
      "../../images/mythopoeic/necklace-still-ref.webp",
      "../../images/mythopoeic/product-erf---rings.webp",
      "../../images/mythopoeic/product-showcase-all-2.webp",
      "../../images/mythopoeic/horses2.webp",
      "../../images/mythopoeic/gangster.webp",
      "../../images/mythopoeic/rhino.webp",
      "../../images/mythopoeic/seabed.webp"
    ],
    links: [
      { label: "Watch the film", url: "https://vimeo.com/1182972379", primary: true }
    ]
  },
  {
    id: "healthtech",
    index: "05",
    title: "EduTalkz · Twintech · TravelMedz · MedTalkz Translations",
    category: "Graphic Design",
    type: "Client",
    skills: ["Brand Building", "Graphic Design", "Visual Storytelling", "Copywriting"],
    tagline: "Logos, lookbooks, websites and words for four brands.",
    description: `EduTalkz is an online learning platform for South Africa’s teachers. They needed a logo, a lookbook and website copy. The logo, the designs and most of the words are live today.

Twintech makes digital twins for shops, hospitals and other complex buildings. They needed everything: I made the brand, the logos, the entire website, the pitch decks and the explainers.

TravelMedz offered medical kits and doctors on call, for travellers. They needed a look of their own: I made a lookbook, a mood board and a set of design assets.

MedTalkz Translations carries medical knowledge across languages. They needed a brand for it: I made the logos, the posters and the pitch deck.`,
    heroImage: "../../images/healthtech-design0B.webp",
    gallery: [
      "../../images/design/full/edu-desk.webp",
      "../../images/design/full/edu-fork.webp",
      "../../images/design/full/edu-cairn.webp",
      "../../images/design/full/edu-hive.webp",
      "../../images/design/full/edu-huddle.webp",
      "../../images/design/full/tt-site.webp",
      "../../images/design/full/tt-cover.webp",
      "../../images/design/full/tt-market.webp",
      "../../images/design/full/tt-brain.webp",
      "../../images/design/full/tt-evolution.webp",
      "../../images/design/full/tt-store.webp",
      "../../images/design/full/tt-revolutions.webp",
      "../../images/design/full/tm-beach.webp",
      "../../images/design/full/tm-laptop.webp",
      "../../images/design/full/tm-globe.webp",
      "../../images/design/full/tm-care.webp",
      "../../images/design/full/tm-peace.webp",
      "../../images/design/full/tm-kit.webp",
      "../../images/design/full/tm-need.webp",
      "../../images/design/full/tm-airport.webp",
      "../../images/design/full/tm-order.webp",
      "../../images/design/full/tm-kits.webp",
      "../../images/design/full/tm-merch.webp",
      "../../images/design/full/tm-mug.webp",
      "../../images/design/full/mt-world.webp",
      "../../images/design/full/mt-script.webp",
      "../../images/design/full/mt-globe.webp",
      "../../images/design/full/mt-qr.webp",
      "../../images/design/full/medtalkz-qr.webp",
      "../../images/design/full/mt-scripts.webp",
      "../../images/design/full/mt-slide1.webp",
      "../../images/design/full/mt-slide2.webp",
      "../../images/design/full/mt-slide4.webp",
      "../../images/design/full/mt-slide5.webp",
      "../../images/design/full/mt-slide6.webp",
      "../../images/design/full/mt-slide7.webp",
      "../../images/design/full/healthtech-design3.webp"
    ],
    links: [
      { label: "Visit EduTalkz", url: "https://www.edutalkz.com/", primary: true },
      { label: "Visit Twintech", url: "https://twintech.co.za/", primary: true }
    ]
  },
  {
    id: "ice-tea",
    index: "06",
    title: "Ice Tea",
    category: "GenAI Filmmaking",
    type: "Personal / Creative Concept",
    skills: ["AI Prompting", "Visual Storytelling", "Film Editing"],
    tagline: "A short visual study. Afrofuturism on film.",
    description: `I've become low-key obsessed with this vibe: magical realism meets gritty Afrofuturist crime drama, in a faux music video format. The kind of look brands used to need full production crews for.`,
    heroVideo: "../../video/ice-tea-hero.mp4",
    heroFallback: "../../images/ice-tea/frame_02.webp",
    gallery: [
      "../../images/ice-tea/frame_02.webp",
      "../../images/ice-tea/frame_07.webp",
      "../../images/ice-tea/frame_12.webp",
      "../../images/ice-tea/frame_17.webp",
      "../../images/ice-tea/frame_22.webp",
      "../../images/ice-tea/frame_27.webp",
      "../../images/ice-tea/frame_32.webp",
      "../../images/ice-tea/frame_37.webp",
      "../../images/ice-tea/frame_42.webp",
      "../../images/ice-tea/frame_47.webp",
      "../../images/ice-tea/frame_52.webp",
      "../../images/ice-tea/frame_57.webp"
    ],
    links: [
      { label: "Watch the film", url: "https://www.youtube.com/watch?v=qkdM4NyXUjY", primary: true }
    ]
  },
  {
    id: "tale-of-twins",
    index: "07",
    title: `Tale of Twins<span class="title-zh">雙貓双雄</span>`,
    category: "GenAI Filmmaking",
    type: "Personal / For Fun",
    skills: ["AI Prompting", "Visual Storytelling", "Film Editing"],
    tagline: "A viral-leaning homage to 70s wuxia cinema, starring two cats.",
    description: `Tale of Twins is a tongue-in-cheek homage to 70s kung-fu wuxia cinema, reimagined as a duel between two cats; one an ascetic white-robed monk, the other crowned in black armour. Made purely for fun, it nonetheless runs the full GenAI filmmaking stack end-to-end: star frames hand-crafted in Nano Banana to fix character and world, motion generated with Seedance 2, and the whole thing stitched and graded in Premiere Pro.

Proof, I think, that the medium is ready for genre; not just spectacle. The kind of work that once required a studio, a crew, and a year, now within reach of a small AI-native team.`,
    heroVideo: "../../video/tale-of-twins-hero.mp4",
    heroFallback: "../../images/tale-of-twins/thumb.webp",
    gallery: [
      "../../images/tale-of-twins/twins-forest-run.webp",
      "../../images/tale-of-twins/yin-yang-cats.webp",
      "../../images/tale-of-twins/bamboo-forest.webp",
      "../../images/tale-of-twins/mountain-village.webp",
      "../../images/tale-of-twins/white-cat-ruins.webp",
      "../../images/tale-of-twins/wuxia-village.webp",
      "../../images/tale-of-twins/desert-fight.webp",
      "../../images/tale-of-twins/tavern.webp",
      "../../images/tale-of-twins/cherry-blossom.webp",
      "../../images/tale-of-twins/desert-camp.webp",
      "../../images/tale-of-twins/duel.webp"
    ],
    links: [
      { label: "Watch the film", url: "https://www.youtube.com/watch?v=u2bsxG1hylc", primary: true }
    ]
  },
  {
    id: "slumbr",
    index: "08",
    title: "Slumbr",
    category: "Vibe-Coding",
    type: "Vibe Coding",
    skills: ["AI Prompting", "Graphic Design", "Vibe-Coding"],
    tagline: "A free, top-tier sleep meditation and white noise machine. Calibrated for deep rest.",
    description: `Slumbr is a free vibe-coded web app for sleep, meditation, and dream work. A small fix for a real gap at the lower end of the market: quality, lightweight, offline sleep-sounds and white-noise without ads, accounts, or paywalls. Built through agentic orchestration; I directed, Claude built. The same pipeline turns into a new kind of brand deliverable: apps, games, and tools that earn engagement a static ad never could.`,
    heroImage: "../../images/code2.png",
    gallery: [],
    links: [
      { label: "Use Slumbr", url: "https://slumbr.mikewhyle.com/", primary: true }
    ]
  },
  {
    id: "afrikan-tarot",
    index: "09",
    title: "Afrikan Tarot",
    category: "Vibe-Coding",
    type: "Vibe Coding",
    skills: ["AI Prompting", "Graphic Design", "Vibe-Coding"],
    tagline: "Free, no-gatekeeping wisdom from the cosmos. On tap.",
    description: `Afrikan Tarot is a free web-based tarot reading experience rooted in African symbolism and cosmology. No subscriptions, no paywalls. The wisdom is there for whoever comes seeking it. A small example of the kind of interactive piece brands can now commission instead of yet another banner ad.`,
    heroImage: "../../images/code1.png",
    gallery: [],
    links: [
      { label: "Read your cards", url: "https://tarot.mikewhyle.com/", primary: true }
    ]
  },
  {
    id: "mystik-skies",
    index: "10",
    title: "Mystik Skies",
    category: "Vibe-Coding",
    type: "Vibe Coding",
    skills: ["AI Prompting", "Vibe-Coding", "Game Design"],
    tagline: "Vibe-coded games and early Unreal Engine solo dev work.",
    description: `Mystik Skies sits at the intersection of vibe-coding and solo game development. Playable browser games built through agentic workflows, alongside longer-form projects developing in Unreal Engine, exploring what it means to be a one-person studio in the age of AI-assisted creation. The same toolkit unlocks a new shelf of brand deliverables: playable ads, branded mini-games, interactive worlds.`,
    heroImage: "../../images/code0.png",
    gallery: [],
    links: [
      { label: "Play Skybaby", url: "https://threapchills.github.io/skybaby/", primary: true }
    ]
  },
  {
    id: "nobody-wears-it-better",
    index: "12",
    title: "Nobody Wears It Better",
    category: "GenAI Filmmaking",
    type: "Spec / Mikey",
    skills: ["AI Prompting", "Visual Storytelling", "Film Editing", "Brand Concept"],
    tagline: "A couture campaign for Mikey that takes its own slogan literally.",
    description: `It opens with people wearing the line: a wide-brimmed hat against the mountain, a printed gown crossing traffic beneath an overpass, white linen among the blossom. Then the wearers leave. The suit stands in the flowers with nobody inside it. A red gown lifts off the rocks and holds its shape in the wind. A blue cloak faces the Atlantic with no head above the collar.

The conceit is structural. A campaign insists that nobody wears it better, then removes everybody to prove the point. Built end to end in the GenAI stack: star frames first to fix the garments and the light, motion generated from them, the whole thing graded towards expired stock.`,
    heroVideo: "../../video/nobody-wears-it-better-hero.mp4",
    heroFallback: "../../images/nobody-wears-it-better/nw-02.webp",
    gallery: [
      "../../images/nobody-wears-it-better/nw-02.webp",
      "../../images/nobody-wears-it-better/nw-01.webp",
      "../../images/nobody-wears-it-better/nw-03.webp",
      "../../images/nobody-wears-it-better/nw-04.webp",
      "../../images/nobody-wears-it-better/nw-06.webp",
      "../../images/nobody-wears-it-better/nw-07.webp",
      "../../images/nobody-wears-it-better/nw-08.webp",
      "../../images/nobody-wears-it-better/nw-09.webp",
      "../../images/nobody-wears-it-better/nw-10.webp",
      "../../images/nobody-wears-it-better/nw-11.webp"
    ],
    links: [
      { label: "Watch with sound", url: "../../video/nobody-wears-it-better-hero.mp4", primary: true }
    ]
  },
  {
    id: "weekend-thuggery",
    index: "13",
    title: "Weekend Thuggery",
    category: "GenAI Filmmaking",
    type: "Spec / Mikey",
    skills: ["AI Prompting", "Visual Storytelling", "Film Editing", "Brand Concept"],
    tagline: "eMzantsi. A township braai where the guests have teeth.",
    description: `Saturday afternoon in the yard: plastic chairs, a grid over the coals, aunties in sunglasses, and a company of lions and hyenas sitting in among the guests like the family dogs. Nobody flinches. Somebody hands a hyena a rib off the fire and carries on with the argument.

Then the light goes and the film moves indoors to a shebeen. Full tables, gold, the Mikey medallion catching the lamp. Shot as though through a viewfinder on an 85mm at f/1.8, hot and a little blown out, the way weekend photographs actually come out.`,
    heroVideo: "../../video/weekend-thuggery-hero.mp4",
    heroFallback: "../../images/weekend-thuggery/wt-04.webp",
    gallery: [
      "../../images/weekend-thuggery/wt-04.webp",
      "../../images/weekend-thuggery/wt-01.webp",
      "../../images/weekend-thuggery/wt-02.webp",
      "../../images/weekend-thuggery/wt-03.webp",
      "../../images/weekend-thuggery/wt-05.webp",
      "../../images/weekend-thuggery/wt-07.webp",
      "../../images/weekend-thuggery/wt-08.webp",
      "../../images/weekend-thuggery/wt-09.webp",
      "../../images/weekend-thuggery/wt-10.webp",
      "../../images/weekend-thuggery/wt-12.webp"
    ],
    links: [
      { label: "Watch with sound", url: "../../video/weekend-thuggery-hero.mp4", primary: true }
    ]
  }
];

/* ============================================================
   2026 OVERHAUL EXTENSIONS - additive only.
   Existing PROJECTS entries above are untouched; these maps
   decorate them at load with chamber routing fields.
   ============================================================ */

const CHAMBER_MAP = {
  "wishfish": { chamber: "film", chamberOrder: 0, rackLoop: "video/loops/wishfish.mp4" },
  "kalimba":       { chamber: "film",    chamberOrder: 1, rackLoop: "video/loops/kalimba.mp4" },
  "ramses":        { chamber: "film",    chamberOrder: 2, rackLoop: "video/loops/ramses.mp4" },
  "ice-tea":       { chamber: "film",    chamberOrder: 3, rackLoop: "video/loops/ice-tea.mp4" },
  "tale-of-twins": { chamber: "film",    chamberOrder: 4, rackLoop: "video/loops/tale-of-twins.mp4" },
  "nobody-wears-it-better": { chamber: "film", chamberOrder: 5, rackLoop: "video/loops/nobody-wears-it-better.mp4" },
  "weekend-thuggery":       { chamber: "film", chamberOrder: 6, rackLoop: "video/loops/weekend-thuggery.mp4" },
  "mythopoeic":    { chamber: "design",  chamberOrder: 1 },
  "healthtech":    { chamber: "design",  chamberOrder: 2 },
  "writing":       { chamber: "writing", chamberOrder: 1 },
  "slumbr":        { chamber: "coding",  chamberOrder: 1 },
  "afrikan-tarot": { chamber: "coding",  chamberOrder: 2 },
  "mystik-skies":  { chamber: "coding",  chamberOrder: 3 }
};
PROJECTS.forEach(function (p) {
  var extra = CHAMBER_MAP[p.id];
  if (extra) Object.assign(p, extra);
});

/* Writing cube faces: collections referencing the existing article
   objects in the writing project's stories array, untouched. */
const WRITING_FACES = (function () {
  var w = PROJECTS.find(function (p) { return p.id === "writing"; });
  var byTitle = function (t) {
    return w.stories.find(function (s) { return s.title === t; });
  };
  return [
    {
      id: "commentary",
      title: "Commentary",
      eyebrow: "Published articles",
      type: "stories",
      items: [
        byTitle("The AI detector dilemma"),
        byTitle("Why you can't trust Grok 4's benchmarks"),
        byTitle("What in the SMR is this?!"),
        byTitle("What's causing the skyrocketing demand for compute?"),
        byTitle("Blood, books and bots: the true origins of AI")
      ]
    },
    {
      id: "client",
      title: "Miscellaneous musings",
      eyebrow: "Commissioned writing",
      type: "stories",
      items: [
        byTitle("The future of insurance in Africa"),
        byTitle("Pioneering progress"),
        byTitle("Risen from the sea")
      ]
    }
  ];
})();

/* ============================================================
   The Rack beyond PROJECTS: synthetic planes for films that live
   outside the detail pages. Local paths are relative to the site
   root; the film page prefixes them. Mikey leads the rack.
   ============================================================ */

/* Films shown on the rail that live outside PROJECTS. Each has its own
   loop (a light rail cut in video/loops, a lighter one in video/loops-m for
   phones). Mikey leads the chamber as the scrub hero and has its own page. */
const RACK_EXTRAS = [
  {
    title: "Mythopoeic",
    tag: "Spec ad",
    poster: "images/mythopoeic/hero1.webp",
    loop: "video/loops/mythopoeic.mp4",
    href: "projects/mythopoeic/"
  },
  {
    title: "Vast Island",
    tag: "Trailer",
    poster: "images/vast-island/Exquisite_modern_disney_2k_202602152353-2.webp",
    loop: "video/loops/vast-island.mp4",
    href: "https://www.youtube.com/watch?v=JgBicFpTIDM",
    external: true
  }
];
