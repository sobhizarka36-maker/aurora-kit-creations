import type {
  ColorPalette,
  DimensionPreset,
  GradientAsset,
  IconAsset,
  VideoTemplate,
} from "@/lib/types";

/* ─── Asset libraries ──────────────────────────────────────────────
 * Phase 1: the icon, video-template and gradient libraries are empty
 * on purpose. Real assets will be loaded in Phase 2 from local JSON,
 * static folders, an API or a database — the UI already consumes these
 * typed collections, so no UI rewrite will be needed.
 */

export const iconAssets: IconAsset[] = [];

export const videoTemplates: VideoTemplate[] = [];

export const gradientAssets: GradientAsset[] = [];

/* ─── Starter color palettes (real curated data) ─── */
export const colorPalettes: ColorPalette[] = [
  {
    id: "palette-calm-aurora",
    name: "شفق هادئ",
    colors: ["#3ff5d4", "#1a6b7a", "#0d2b33", "#f9f871"],
    category: "طبيعة",
    style: "هادئ",
    tags: ["تيل", "ليلي", "ناعم"],
    createdAt: "2025-01-01",
  },
  {
    id: "palette-coral-sunset",
    name: "غروب مرجاني",
    colors: ["#ff7e6b", "#c94f6d", "#5c2a4d", "#ffe3c4"],
    category: "دافئ",
    style: "غروب",
    tags: ["مرجاني", "دافئ"],
    createdAt: "2025-01-01",
  },
  {
    id: "palette-fresh-lemon",
    name: "ليمون منعش",
    colors: ["#f9f871", "#b8cc66", "#3a5a40", "#fffbe6"],
    category: "طبيعة",
    style: "منعش",
    tags: ["أصفر", "أخضر"],
    createdAt: "2025-01-01",
  },
  {
    id: "palette-deep-ocean",
    name: "محيط عميق",
    colors: ["#0a4d5c", "#12708a", "#3fbfd4", "#e8fbff"],
    category: "بارد",
    style: "عميق",
    tags: ["أزرق", "بحري"],
    createdAt: "2025-01-01",
  },
  {
    id: "palette-golden-luxury",
    name: "فاخر ذهبي",
    colors: ["#0d1b2a", "#1b263b", "#e0c368", "#f5efe0"],
    category: "فاخر",
    style: "رسمي",
    tags: ["ذهبي", "كحلي"],
    createdAt: "2025-01-01",
  },
];

/* ─── Dimension presets (factual platform specs) ─── */
export const dimensionPresets: DimensionPreset[] = [
  { id: "dim-ig-post", name: "بوست إنستغرام", platform: "Instagram", width: 1080, height: 1080, category: "Instagram" },
  { id: "dim-ig-story", name: "ستوري إنستغرام", platform: "Instagram", width: 1080, height: 1920, category: "Stories" },
  { id: "dim-ig-reel", name: "ريلز إنستغرام", platform: "Instagram", width: 1080, height: 1920, category: "Reels" },
  { id: "dim-tiktok", name: "فيديو تيك توك", platform: "TikTok", width: 1080, height: 1920, category: "TikTok" },
  { id: "dim-yt-cover", name: "غلاف يوتيوب", platform: "YouTube", width: 2560, height: 1440, category: "YouTube" },
  { id: "dim-yt-thumb", name: "صورة مصغرة يوتيوب", platform: "YouTube", width: 1280, height: 720, category: "YouTube" },
  { id: "dim-fb-cover", name: "غلاف فيسبوك", platform: "Facebook", width: 1640, height: 856, category: "Facebook" },
  { id: "dim-fb-post", name: "بوست فيسبوك", platform: "Facebook", width: 1200, height: 630, category: "Facebook" },
  { id: "dim-x-post", name: "بوست تويتر/X", platform: "X", width: 1600, height: 900, category: "X" },
  { id: "dim-linkedin-post", name: "بوست لينكدإن", platform: "LinkedIn", width: 1200, height: 627, category: "LinkedIn" },
  { id: "dim-print-a4", name: "بوستر A4", platform: "Print", width: 2480, height: 3508, category: "Print" },
  { id: "dim-business-card", name: "بطاقة عمل", platform: "Print", width: 1050, height: 600, category: "Print" },
];

export const dimensionCategories = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Facebook",
  "X",
  "LinkedIn",
  "Stories",
  "Reels",
  "Print",
];
