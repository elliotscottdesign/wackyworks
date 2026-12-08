// "Hit After Hit", a 9-hole crazy golf course themed around a
// musician's journey through the late 1980s. Nine holes walk the
// player from the first spark of inspiration all the way through to
// headlining a festival. Art direction is classic late-80s LP sleeve:
// cosmic airbrush skies, flaming chrome type, vinyl, UFOs, pyrotechnics.
//
// Imagery lives under /public/present/hit-after-hit/. The holes list
// below is in NARRATIVE order (the order a player plays them), not
// catalogue order. Course not built yet, so there's no "photos" tab.
const art = (f) => `/present/hit-after-hit/${f}`

export const hitAfterHitDesign = {
  id: 'hit-after-hit',
  title: 'Hit After Hit',
  shortTitle: 'Hit After Hit',
  chooserBlurb:
    'A bespoke 9-hole course that follows a musician from the first spark of inspiration through writing, recording, pressing, touring and finally headlining the festival. Set in the late 1980s, cosmic airbrush art direction, vinyl and chrome.',
  chooserImage: art('poster.webp'),

  heroImage: art('poster.webp'),
  heroVideo: '',
  heroAspect: '1 / 1',

  intro: {
    eyebrow: 'Private presentation',
    headline: 'Hit After Hit',
    subhead: 'From bedroom to main stage',
    body: `It's the 1980s. Music is recorded on tape, released on vinyl and played loud. Every great artist starts somewhere, and this is where your story begins.

Hit After Hit is a nine-hole mini golf experience that follows the journey of an aspiring musician, from their first moment of inspiration to the bright lights of the main stage.

The journey begins with a Walkman, discovering a song that inspires you to create something of your own. Back in your bedroom, melodies become handwritten notes, lyrics take shape and a synthesiser brings your ideas to life.

Next, it's into the recording studio, navigating the mixing desk to perfect your sound. Your debut album is pressed onto vinyl and lands in the local record shop. Before long, your music is blasting out of boomboxes on street corners, and people are singing along.

With a growing fanbase, it's time to hit the road. Life on the tour bus takes you from city to city until your name finally appears at the top of the festival poster.

The ninth and final hole puts you centre stage, beneath the spotlights, in front of an adoring crowd.

Nine holes. Nine chapters. One journey to rock stardom.`,
  },

  // No built photos yet, the design hides the "The Course" tab when
  // this is false. Once we have real on-site shots, flip to an object
  // with intro + holes[] in the same shape as londonCourse.js.
  photos: false,

  holes: {
    intro:
      'Below are the nine holes in narrative order, chapter by chapter. Each render shows the obstacle built and painted in its late-80s art direction. The same modular catalogue bases as the London course underneath; the Hit After Hit world sits on top as sculpts, paint and signage.',
    items: [
      {
        n: 1,
        catalogueTitle: 'Mini Loop + Mini Hill',
        name: 'The Walkman',
        image: art('h1-walkman.png'),
        copy: 'Our musician puts on a Walkman and discovers a song that will change everything. Players putt along a cassette-yellow fairway, loop around a giant pair of headphones and roll into the first hole.',
      },
      {
        n: 2,
        catalogueTitle: 'Balancing Beam',
        name: 'Handwritten Notes',
        image: art('h2-lyrics.png'),
        copy: 'Back in the bedroom. Melodies become handwritten notes, lyrics take shape. A delicate balance-beam fairway dressed as a sheet of staff paper, with note sculpts as bumpers and a pot of black ink on the side.',
      },
      {
        n: 3,
        catalogueTitle: 'Big Loop + Ramp',
        name: 'The Synthesiser',
        image: art('h3-synth.png'),
        copy: 'The synthesiser brings the song to life. A big-loop obstacle re-skinned as an analogue Moog with patch cables, oscillators and envelopes, the ball runs down a piano-key ramp into the fairway.',
      },
      {
        n: 4,
        catalogueTitle: 'Shooter Deck',
        name: 'The Recording Studio',
        image: art('h4-mixing-desk.png'),
        copy: 'Into the studio. A shooter-deck hole themed as a vintage mixing console, faders, VU meters, patch bays. Players have to navigate the ball through the maze of the desk to perfect the mix and reach the hole.',
      },
      {
        n: 5,
        catalogueTitle: '½ Pipe',
        name: 'Heard on a Boom Box',
        image: art('h5-boombox.png'),
        copy: 'Bootlegs on a boom box get you famous, the whole neighbourhood is suddenly singing along. Players swoop the ball across two opposing ramps, a giant cassette tape on one side and a chrome 80s boombox on the other. Playing the angles is critical; misjudge it and the ball rests in a trap space, back at the start. Same gameplay as the ½ pipe on the London course, re-skinned for the street.',
      },
      {
        n: 6,
        catalogueTitle: 'Jump & Catcher',
        name: 'The Local Record Shop',
        image: art('h6-record-shop.png'),
        copy: 'Next, your album is on vinyl in stores. A jump-and-catcher hole: players launch the ball up a ramp into a NEW RELEASES bin to score a bonus; miss and it drops into the bargain bin for another go.',
      },
      {
        n: 7,
        catalogueTitle: 'Big Ramp + Ball Runs',
        name: 'The Tour Bus',
        image: art('h7-tour-bus.webp'),
        copy: 'Fanbase growing, time to hit the road. A big-ramp fairway dressed as a motorway, with an ON TOUR sign, London · Manchester · Glasgow, and a tour bus rolling toward the next city.',
      },
      {
        n: 8,
        catalogueTitle: 'Big Ramps',
        name: 'Top of the Festival Poster',
        image: art('h8-festival-poster.png'),
        copy: 'Your name finally appears at the top of the bill. A big-ramp hole with a towering festival poster as the backdrop, HEADLINER in distressed red type, line-up stacked below, tickets on sale now.',
      },
      {
        n: 9,
        catalogueTitle: 'Skeeball',
        name: 'Centre Stage',
        image: art('h9-main-stage.webp'),
        copy: 'The final hole. Centre stage beneath the spotlights, crowd silhouettes rising into the sun behind a scaffold stage with speaker stacks, pyro and a lightning-bolt banner. Skeeball target slots score the night and catch the balls.',
      },
    ],
  },

  scale: {
    eyebrow: 'The build',
    headline: 'Same modular build · 1980s cosmic art direction on top',
    body: `Each hole averages 6m², a 9-hole course fits comfortably into 80–150m² depending on circulation and theming.

Shares the same modular obstacle library as the London course, so the engineering, pallets, install crew and timeline carry over. The 80s art direction, airbrush skies, flaming chrome type, vinyl UFOs, lasers, pyrotechnics, is applied on top during the paint and sculpt phase.`,
    planImage: art('layout-plan-top.webp'),
    planIsoImage: art('layout-plan-iso.webp'),
    dimensions: '10m × 20m pitch',
    storage: {
      eyebrow: 'Storage & bar',
      headline: 'Same 40ft container footprint',
      body: `Hit After Hit ships and stores in the same single 40ft container as the London course, with the rear end fitted out as a built-in bar. One pop-up footprint, re-skinned.

Delivery, stacking order and bar fit-out are handled by Wacky Works. When the course isn't in use, the container doubles as its own storage.`,
      image: '/present/live-nation/storage-container.webp',
      caption: 'Interior of a 40ft container · course stacked front (white) · bar fitted at rear (blue)',
    },
  },

  costs: {
    eyebrow: 'Investment',
    headline: 'Pricing for a Hit After Hit course',
    body: `All prices exclude VAT. The nine holes are built new in our workshop, painted and finished to scale to match the artwork in this pack. Delivered ready to install.`,
    priceNote: {
      headline: 'A full ColorWorx package, at a discounted price',
      body:
        'This is the full ColorWorx package, every one of the nine holes built, painted and finished to the artwork in this pack. The price is discounted because the build uses some second-hand equipment. It also includes the 9 themed drinks barrels, hand-painted at no extra cost, they are being redone in the workshop anyway. This discounted price is only valid if the first deposit is paid before January 2027.',
    },
    deliverables: {
      eyebrow: 'What you get',
      headline: 'Deliverables',
      items: [
        '9 bespoke Hit After Hit holes, hand-painted in late-80s LP sleeve style',
        '9 themed drinks barrels, one per hole, hand-painted and included at no extra cost',
      ],
      optionalPackLabel: 'Optional Equipment Pack',
      optionalPackItems: [
        'Club rack',
        'House rules sign',
        'Scorecard design (Hit After Hit art direction)',
        'Balls',
        'Pencils',
      ],
    },
    barAndContainer: {
      eyebrow: 'Optional add-on',
      headline: 'Bar & Container',
      price: '£25k',
      priceNote: '+ VAT',
      intro: 'Theme-painted 40ft container (both sides, Hit After Hit art direction) with a full interior bar fit-out, delivered ready to serve.',
      items: [
        '1 × cocktail station',
        '1 × bar top',
        'Front bar',
        'Front access hatch',
        '2 × fridges',
        'Liquor bottles, counters + shelves',
        'Water in & out',
        'Power in on fuseboard',
        'Bar sign (Hit After Hit theme)',
      ],
    },
    packages: [
      {
        name: 'Full Build, Workshop',
        total: '£70k + delivery',
        blurb:
          'Full build in our workshop. The 9 holes are painted and finished to scale to match the artwork in this pack, with the equipment pack included. Delivered ready to install.',
        lines: [
          { item: 'New course · 9 holes painted and to scale as per artwork', amount: '£65k' },
          { item: 'Equipment pack', optional: true, amount: '£5k' },
          { item: 'Delivery', amount: 'TBD' },
        ],
      },
    ],
    paymentSchedule: {
      eyebrow: 'Payment schedule',
      headline: 'Paid in four equal tranches',
      intro:
        'Build (£70k) and Bar & Container (£25k) are combined for a total of £95k + VAT and paid in four equal tranches of 25%. Each tranche is £23,750 + £4,750 VAT = £28,500. Delivery is quoted and invoiced separately once the destination is confirmed.\n\nThe holding deposit locks off stock and workshop time. 2027 is a busy season for us in the run-up to summer, so getting the first tranche in early locks the build into the calendar and makes sure projects don\'t overlap.',
      tranches: [
        {
          pct: '25%',
          when: 'Holding deposit · before January 2027',
          net: '£23,750',
          vat: '+ £4,750 VAT',
          gross: '£28,500',
        },
        {
          pct: '25%',
          when: 'Start of manufacture',
          net: '£23,750',
          vat: '+ £4,750 VAT',
          gross: '£28,500',
        },
        {
          pct: '25%',
          when: 'Halfway through manufacture',
          net: '£23,750',
          vat: '+ £4,750 VAT',
          gross: '£28,500',
        },
        {
          pct: '25%',
          when: 'On delivery',
          net: '£23,750',
          vat: '+ £4,750 VAT',
          gross: '£28,500',
        },
      ],
      totalLabel: 'Total build + container (ex. delivery)',
      totalNet: '£95,000',
      totalVat: '+ £19,000 VAT',
      totalGross: '£114,000',
    },
    footnote:
      'New-build course, painted to scale as per the artwork in this pack. Build and Bar & Container combined in the payment schedule above. Delivery quoted separately once the destination is confirmed.',
  },
}
