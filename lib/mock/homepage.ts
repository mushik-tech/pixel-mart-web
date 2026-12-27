import type {
  HomeCategory,
  HomeReview,
  HomepageData,
} from "@/types/homepage"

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
