// 90s Music Course design — starter template for Live Nation.
// Hole names and copy reflect iconic 90s music moments. Imagery is
// mostly placeholder (same catalogue 3D renders) so the founder can
// swap in bespoke renders / shots per hole once the concept art is
// signed off.
const hole = (n) => `/present/holes/hole-${String(n).padStart(2, '0')}.jpg`
const placeholder = (n) => `/present/holes/hole-${String(n).padStart(2, '0')}.jpg`

export const musicNinetiesCourseDesign = {
  id: 'nineties',
  title: '90s Music Course',
  shortTitle: '90s Music',
  chooserBlurb:
    'A bespoke 9-hole course built around iconic 90s music moments: Britpop, grunge, rave culture, hip-hop, pop. Concept-stage, holes can be swapped during design.',
  chooserImage: '/catalog/pages/page-16.jpg',

  heroImage: '/catalog/pages/page-16.jpg',
  // No hero video yet for this design. Leave blank; the Intro falls
  // back to showing the hero image as a still.
  heroVideo: '',

  intro: {
    eyebrow: 'Private presentation · concept',
    headline: 'A 90s music adventure golf course for Live Nation',
    body: `A fresh 9-hole course design themed around the decade that defined Live Nation's heartland: 90s music, from Britpop through grunge, rave culture, hip-hop and pop.

Each hole takes a scene, a sound or an artist from the decade and translates it into a playable obstacle — sculpted, painted, hand-finished by the same crew that built the London course.

This pack is the concept skeleton. Holes, finishes and pricing will be tightened up with Live Nation through the design phase.`,
  },

  photos: {
    intro:
      'Concept visuals for the 90s music course. These will be swapped for real build shots once construction starts.',
    holes: [
      { n: 1, name: 'Oasis · Wonderwall',          image: placeholder(1), copy: 'Opening hole themed around the Britpop defining moment. Oversized guitar neck as the main obstacle, sculpted bucket-hat trap.' },
      { n: 2, name: 'Nirvana · Smells Like Teen Spirit', image: placeholder(2), copy: 'Grunge-era hole — a crashed amp fairway with feedback-loop obstacle. Players have to clear the pit beneath the stage.' },
      { n: 3, name: 'Spice Girls · Girl Power',    image: placeholder(3), copy: 'Five-ramp fairway, one for each Spice. Pick your Spice and your ramp fires differently — Scary is a fast kickback, Baby a gentle slope, etc.' },
      { n: 4, name: 'Prodigy · Firestarter',       image: placeholder(4), copy: 'A rave-tunnel hole lit in UV with pyrotechnic-styled sculpts. Hit the beat drop and the ball drops through to the hole.' },
      { n: 5, name: 'Tupac vs Biggie · East/West', image: placeholder(5), copy: 'Dual-fairway hole with an East-coast line and a West-coast line. Players pick a side; hit the 2Pac target for a bonus, the Biggie target for another.' },
      { n: 6, name: 'Blur · Parklife',             image: placeholder(6), copy: 'A park-themed hole: bench obstacles, jogger sculpts, pigeon traps. A proper London loop.' },
      { n: 7, name: 'Britney · Hit Me Baby',       image: placeholder(7), copy: 'School-corridor fairway with lockers as bumpers. Hit the bell to score a bonus; miss and you repeat the hole.' },
      { n: 8, name: 'Daft Punk · Around the World', image: placeholder(8), copy: 'Four spinning helmet ramps in a loop. Players have to hit all four in order before the fairway opens to the hole.' },
      { n: 9, name: 'Backstreet / N*SYNC · Boy Band Finale', image: placeholder(9), copy: 'Final hole: a boy-band formation of five-figure sculpts. Hit the right figure to earn an encore bonus putt; miss and you still finish, just no medal.' },
    ],
  },

  holes: {
    intro:
      'Below are the catalogue 3D models of the obstacles that would sit under each themed hole. The 90s theming is layered on top via sculpts, paint and sound.',
    items: [
      { n: 1, catalogueTitle: 'Loop da Loop',         name: 'Mini loop + mini hill', image: hole(1), copy: 'Opening loop, re-skinned as a guitar neck for the Oasis hole.' },
      { n: 2, catalogueTitle: 'Jump & Target',       name: 'Jump & catcher',        image: hole(2), copy: 'Jump-and-catcher dressed as a crashed stage amp.' },
      { n: 3, catalogueTitle: '½ Pipe',              name: '½ pipe',                image: hole(3), copy: 'Five-ramp Spice Girls fairway built on the ½-pipe base.' },
      { n: 4, catalogueTitle: 'Balancing Beam',      name: 'Long beam',             image: hole(4), copy: 'Beam re-skinned as a UV rave tunnel for Firestarter.' },
      { n: 5, catalogueTitle: 'Shooter Games',       name: 'Shooter deck game',     image: hole(5), copy: 'Dual shooter deck themed East vs West coast.' },
      { n: 6, catalogueTitle: 'Loop da Loop',         name: 'Big loop + ramp',       image: hole(6), copy: 'Park-themed loop for the Blur hole.' },
      { n: 7, catalogueTitle: 'Big Ramp & Ball Runs', name: 'Big ramp + ball runs',  image: hole(7), copy: 'School-corridor ball-run for the Britney hole.' },
      { n: 8, catalogueTitle: 'Big Ramps',            name: 'Big ramps',             image: hole(8), copy: 'Four themed ramps for the Daft Punk helmet rotation.' },
      { n: 9, catalogueTitle: 'Skeeball',             name: 'Skeeball',              image: hole(9), copy: 'Skeeball as the boy-band formation finale hole.' },
    ],
  },

  scale: {
    eyebrow: 'The build',
    headline: 'Same modular build · 90s art direction on top',
    body: `Each hole averages 6m², a 9-hole course fits comfortably into 80–150m² depending on circulation and theming.

Shares the same modular obstacle library as the London course, so the engineering, pallets, install crew and timeline carry over. The 90s art direction — sculpted amp stacks, UV rave tunnels, Daft Punk helmets, boy-band figures — is applied on top during the paint and sculpt phase.`,
    planImage: '/present/live-nation/layout-plan-top.webp',
    planIsoImage: '/present/live-nation/layout-plan-iso.webp',
    dimensions: '10m × 20m pitch',
    storage: {
      eyebrow: 'Storage & bar',
      headline: 'Same 40ft container footprint',
      body: `The 90s course ships and stores in the same single 40ft container as the London course, with the rear end fitted out as a built-in bar. One pop-up footprint, re-skinned.

Delivery, stacking order and bar fit-out are handled by Wacky Works. When the course isn't in use, the container doubles as its own storage.`,
      image: '/present/live-nation/storage-container.webp',
      caption: 'Interior of a 40ft container · course stacked front (white) · bar fitted at rear (blue)',
    },
  },

  costs: {
    eyebrow: 'Investment · concept quote',
    headline: 'Pricing for a new-build 90s course',
    body: `All prices exclude VAT. Indicative concept pricing — firmed up once the hole designs are signed off.`,
    deliverables: {
      eyebrow: 'What you get',
      headline: 'Deliverables',
      items: [
        '9 bespoke 90s-themed holes, sculpted and hand-painted',
        'Painted drinks barrels for each hole, 90s-themed',
        'Club rack',
        'House rules sign',
        'Scorecard design (90s art direction)',
        'Balls',
        'Pencils',
      ],
    },
    barAndContainer: {
      eyebrow: 'Optional add-on',
      headline: 'Bar & Container',
      price: '£25k',
      priceNote: '+ VAT',
      intro: 'Theme-painted 40ft container (both sides, 90s art direction) with a full interior bar fit-out, delivered ready to serve.',
      items: [
        '2 × cocktail stations',
        '2 × fridges',
        'Liquor bottles, counters + shelves',
        'Water in & out',
        'Power in on fuseboard',
        'Bar sign (90s theme)',
        'Container exterior theme-painted both sides',
      ],
    },
    packages: [
      {
        name: 'Concept + Design Development',
        total: '£TBC',
        blurb:
          'First phase — turning the hole concepts on this pack into signed-off designs: concept art per hole, sculpt studies, paint schemes, bill of materials.',
        lines: [{ item: 'Concept + design package', amount: 'from £8k' }],
      },
      {
        name: 'Full Build — Workshop',
        total: '£TBC',
        blurb:
          'Second phase — full build in our workshop once the designs are signed off. Delivered ready to install. Confirmed cost in on brief sign-off.',
        lines: [
          { item: '9 bespoke themed holes', amount: 'from £85k' },
          { item: 'Paint + sculpts', amount: 'from £25k' },
          { item: 'Equipment pack', amount: '£5k' },
          { item: 'Container delivery', amount: '£5k' },
        ],
      },
      {
        name: 'Full Build · Stored · Installed',
        total: '£TBC',
        blurb:
          'Add storage, install and delivery to a London venue of your choice, ready for events — same structure as the London course Option 3.',
        lines: [
          { item: 'Continued storage', amount: '£7k' },
          { item: 'Handling + workshop time', amount: '£5k' },
          { item: 'Install (London)', amount: '£5k' },
          { item: 'Delivery (London)', amount: '£5k' },
        ],
      },
    ],
    footnote:
      'Concept-stage pricing. New-build course, not second-hand, so the full build price is materially higher than the London course figures. Final numbers confirmed when the 9 hole designs are signed off.',
  },
}
