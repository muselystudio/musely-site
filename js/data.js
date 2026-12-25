/* ==========================================================================
   MUSELY STUDIO — 2026 PRINT CATALOGUE & PRICING DATA
   - Edit WhatsApp number and currency in SITE below.
   - Option format: "Label|multiplier" (omitting |multiplier defaults to 1).
   - Small-format items use quantities [25, 50, 100, 250, 350, 500, 1000] + Custom Quantity.
   - Large-format items use quantities [1, 2, 3, 4, 5] + Custom Quantity.
   - Optional tierPrices ({ qty: totalPrice }) overrides formula pricing with
     exact retail tier prices (and extrapolates/interpolates for other quantities).
   - Automatically syncs with window.MuselyPricing (data/catalog.json &
     data/products/*.json) when pricing-loader.js is loaded.
   ========================================================================== */

const SITE = {
  whatsappNumber: '447507135583',
  currency: '£',
}

const CATEGORIES = [
  { id: 'print-stationery', name: 'Print and stationery' },
  { id: 'banners-signs', name: 'Banners and signs' },
  { id: 'events-displays', name: 'Events and displays' },
  { id: 'outdoor-barriers', name: 'Outdoor and barriers' },
  { id: 'packaging-gifting', name: 'Packaging and gifting' },
  { id: 'promotional-merch', name: 'Promotional merch' },
]

/* Shared Option Lists ("Label|multiplier") */
const SIDES = ['Double sided', 'Single sided|0.88']

const LAMINATION = [
  'No lamination',
  'Matt|1.12',
  'Gloss|1.12',
  'Velvet / soft touch|1.24',
]

const EMBELLISHMENT = [
  'None',
  'High build spot UV|1.28',
  'Gold foil|1.38',
  'Silver foil|1.38',
]

const ENVELOPES = [
  'No envelopes',
  'White gummed|1.12',
  'Kraft recycled|1.15',
  'Luxury laid cream|1.22',
]

const STOCKS = [
  '170gsm silk',
  '300gsm silk|1.18',
  '350gsm uncoated|1.22',
  '170gsm gloss|1.04',
]

const SIZES = [
  'A5',
  'A6|0.82',
  'DL|0.88',
  'A4|1.35',
  'A3|1.85',
  'A7|0.72',
  'Slim DL|0.85',
  'Square (148mm)|1.05',
]

/* Helper to keep every product entry concise and readable */
function makeProduct(
  id,
  category,
  icon,
  name,
  description,
  unitBasePrice,
  isLargeFormat,
  imageFile,
  optionGroups,
  tierPrices = null,
) {
  return {
    id,
    category,
    icon,
    name,
    description,
    unitBasePrice, // Base per-item price at lowest tier (factor 1) when tierPrices is not set
    isLargeFormat, // false -> [25..1000] + Custom, true -> [1..5] + Custom
    image: `images/${imageFile}`,
    optionGroups,
    tierPrices, // Optional exact total prices map, e.g. { 1: 50.57, 2: 87.68 }
  }
}

const PRODUCTS = [
  /* ------------------------------------------------------------------------
     1. PRINT AND STATIONERY (11 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'business-cards',
    'print-stationery',
    'badge',
    'Business cards',
    'Premium 450gsm silk or 350gsm uncoated, square or rounded, plain or folded.',
    0.5,
    false,
    'business-card.png',
    [
      {
        label: 'Stock',
        options: ['450gsm silk (premium)', '350gsm uncoated|0.94'],
      },
      { label: 'Format', options: ['Standard', 'Folded (uncoated only)|1.45'] },
      { label: 'Corners', options: ['Square', 'Rounded|1.10'] },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
    {
      50: 24.99,
      100: 26.99,
      250: 33.99,
      500: 45.99,
      1000: 58.99,
      1500: 69.99,
      2000: 84.99,
      2500: 98.99,
      5000: 173.99,
      10000: 340.99,
    },
  ),

  makeProduct(
    'flyers',
    'print-stationery',
    'description',
    'Flyers',
    'Crisp promotional flyers from A7 to A3, DL, slim and square with optional perforation.',
    1.04,
    false,
    'flyers.png',
    [
      { label: 'Size', options: SIZES },
      { label: 'Stock', options: STOCKS },
      { label: 'Sides', options: SIDES },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
      {
        label: 'Perforation',
        options: ['None', 'Centre perforation|1.12', 'Ticket perforation|1.16'],
      },
    ],
    {
      25: 25.99,
    },
  ),

  makeProduct(
    'folded-leaflets',
    'print-stationery',
    'auto_stories',
    'Folded leaflets',
    'Precision-creased brochures in half, C, Z, cross, roll and concertina folds.',
    1.4,
    false,
    'folded-leaflets.png',
    [
      {
        label: 'Fold type',
        options: [
          'Half fold',
          'C-fold|1.08',
          'Z-fold|1.08',
          'Cross fold|1.18',
          'Roll fold|1.15',
          'Concertina fold|1.20',
        ],
      },
      {
        label: 'Size',
        options: [
          'A4 folded to A5',
          'A3 folded to A4|1.42',
          'A4 folded to DL|1.05',
          'Square folded|1.12',
        ],
      },
      { label: 'Stock', options: STOCKS },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
    {
      25: 34.99,
    },
  ),

  makeProduct(
    'books',
    'print-stationery',
    'menu_book',
    'Books',
    'Multi-page lookbooks, catalogues and programmes in stapled, wiro or perfect bound finishes.',
    3.4,
    false,
    'books.png',
    [
      {
        label: 'Binding',
        options: [
          'Stapled (saddle-stitched)',
          'Wiro bound|1.28',
          'Perfect bound|1.42',
        ],
      },
      { label: 'Size', options: ['A5', 'A4|1.35', 'Square (210mm)|1.30'] },
      {
        label: 'Page count',
        options: [
          '16 pages',
          '24 pages|1.22',
          '36 pages|1.45',
          '48 pages|1.68',
        ],
      },
      {
        label: 'Inner stock',
        options: ['130gsm silk', '170gsm silk|1.12', '120gsm uncoated|1.08'],
      },
      {
        label: 'Cover stock',
        options: ['300gsm silk', '350gsm silk|1.10', '350gsm uncoated|1.12'],
      },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
  ),

  makeProduct(
    'business-stationery',
    'print-stationery',
    'article',
    'Business stationery',
    'Everyday studio essentials printed on tactile uncoated and heavyweight boards.',
    0.49,
    false,
    'letterhead-stock.png',
    [
      {
        label: 'Item type',
        options: [
          'Letterheads (A4)',
          'Compliment slips (DL)|0.72',
          'Correspondence cards (A6)|0.88',
          'Bookmarks (52x210mm)|0.65',
        ],
      },
      {
        label: 'Stock',
        options: [
          '120gsm uncoated',
          '160gsm luxury laid|1.24',
          '350gsm uncoated board|1.32',
        ],
      },
      { label: 'Sides', options: SIDES },
    ],
    {
      100: 48.99,
      200: 53.99,
      250: 55.99,
      500: 69.99,
      1000: 97.99,
    },
  ),

  makeProduct(
    'cards-and-invites',
    'print-stationery',
    'mail',
    'Cards and invites',
    'Bespoke greeting cards, event invitations and thick postcards with matching envelopes.',
    1.36,
    false,
    'cards-invitation-stock.png',
    [
      {
        label: 'Format',
        options: [
          'Greetings card (folded)',
          'Flat invitation|0.82',
          'Postcard|0.76',
        ],
      },
      {
        label: 'Size',
        options: ['A6', 'A5|1.25', '5x7 inch|1.18', 'Square (148mm)|1.15'],
      },
      {
        label: 'Stock',
        options: [
          '350gsm silk',
          '350gsm uncoated|1.06',
          '400gsm textured board|1.22',
        ],
      },
      { label: 'Envelopes', options: ENVELOPES },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
    {
      25: 33.99,
      50: 36.99,
      100: 40.99,
      200: 44.99,
      250: 47.99,
      300: 49.99,
    },
  ),

  makeProduct(
    'diaries-and-calendars',
    'print-stationery',
    'calendar_month',
    'Diaries and calendars',
    'Branded desk calendars, wiro wall calendars, drilled single-sheet calendars and diaries.',
    4.2,
    false,
    'desk-calendar.png',
    [
      {
        label: 'Style',
        options: [
          'Desk easel calendar',
          'Wiro wall calendar|1.25',
          'Drilled wall calendar|0.88',
          'Wall planner (A2)|1.15',
          'Hardback A5 diary|1.85',
        ],
      },
      {
        label: 'Stock',
        options: ['170gsm silk', '250gsm silk|1.16', '150gsm uncoated|1.08'],
      },
      { label: 'Cover finish', options: LAMINATION },
    ],
    {
      1: 21.99,
      2: 24.99,
      3: 27.99,
      4: 30.99,
      5: 32.99,
      10: 41.99,
    },
  ),

  makeProduct(
    'notebooks-desk-pads',
    'print-stationery',
    'edit_note',
    'Notebooks, desk pads and notepads',
    'Glued tear-off notepads, A3/A2 desk pads and wiro notebooks for studios and events.',
    3.72,
    false,
    'Notebooks-Notepad.png',
    [
      {
        label: 'Product type',
        options: [
          'Glued notepad (50 sheets)',
          'Desk pad (50 sheets)|1.45',
          'Wiro notebook (100 pages)|1.65',
        ],
      },
      {
        label: 'Size',
        options: ['A5', 'A4|1.35', 'A3 (desk pad)|1.75', 'DL|0.85'],
      },
      {
        label: 'Inner paper',
        options: ['90gsm uncoated', '100gsm recycled uncoated|1.08'],
      },
    ],
    {
      10: 74.99,
      25: 92.99,
      50: 111.99,
      100: 186.99,
      200: 303.99,
    },
  ),

  makeProduct(
    'presentation-folders',
    'print-stationery',
    'folder',
    'Presentation folders',
    'Heavyweight 400gsm folders with business card slots, glued or interlocking construction.',
    4.52,
    false,
    'presentation-folder.png',
    [
      { label: 'Construction', options: ['Interlocking', 'Glued pocket|1.18'] },
      { label: 'Size', options: ['Oversized A4', 'Oversized A5|0.86'] },
      {
        label: 'Spine capacity',
        options: [
          'Flat (no spine)',
          '5mm capacity spine|1.12',
          '10mm capacity spine|1.18',
        ],
      },
      { label: 'Lamination', options: LAMINATION },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
    {
      25: 112.99,
      50: 126.99,
      100: 154.99,
      200: 196.99,
      300: 243.99,
    },
  ),

  makeProduct(
    'stickers-and-labels',
    'print-stationery',
    'sell',
    'Stickers and labels',
    'Kiss-cut sticker sheets or roll labels in custom shapes, paper or waterproof vinyl.',
    0.72,
    false,
    'sticker-labels.png',
    [
      {
        label: 'Supply format',
        options: ['Sticker sheets', 'Labels on reels|1.15'],
      },
      {
        label: 'Shape',
        options: [
          'Circle',
          'Square / rectangle|1.00',
          'Oval|1.04',
          'Custom die-cut shape|1.18',
        ],
      },
      {
        label: 'Stock',
        options: [
          'Gloss paper',
          'Uncoated matt paper|1.05',
          'Waterproof white vinyl|1.28',
          'Clear polypropylene|1.32',
        ],
      },
      { label: 'Lamination', options: LAMINATION },
    ],
    {
      25: 17.99,
      50: 19.99,
      100: 21.99,
      250: 42.99,
      500: 58.99,
    },
  ),

  makeProduct(
    'window-stickers-clings',
    'print-stationery',
    'window',
    'Window stickers and clings',
    'Static window clings and self-adhesive storefront vinyl decals, inside or outside glass.',
    5.5,
    false,
    'Window stickers and clings.png',
    [
      {
        label: 'Material',
        options: [
          'Static window cling',
          'Low-tack self-adhesive vinyl|1.10',
          'White-backed clear vinyl|1.22',
        ],
      },
      {
        label: 'Application',
        options: [
          'Inside glass (face adhesive)',
          'Outside glass (back adhesive)|1.00',
        ],
      },
      {
        label: 'Size',
        options: ['A5', 'A4|1.38', 'A3|1.85', 'Circle (200mm)|1.25'],
      },
    ],
    {
      1: 54.99,
      2: 56.99,
      3: 60.99,
      4: 64.99,
      5: 66.99,
      10: 77.99,
    },
  ),

  /* ------------------------------------------------------------------------
     2. BANNERS AND SIGNS (7 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'outdoor-banners',
    'banners-signs',
    'flag',
    'Outdoor banners',
    'Durable, tear-resistant weatherproof banners hemmed and finished with eyelets for secure outdoor installation.',
    50.57,
    true,
    'Outdoor_Banners3.png',
    [
      {
        label: 'Finished Size',
        options: ['1m x 2m', '2m x 3m|2.10', '3m x 4m|3.65'],
      },
      {
        label: 'Printed Sides',
        options: ['Single Sided', 'Double Sided|1.45'],
      },
      {
        label: 'Stock',
        options: ['440gsm Banner PVC', '370gsm Wind-Mesh|1.14'],
      },
      {
        label: 'Hem & Eyelet Options',
        options: [
          'Hemmed & Spaced Eyelets',
          'Hemmed & Eyelets Corner Only',
          'Hemmed & Eyelets - Long Edge Only',
          'Hemmed & Eyelets Corner Only - Long Edge Only',
          'Hemmed Only',
        ],
      },
    ],
    // Exact 1 Working Day supplier prices for 1m x 2m Single Sided 440gsm Banner PVC:
    // Qty 1 = £50.57, Qty 2 = £87.68 (+£37.11 per additional banner)
    {
      1: 50.57,
      2: 87.68,
    },
  ),

  makeProduct(
    'posters',
    'banners-signs',
    'image',
    'Posters',
    'High-definition indoor, waterproof outdoor and illuminated lightbox posters.',
    16.99,
    true,
    'posters.png',
    [
      {
        label: 'Type',
        options: [
          '170gsm silk paper',
          'Waterproof PVC poster|1.35',
          'Large format heavy bond|1.20',
          'Backlit lightbox film|1.55',
        ],
      },
      {
        label: 'Size',
        options: ['A2', 'A1|1.40', 'A0|1.95', 'B1 (700x1000mm)|1.65'],
      },
    ],
    {
      1: 16.99,
      2: 18.99,
      3: 20.99,
      4: 22.99,
      5: 24.99,
      6: 26.99,
    },
  ),

  makeProduct(
    'roller-banners',
    'banners-signs',
    'view_column',
    'Roller banners',
    'Retractable pull-up banner stands complete with anti-curl graphic and padded carry case.',
    61.99,
    true,
    'roller-banner.png',
    [
      {
        label: 'Model',
        options: [
          'Standard (850mm)',
          'Premium weighted base (850mm)|1.38',
          'Wide banner (1200mm)|1.52',
          'Double-sided (850mm)|1.75',
        ],
      },
      {
        label: 'Graphic film',
        options: ['Grey-back stay-flat PVC', 'Anti-glare textured film|1.14'],
      },
    ],
    {
      1: 61.99,
      2: 122.99,
      3: 184.99,
      4: 244.99,
    },
  ),

  makeProduct(
    'desktop-roller-banners',
    'banners-signs',
    'tablet_mac',
    'Desktop roller banners',
    'Compact counter-top retractable displays for reception desks, trade counters and pop-ups.',
    42.99,
    true,
    'Desktop Roller Banners.png',
    [
      { label: 'Size', options: ['A4 desktop stand', 'A3 desktop stand|1.28'] },
      { label: 'Finish', options: ['Matt anti-glare', 'Satin silk|1.00'] },
    ],
    {
      1: 42.99,
      2: 83.99,
      3: 124.99,
      4: 165.99,
      5: 205.99,
      6: 245.99,
    },
  ),

  makeProduct(
    'magnetic-signs',
    'banners-signs',
    'directions_car',
    'Magnetic signs',
    '0.85mm vehicle-grade magnetic panels for removable van and car door branding.',
    41.99,
    true,
    'magnetic-sign.png',
    [
      {
        label: 'Size',
        options: ['400mm x 300mm', '600mm x 300mm|1.35', '600mm x 400mm|1.60'],
      },
      {
        label: 'Lamination',
        options: ['Matt UV protective', 'Gloss UV protective|1.00'],
      },
    ],
    {
      1: 41.99,
      2: 45.99,
      3: 50.99,
      4: 55.99,
      5: 60.99,
      6: 65.99,
    },
  ),

  makeProduct(
    'signage',
    'banners-signs',
    'signpost',
    'Signage',
    'Direct-to-board UV printed rigid panels for site boards, exhibitions and permanent fascia.',
    33.99,
    true,
    'signage.png',
    [
      {
        label: 'Board substrate',
        options: [
          '4mm Correx fluted',
          '3mm Display board|1.18',
          '5mm Foamex PVC|1.32',
          '3mm Aluminium composite (Dibond)|1.68',
        ],
      },
      {
        label: 'Size',
        options: ['A2', 'A1|1.42', 'A0|1.98', '1220mm x 810mm|1.85'],
      },
      {
        label: 'Drilling',
        options: ['Undrilled', '4 corner drill holes|1.08'],
      },
    ],
    {
      1: 33.99,
      2: 35.99,
      3: 37.99,
    },
  ),

  makeProduct(
    'selfie-frames',
    'banners-signs',
    'photo_camera',
    'Selfie frames',
    'Rigid cut-out social media photo frames printed on sturdy 5mm Foamex board.',
    37.99,
    true,
    'Selfie Frames.png',
    [
      {
        label: 'Size',
        options: ['A1 (594 x 841mm)', 'A0 (841 x 1189mm)|1.45'],
      },
      {
        label: 'Lamination',
        options: ['Matt anti-glare (recommended)', 'Gloss|1.00'],
      },
    ],
    {
      1: 37.99,
      2: 46.99,
      3: 56.99,
      4: 66.99,
      5: 76.99,
      6: 87.99,
    },
  ),

  /* ------------------------------------------------------------------------
     3. EVENTS AND DISPLAYS (5 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'stretch-fabric-displays',
    'events-displays',
    'curtains',
    'Stretch fabric displays',
    'Tensioned zip-up dye-sublimated fabric walls on lightweight tubular aluminium frames.',
    210.0,
    true,
    'stretch fabric display.png',
    [
      { label: 'Shape', options: ['Straight frame', 'Curved frame|1.10'] },
      {
        label: 'Width',
        options: [
          '1m wide',
          '2m wide|1.45',
          '3m wide|1.85',
          '4m wide|2.30',
          '5m wide|2.75',
        ],
      },
      {
        label: 'Print sides',
        options: ['Single-sided print', 'Double-sided print|1.28'],
      },
    ],
  ),

  makeProduct(
    'stretch-fabric-tube-banners',
    'events-displays',
    'view_carousel',
    'Stretch fabric tube banners',
    'Slim vertical pillowcase fabric towers with weighted steel baseplates.',
    233.99,
    true,
    'stretch-fabric-tube-banner.png',
    [
      {
        label: 'Width',
        options: ['600mm wide', '900mm wide|1.22', '1200mm wide|1.45'],
      },
      {
        label: 'Print sides',
        options: ['Double-sided graphic', 'Single-sided graphic|0.88'],
      },
    ],
    {
      1: 233.99,
      2: 466.99,
      3: 699.99,
      4: 933.99,
    },
  ),

  makeProduct(
    'led-fabric-lightboxes',
    'events-displays',
    'light_mode',
    'LED fabric lightboxes',
    'Freestanding backlit SEG silicone-edge fabric displays with bright edge-lit LEDs.',
    441.99,
    true,
    'LED Fabric Lightboxes.png',
    [
      {
        label: 'Specification',
        options: [
          'Standard freestanding (1000x2000mm)',
          'Premium wide modular (2000x2000mm)|1.65',
        ],
      },
      {
        label: 'Illumination',
        options: ['Double-sided LED', 'Single-sided LED|0.85'],
      },
    ],
    {
      1: 441.99,
      2: 883.99,
      3: 1324.99,
      4: 1766.99,
      5: 2207.99,
    },
  ),

  makeProduct(
    'feather-teardrop-flags',
    'events-displays',
    'tour',
    'Feather and teardrop flags',
    'Outdoor flag poles with weather-resistant knitted polyester flags and base options.',
    78.0,
    true,
    'flags.png',
    [
      {
        label: 'Shape & height',
        options: [
          'Feather Small (2.4m)',
          'Feather Medium (3.4m)|1.22',
          'Feather Large (4.5m)|1.45',
          'Teardrop Small (2.2m)|1.02',
          'Teardrop Medium (3.0m)|1.24',
        ],
      },
      {
        label: 'Base option',
        options: [
          'Ground spike',
          'Cross base + water bag|1.18',
          'Heavy steel plate|1.32',
        ],
      },
    ],
  ),

  makeProduct(
    'a-frames',
    'events-displays',
    'easel',
    'A-frames',
    'Double-sided pavement snap frames with anti-glare poster covers for high-street footfall.',
    89.0,
    true,
    'a-frame-06.png',
    [
      {
        label: 'Size',
        options: ['A2 pavement A-frame', 'A1 pavement A-frame|1.26'],
      },
      {
        label: 'Frame finish',
        options: ['Anodised silver', 'Matt black powder-coated|1.10'],
      },
    ],
  ),

  /* ------------------------------------------------------------------------
     4. OUTDOOR AND BARRIERS (4 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'bollard-covers',
    'outdoor-barriers',
    'pillar',
    'Bollard covers',
    'Three-sided fluted Correx sleeves that slip neatly over standard street bollards.',
    19.0,
    true,
    'bollard-covers-01.png',
    [
      {
        label: 'Profile',
        options: ['Triangular 3-sided sleeve', 'Square 4-sided sleeve|1.16'],
      },
      { label: 'Height', options: ['1000mm standard', '1200mm tall|1.15'] },
    ],
  ),

  makeProduct(
    'cafe-barriers',
    'outdoor-barriers',
    'deck',
    'Café barriers',
    'Heavyweight stainless steel posts, crossbars and custom-printed outdoor banners.',
    145.0,
    true,
    'cafe-barriers-03.png',
    [
      {
        label: 'Kit option',
        options: [
          'Banner graphic only (1500mm)',
          'Full 1.5m kit (2 posts + banner)|1.85',
          'Full 2.0m kit (2 posts + banner)|2.05',
        ],
      },
      {
        label: 'Banner material',
        options: ['510gsm blockout PVC', 'Textured canvas weave|1.18'],
      },
    ],
  ),

  makeProduct(
    'crowd-barrier-covers',
    'outdoor-barriers',
    'fence',
    'Crowd barrier covers',
    'Custom-fitted jackets for standard 2.3m steel pedestrian crowd control barriers.',
    42.0,
    true,
    'Crowd Barrier Covers.png',
    [
      {
        label: 'Coverage',
        options: [
          'Single-sided front cover',
          'Double-sided wrap-over jacket|1.48',
        ],
      },
      {
        label: 'Material',
        options: [
          '440gsm solid PVC',
          '370gsm air-mesh|1.10',
          '210gsm display polyester|1.16',
        ],
      },
    ],
  ),

  makeProduct(
    'heras-fence-covers',
    'outdoor-barriers',
    'grid_on',
    'Heras fence covers',
    'Full-panel 3.4m x 1.78m perimeter branding wraps for construction sites and festivals.',
    56.0,
    true,
    'heras-fence-covers-02.png',
    [
      {
        label: 'Material',
        options: [
          '370gsm wind-permeable mesh',
          '440gsm solid PVC|1.08',
          '115gsm knitted flag mesh|1.14',
        ],
      },
      {
        label: 'Fixing',
        options: ['Eyelets every 500mm', 'Eyelets + heavy cable ties|1.06'],
      },
    ],
  ),

  /* ------------------------------------------------------------------------
     5. PACKAGING AND GIFTING (3 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'paper-bags',
    'packaging-gifting',
    'shopping_bag',
    'Paper bags',
    'Branded retail carrier bags with twisted kraft handles or luxury rope handles.',
    0.74,
    false,
    'white-and-kraft-paper-bags-02.png',
    [
      {
        label: 'Style',
        options: [
          'Twisted handle kraft bag',
          'Luxury laminated rope-handle bag|1.55',
        ],
      },
      {
        label: 'Size',
        options: [
          'Small (180x80x220mm)',
          'Medium (250x110x310mm)|1.24',
          'Large (320x120x410mm)|1.48',
        ],
      },
      { label: 'Print sides', options: ['Front & back', 'Front only|0.88'] },
    ],
    {
      50: 36.99,
      100: 72.99,
      150: 105.99,
      200: 140.99,
      250: 176.99,
      300: 211.99,
    },
  ),

  makeProduct(
    'gifting',
    'packaging-gifting',
    'redeem',
    'Gifting',
    'Bespoke swing tags with drilled holes and custom-printed luxury wrapping paper sheets.',
    1.28,
    false,
    'Gifting.png',
    [
      {
        label: 'Product',
        options: [
          'Swing gift tags (55x85mm)',
          'Wrapping paper sheets (500x700mm)|1.65',
        ],
      },
      {
        label: 'Stock',
        options: [
          '350gsm uncoated',
          '400gsm silk|1.12',
          '100gsm uncoated wrap paper|1.00',
        ],
      },
      { label: 'Embellishment', options: EMBELLISHMENT },
    ],
    {
      25: 31.99,
      50: 37.99,
      100: 41.99,
      250: 43.99,
      500: 55.99,
      1000: 58.99,
    },
  ),

  makeProduct(
    'table-top-pos',
    'packaging-gifting',
    'restaurant_menu',
    'Table top POS',
    'Counter-top strut cards, interlocking tent cards and triangular table talkers.',
    2.8,
    false,
    'Table-tops.png',
    [
      {
        label: 'Format',
        options: [
          'Triangular table talker',
          'Strut card (with easel back)|1.18',
          'Tent card (creased)|0.94',
        ],
      },
      {
        label: 'Size',
        options: ['DL (99x210mm)', 'A5|1.15', 'A4 (strut card)|1.42'],
      },
      { label: 'Lamination', options: LAMINATION },
    ],
    {
      25: 69.99,
      50: 73.99,
      100: 75.99,
      200: 84.99,
      250: 90.99,
      300: 96.99,
    },
  ),

  /* ------------------------------------------------------------------------
     6. PROMOTIONAL MERCH (2 products)
     ------------------------------------------------------------------------ */
  makeProduct(
    'branded-pens',
    'promotional-merch',
    'edit',
    'Branded business pens',
    'Contour ballpoint pens with white sculptured barrel, soft rubber grip and barrel logo print.',
    0.76,
    false,
    'pens.png',
    [
      {
        label: 'Pen style',
        options: ['Contour Pen — Coloured Grip'],
      },
      {
        label: 'Grip colour',
        options: [
          'White',
          'Black',
          'Red',
          'Blue',
          'Yellow',
          'Green',
          'Orange',
          'Purple',
        ],
      },
      {
        label: 'Print & turnaround',
        options: [
          'Single sided (3-4 working days)',
          'Single sided (1 working day express)|1.10',
        ],
      },
    ],
    {
      25: 18.99,
      50: 30.99,
      100: 54.99,
      250: 122.99,
      500: 210.99,
    },
  ),

  makeProduct(
    'custom-mugs',
    'promotional-merch',
    'coffee',
    'Printed branded mugs',
    '11oz white ceramic Durham mugs with vibrant full-colour dishwasher-safe sublimation.',
    10.99,
    true,
    'mugs.png',
    [
      {
        label: 'Mug type',
        options: ['11oz White Ceramic Durham Mug'],
      },
      {
        label: 'Print area',
        options: ['Front & back only', 'Full wrap|1.12'],
      },
      {
        label: 'Turnaround',
        options: [
          '3-4 working days',
          '1 working day|1.10',
          'Same day express|1.35',
        ],
      },
    ],
    {
      1: 10.99,
      5: 32.99,
      10: 62.99,
      15: 93.99,
      20: 124.99,
      25: 155.99,
    },
  ),
]

/* ==========================================================================
   OPTIONAL BRIDGE TO data/catalog.json & window.MuselyPricing
   Keeps SITE, CATEGORIES, and PRODUCTS 100% synchronous while attaching
   extended catalog metadata when js/pricing-loader.js is present.
   ========================================================================== */
;(function (global) {
  'use strict'

  const SLUG_TO_PRODUCT_ID = {
    'business-cards': 'business-cards',
    flyers: 'flyers',
    'folded-leaflets': 'folded-leaflets',
    'booklets-brochures': 'books',
    letterheads: 'business-stationery',
    'compliment-slips': 'business-stationery',
    'correspondence-cards': 'business-stationery',
    bookmarks: 'business-stationery',
    'postcards-greeting-cards': 'cards-and-invites',
    invitations: 'cards-and-invites',
    'calendars-diaries': 'diaries-and-calendars',
    notepads: 'notebooks-desk-pads',
    'presentation-folders': 'presentation-folders',
    'stickers-labels': 'stickers-and-labels',
    'window-graphics': 'window-stickers-clings',
    'pvc-banners': 'outdoor-banners',
    posters: 'posters',
    'roller-banners': 'roller-banners',
    'magnetic-signs': 'magnetic-signs',
    'aluminium-composite-signs': 'signage',
    'correx-signs': 'signage',
    'foamex-boards': 'signage',
    'display-boards': 'signage',
    'custom-shape-signs': 'signage',
    'selfie-frames': 'selfie-frames',
    'led-fabric-lightboxes': 'led-fabric-lightboxes',
    'paper-bags': 'paper-bags',
    'gift-tags': 'gifting',
    'wrapping-paper': 'gifting',
    'table-talkers': 'table-top-pos',
    'strut-cards': 'table-top-pos',
    'tent-cards': 'table-top-pos',
    'branded-pens': 'branded-pens',
    'custom-mugs': 'custom-mugs',
  }

  global.MUSELY_STORE_DATA = {
    SITE,
    CATEGORIES,
    PRODUCTS,
    SLUG_TO_PRODUCT_ID,
    catalog: null,
    productsBySlug: {},
  }

  async function syncCatalogBridge() {
    if (!global.MuselyPricing) return
    try {
      const catalog = await global.MuselyPricing.getCatalog('.')
      global.MUSELY_STORE_DATA.catalog = catalog

      for (const entry of catalog.products || []) {
        const targetId = SLUG_TO_PRODUCT_ID[entry.slug]
        if (!targetId) continue
        const prod = PRODUCTS.find(function (p) {
          return p.id === targetId
        })
        if (prod) {
          prod.catalogSlug = entry.slug
          prod.turnaround = entry.turnaround || prod.turnaround
        }
      }

      document.dispatchEvent(
        new CustomEvent('musely:catalog-loaded', {
          detail: global.MUSELY_STORE_DATA,
        }),
      )
    } catch (err) {
      // Safe no-op when opened via file:// without HTTP server; inline PRODUCTS still work
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncCatalogBridge)
    } else {
      syncCatalogBridge()
    }
  }
})(typeof window !== 'undefined' ? window : globalThis)
