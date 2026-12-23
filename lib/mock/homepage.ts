import type {
  HomeCategory,
  HomeCreator,
  HomeProduct,
  HomeReview,
  HomepageData,
} from "@/types/homepage"

/**
 * Dummy homepage content for the UI phase.
 *
 * Field names and money semantics mirror the planned MongoDB/API shapes
 * (integer poisha, snapshot-style product summaries) so each section can be
 * switched from mock data to server data without changing its components.
 * Replace `getHomepageData()` with API calls once homepage endpoints exist.
 */

const sellers = {
  studioKotha: {
    _id: "usr_studio_kotha",
    slug: "studio-kotha",
    storeName: "Studio Kotha",
    avatarUrl: "/images/creators/studio-kotha.jpg",
  },
  pixelAndPencil: {
    _id: "usr_pixel_and_pencil",
    slug: "pixel-and-pencil",
    storeName: "Pixel & Pencil",
    avatarUrl: "/images/creators/pixel-pencil.jpg",
  },
  renderRoom: {
    _id: "usr_render_room",
    slug: "render-room",
    storeName: "Render Room",
    avatarUrl: "/images/creators/render-room.jpg",
  },
  tasniaWorks: {
    _id: "usr_tasnia_works",
    slug: "tasnia-works",
    storeName: "Tasnia Works",
    avatarUrl: "/images/creators/tasnia-works.jpg",
  },
  typecha: {
    _id: "usr_typecha",
    slug: "typecha",
    storeName: "Typecha",
    avatarUrl: "/images/creators/typecha.jpg",
  },
  byteBazaar: {
    _id: "usr_byte_bazaar",
    slug: "byte-bazaar",
    storeName: "Byte Bazaar",
    avatarUrl: "/images/creators/byte-bazaar.jpg",
  },
  soundfolio: {
    _id: "usr_soundfolio",
    slug: "soundfolio",
    storeName: "Soundfolio",
    avatarUrl: "/images/creators/soundfolio.jpg",
  },
} as const

const categories: HomeCategory[] = [
  {
    _id: "cat_ui_kits",
    name: "UI Kits & Templates",
    slug: "ui-kits",
    description: "Dashboards, landing pages, and polished app interfaces.",
    productCount: 248,
    icon: "layout",
    tone: "violet",
  },
  {
    _id: "cat_icons",
    name: "Icons & Graphics",
    slug: "icons",
    description: "Vector sets, illustrations, and ready-to-use design assets.",
    productCount: 176,
    icon: "shapes",
    tone: "lime",
  },
  {
    _id: "cat_3d_assets",
    name: "3D Assets",
    slug: "3d-assets",
    description: "Models, renders, and dimensional shapes for bold visuals.",
    productCount: 92,
    icon: "box",
    tone: "coral",
  },
  {
    _id: "cat_fonts",
    name: "Fonts & Typography",
    slug: "fonts",
    description: "Display type, scripts, and complete families.",
    productCount: 64,
    icon: "type",
    tone: "sky",
  },
  {
    _id: "cat_mockups",
    name: "Mockups",
    slug: "mockups",
    description: "Device and brand scenes ready for your next case study.",
    productCount: 118,
    icon: "devices",
    tone: "rose",
  },
  {
    _id: "cat_productivity",
    name: "Productivity",
    slug: "productivity",
    description: "Notion systems, planners, and spreadsheets that stick.",
    productCount: 134,
    icon: "notes",
    tone: "amber",
  },
  {
    _id: "cat_code_plugins",
    name: "Code & Plugins",
    slug: "code-plugins",
    description: "Starter kits, components, and tools for developers.",
    productCount: 87,
    icon: "code",
    tone: "mint",
  },
  {
    _id: "cat_audio_video",
    name: "Audio & Video",
    slug: "audio-video",
    description: "Sound packs, presets, and motion templates.",
    productCount: 59,
    icon: "media",
    tone: "indigo",
  },
]

const productCatalog: HomeProduct[] = [
  {
    _id: "prd_nova_dashboard_ui_kit",
    slug: "nova-dashboard-ui-kit",
    name: "Nova Dashboard UI Kit",
    shortDescription:
      "A modular Figma dashboard kit with components, charts, and light and dark themes.",
    category: {
      _id: "cat_ui_kits",
      name: "UI Kits & Templates",
      slug: "ui-kits",
    },
    seller: sellers.studioKotha,
    thumbnailUrl: "/images/products/ui-dashboard.jpg",
    regularPrice: 320000,
    discountPrice: 249000,
    effectivePrice: 249000,
    currency: "BDT",
    fileType: "FIG",
    fileSizeBytes: 50331648,
    tags: ["dashboard", "figma", "saas", "admin"],
    software: ["Figma"],
    assetType: "UI Kit",
    ratingSummary: { average: 4.9, count: 184 },
    salesCount: 840,
    status: "approved",
    createdAt: "2026-11-18T10:00:00.000Z",
  },
  {
    _id: "prd_mintnote_productivity_os",
    slug: "mintnote-productivity-os",
    name: "Mintnote Productivity OS",
    shortDescription:
      "A calm Notion workspace for planning projects, clients, and weekly reviews.",
    category: {
      _id: "cat_productivity",
      name: "Productivity",
      slug: "productivity",
    },
    seller: sellers.tasniaWorks,
    thumbnailUrl: "/images/products/notion-template.jpg",
    regularPrice: 99000,
    discountPrice: 69000,
    effectivePrice: 69000,
    currency: "BDT",
    fileType: "PDF",
    fileSizeBytes: 18874368,
    tags: ["notion", "planner", "productivity", "freelance"],
    software: ["Notion"],
    assetType: "Notion Template",
    ratingSummary: { average: 4.7, count: 121 },
    salesCount: 720,
    status: "approved",
    createdAt: "2026-10-29T10:00:00.000Z",
  },
  {
    _id: "prd_editorial_display_font_duo",
    slug: "editorial-display-font-duo",
    name: "Editorial Display Font Duo",
    shortDescription:
      "A confident display sans paired with a sharp italic for covers and campaigns.",
    category: {
      _id: "cat_fonts",
      name: "Fonts & Typography",
      slug: "fonts",
    },
    seller: sellers.typecha,
    thumbnailUrl: "/images/products/display-font.jpg",
    regularPrice: 120000,
    discountPrice: null,
    effectivePrice: 120000,
    currency: "BDT",
    fileType: "OTF",
    fileSizeBytes: 6291456,
    tags: ["font", "display", "editorial", "type"],
    software: ["Figma", "Adobe Illustrator"],
    assetType: "Font Family",
    ratingSummary: { average: 4.8, count: 54 },
    salesCount: 510,
    status: "approved",
    createdAt: "2026-11-12T10:00:00.000Z",
  },
  {
    _id: "prd_launchpad_landing_templates",
    slug: "launchpad-landing-templates",
    name: "Launchpad Landing Templates",
    shortDescription:
      "Twelve conversion-focused landing page layouts for SaaS and product launches.",
    category: {
      _id: "cat_ui_kits",
      name: "UI Kits & Templates",
      slug: "ui-kits",
    },
    seller: sellers.studioKotha,
    thumbnailUrl: "/images/products/landing-templates.jpg",
    regularPrice: 280000,
    discountPrice: 199000,
    effectivePrice: 199000,
    currency: "BDT",
    fileType: "FIG",
    fileSizeBytes: 65011712,
    tags: ["landing", "template", "figma", "startup"],
    software: ["Figma"],
    assetType: "Landing Template",
    ratingSummary: { average: 4.8, count: 88 },
    salesCount: 640,
    status: "approved",
    createdAt: "2026-12-03T10:00:00.000Z",
  },
  {
    _id: "prd_mono_device_mockup_pack",
    slug: "mono-device-mockup-pack",
    name: "Mono Device Mockup Pack",
    shortDescription:
      "Clean phone and desktop mockups with smart layers for fast, realistic previews.",
    category: {
      _id: "cat_mockups",
      name: "Mockups",
      slug: "mockups",
    },
    seller: sellers.renderRoom,
    thumbnailUrl: "/images/products/mockup-pack.jpg",
    regularPrice: 180000,
    discountPrice: 145000,
    effectivePrice: 145000,
    currency: "BDT",
    fileType: "PSD",
    fileSizeBytes: 241172480,
    tags: ["mockup", "device", "presentation", "app"],
    software: ["Adobe Photoshop"],
    assetType: "Mockup Pack",
    ratingSummary: { average: 4.9, count: 67 },
    salesCount: 760,
    status: "approved",
    createdAt: "2026-11-27T10:00:00.000Z",
  },
  {
    _id: "prd_loopwave_audio_toolkit",
    slug: "loopwave-audio-toolkit",
    name: "Loopwave Audio Toolkit",
    shortDescription:
      "Royalty-free loops, textures, and mix presets for podcasts and product videos.",
    category: {
      _id: "cat_audio_video",
      name: "Audio & Video",
      slug: "audio-video",
    },
    seller: sellers.soundfolio,
    thumbnailUrl: "/images/products/audio-toolkit.jpg",
    regularPrice: 135000,
    discountPrice: null,
    effectivePrice: 135000,
    currency: "BDT",
    fileType: "WAV",
    fileSizeBytes: 734003200,
    tags: ["audio", "loops", "podcast", "sound design"],
    software: ["Ableton Live", "Logic Pro"],
    assetType: "Audio Pack",
    ratingSummary: { average: 4.7, count: 38 },
    salesCount: 430,
    status: "approved",
    createdAt: "2026-11-06T10:00:00.000Z",
  },
  {
    _id: "prd_glyphflow_icon_library",
    slug: "glyphflow-icon-library",
    name: "Glyphflow Icon Library",
    shortDescription:
      "1,200 consistent SVG icons across 48 categories, ready for web and product UI.",
    category: {
      _id: "cat_icons",
      name: "Icons & Graphics",
      slug: "icons",
    },
    seller: sellers.pixelAndPencil,
    thumbnailUrl: "/images/products/icon-library.jpg",
    regularPrice: 120000,
    discountPrice: 89000,
    effectivePrice: 89000,
    currency: "BDT",
    fileType: "SVG",
    fileSizeBytes: 12582912,
    tags: ["icons", "vector", "ui", "svg"],
    software: ["Figma", "Adobe Illustrator"],
    assetType: "Icon Pack",
    ratingSummary: { average: 4.9, count: 212 },
    salesCount: 1480,
    status: "approved",
    createdAt: "2026-11-02T10:00:00.000Z",
  },
  {
    _id: "prd_orbit_3d_shape_pack",
    slug: "orbit-3d-shape-pack",
    name: "Orbit 3D Shape Pack",
    shortDescription:
      "Sixty abstract 3D shapes with editable source files and ready-to-use renders.",
    category: {
      _id: "cat_3d_assets",
      name: "3D Assets",
      slug: "3d-assets",
    },
    seller: sellers.renderRoom,
    thumbnailUrl: "/images/products/3d-shapes.jpg",
    regularPrice: 175000,
    discountPrice: null,
    effectivePrice: 175000,
    currency: "BDT",
    fileType: "BLEND",
    fileSizeBytes: 335544320,
    tags: ["3d", "abstract", "render", "blender"],
    software: ["Blender", "Cinema 4D"],
    assetType: "3D Pack",
    ratingSummary: { average: 4.8, count: 143 },
    salesCount: 1310,
    status: "approved",
    createdAt: "2026-11-25T10:00:00.000Z",
  },
  {
    _id: "prd_saas_starter_code_kit",
    slug: "saas-starter-code-kit",
    name: "SaaS Starter Code Kit",
    shortDescription:
      "A typed Next.js starter with auth-ready routes, billing stubs, and clean docs.",
    category: {
      _id: "cat_code_plugins",
      name: "Code & Plugins",
      slug: "code-plugins",
    },
    seller: sellers.byteBazaar,
    thumbnailUrl: "/images/products/code-kit.jpg",
    regularPrice: 320000,
    discountPrice: null,
    effectivePrice: 320000,
    currency: "BDT",
    fileType: "ZIP",
    fileSizeBytes: 90177536,
    tags: ["saas", "nextjs", "typescript", "starter"],
    software: ["Next.js", "TypeScript"],
    assetType: "Code Starter Kit",
    ratingSummary: { average: 4.9, count: 156 },
    salesCount: 1180,
    status: "approved",
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    _id: "prd_creator_finance_tracker",
    slug: "creator-finance-tracker",
    name: "Creator Finance Tracker",
    shortDescription:
      "A simple spreadsheet system for tracking invoices, expenses, and monthly income.",
    category: {
      _id: "cat_productivity",
      name: "Productivity",
      slug: "productivity",
    },
    seller: sellers.tasniaWorks,
    thumbnailUrl: "/images/products/finance-tracker.jpg",
    regularPrice: 55000,
    discountPrice: null,
    effectivePrice: 55000,
    currency: "BDT",
    fileType: "XLSX",
    fileSizeBytes: 4194304,
    tags: ["finance", "spreadsheet", "freelance", "tracker"],
    software: ["Google Sheets", "Microsoft Excel"],
    assetType: "Spreadsheet Template",
    ratingSummary: { average: 4.8, count: 97 },
    salesCount: 1040,
    status: "approved",
    createdAt: "2026-11-09T10:00:00.000Z",
  },
]

const productById = new Map(
  productCatalog.map((product) => [product._id, product])
)

function requireProduct(id: string): HomeProduct {
  const product = productById.get(id)

  if (!product) {
    throw new Error(`Missing mock product: ${id}`)
  }

  return product
}

const featuredProducts: HomeProduct[] = [
  requireProduct("prd_nova_dashboard_ui_kit"),
  requireProduct("prd_mintnote_productivity_os"),
  requireProduct("prd_editorial_display_font_duo"),
  requireProduct("prd_launchpad_landing_templates"),
  requireProduct("prd_mono_device_mockup_pack"),
  requireProduct("prd_loopwave_audio_toolkit"),
]

/**
 * Trending uses verified sales count as the interim popularity metric until
 * UD-30 is finalized. In production this comes from the homepage API sorted by
 * the approved metric and limited server-side.
 */
const trendingProducts: HomeProduct[] = [
  requireProduct("prd_glyphflow_icon_library"),
  requireProduct("prd_orbit_3d_shape_pack"),
  requireProduct("prd_saas_starter_code_kit"),
  requireProduct("prd_creator_finance_tracker"),
].sort((a, b) => b.salesCount - a.salesCount)

const featuredCreators: HomeCreator[] = [
  {
    _id: sellers.studioKotha._id,
    slug: sellers.studioKotha.slug,
    storeName: sellers.studioKotha.storeName,
    ownerName: "Nabil Hasan",
    avatarUrl: sellers.studioKotha.avatarUrl,
    bio: "Interface systems and landing pages that make SaaS products feel effortless.",
    productCount: 42,
    salesCount: 2840,
    ratingAverage: 4.9,
    specialties: ["UI Kits", "Landing Pages", "Design Systems"],
    location: "Dhaka, BD",
  },
  {
    _id: sellers.pixelAndPencil._id,
    slug: sellers.pixelAndPencil.slug,
    storeName: sellers.pixelAndPencil.storeName,
    ownerName: "Sadia Rahman",
    avatarUrl: sellers.pixelAndPencil.avatarUrl,
    bio: "Vector icon sets and illustration systems for teams who care about the details.",
    productCount: 36,
    salesCount: 2410,
    ratingAverage: 4.8,
    specialties: ["Icons", "Illustrations", "SVG"],
    location: "Chattogram, BD",
  },
  {
    _id: sellers.renderRoom._id,
    slug: sellers.renderRoom.slug,
    storeName: sellers.renderRoom.storeName,
    ownerName: "Arman Chowdhury",
    avatarUrl: sellers.renderRoom.avatarUrl,
    bio: "Dimensional shapes, mockups, and scene files for bold digital brands.",
    productCount: 24,
    salesCount: 1960,
    ratingAverage: 4.9,
    specialties: ["3D Assets", "Mockups", "Blender"],
    location: "Sylhet, BD",
  },
  {
    _id: sellers.tasniaWorks._id,
    slug: sellers.tasniaWorks.slug,
    storeName: sellers.tasniaWorks.storeName,
    ownerName: "Tasnia Ahmed",
    avatarUrl: sellers.tasniaWorks.avatarUrl,
    bio: "Calm, practical productivity templates for creators and small teams.",
    productCount: 31,
    salesCount: 1730,
    ratingAverage: 4.8,
    specialties: ["Notion", "Spreadsheets", "Planners"],
    location: "Dhaka, BD",
  },
]

const reviews: HomeReview[] = [
  {
    _id: "rev_nusrat_nova",
    reviewerName: "Nusrat Jahan",
    reviewerAvatarUrl: "/images/reviewers/nusrat.jpg",
    rating: 5,
    comment:
      "The dashboard kit saved me at least two weeks. Every component is named cleanly, and the auto-layout actually holds up when the content changes.",
    createdAt: "2026-12-08T10:00:00.000Z",
    verifiedPurchase: true,
    product: {
      _id: "prd_nova_dashboard_ui_kit",
      name: "Nova Dashboard UI Kit",
      slug: "nova-dashboard-ui-kit",
      thumbnailUrl: "/images/products/ui-dashboard.jpg",
    },
  },
  {
    _id: "rev_arif_orbit",
    reviewerName: "Arif Mahmud",
    reviewerAvatarUrl: "/images/reviewers/arif.jpg",
    rating: 5,
    comment:
      "Bought the 3D pack for a client launch and ended up using it on three more projects. The renders are crisp and the lighting is easy to match.",
    createdAt: "2026-12-04T10:00:00.000Z",
    verifiedPurchase: true,
    product: {
      _id: "prd_orbit_3d_shape_pack",
      name: "Orbit 3D Shape Pack",
      slug: "orbit-3d-shape-pack",
      thumbnailUrl: "/images/products/3d-shapes.jpg",
    },
  },
  {
    _id: "rev_maliha_mintnote",
    reviewerName: "Maliha Karim",
    reviewerAvatarUrl: "/images/reviewers/maliha.jpg",
    rating: 4,
    comment:
      "Mintnote gave my freelance workflow a proper home. It works out of the box, and the setup video made customization feel simple.",
    createdAt: "2026-11-29T10:00:00.000Z",
    verifiedPurchase: true,
    product: {
      _id: "prd_mintnote_productivity_os",
      name: "Mintnote Productivity OS",
      slug: "mintnote-productivity-os",
      thumbnailUrl: "/images/products/notion-template.jpg",
    },
  },
  {
    _id: "rev_tanvir_saas_kit",
    reviewerName: "Tanvir Ahmed",
    reviewerAvatarUrl: "/images/reviewers/tanvir.jpg",
    rating: 5,
    comment:
      "Clean code, sensible folder structure, and a README that answers real questions. It is a genuinely useful starting point for a SaaS build.",
    createdAt: "2026-11-24T10:00:00.000Z",
    verifiedPurchase: true,
    product: {
      _id: "prd_saas_starter_code_kit",
      name: "SaaS Starter Code Kit",
      slug: "saas-starter-code-kit",
      thumbnailUrl: "/images/products/code-kit.jpg",
    },
  },
]

const homepageData: HomepageData = {
  categories,
  featuredProducts,
  trendingProducts,
  featuredCreators,
  reviews,
  reviewSummary: {
    average: 4.9,
    total: 1280,
    distribution: [
      { stars: 5, percent: 91 },
      { stars: 4, percent: 7 },
      { stars: 3, percent: 2 },
      { stars: 2, percent: 0 },
      { stars: 1, percent: 0 },
    ],
  },
  searchSuggestions: ["UI kits", "3D assets", "Notion templates", "Fonts"],
}

export function getHomepageData(): HomepageData {
  return homepageData
}
