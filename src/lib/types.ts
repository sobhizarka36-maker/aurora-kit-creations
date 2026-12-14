/* ─── AuroraKit asset domain models ───
 * These interfaces are the contract between the UI and any future
 * data source (local JSON, static folders, API, or database).
 */

export type AssetType = "icon" | "video-template" | "palette" | "gradient" | "dimension" | "idea";

export interface BaseAsset {
  id: string;
  tags: string[];
  createdAt: string; // ISO date
  isFavorite?: boolean;
}

export interface IconAsset extends BaseAsset {
  name: string;
  category: string;
  style: "ثلاثي الأبعاد"; // every icon in the library is rendered 3D
  /** Key into lucide-react's `icons` export, e.g. "Heart". Rendered as real SVG. */
  lucideName?: string;
  preview?: string; // URL to preview image
  svg?: string; // raw SVG markup or URL
  png?: string; // URL to transparent PNG
}

export interface VideoTemplate extends BaseAsset {
  title: string;
  category: string;
  thumbnail?: string; // URL
  previewVideo?: string; // URL to mp4/webm preview
  downloadUrl?: string;
  aspectRatio: string; // e.g. "9:16"
  duration: number; // seconds
  /** Arabic description of what the template does. */
  description?: string;
  /** Target platform label, e.g. "ريلز إنستغرام". */
  platform?: string;
  /** Two/three HEX colors used to render the generated thumbnail. */
  gradient?: string[];
  /** Opening hook line shown in the preview. */
  hook?: string;
  /** Storyboard scenes, in order. */
  scenes?: string[];
}

export interface ColorPalette extends BaseAsset {
  name: string;
  colors: string[]; // HEX values
  category: string;
  style?: string;
}

export interface GradientAsset extends BaseAsset {
  name: string;
  css: string; // linear-gradient(...)
  colors: string[];
  category: string;
  style?: string;
}

export interface DimensionPreset {
  id: string;
  name: string;
  platform: string; // e.g. "Instagram"
  width: number;
  height: number;
  category: string;
}

export interface IdeaInput {
  contentType: string;
  platform: string;
  industry: string;
  goal: string;
  visualStyle: string;
  tone: string;
  audience: string;
  colorPreference: string;
  customDescription?: string;
}

export interface IdeaResult {
  id: string;
  title: string;
  concept: string;
  visualDirection: string;
  suggestedCopy: string;
  suggestedColors: string[];
  suggestedTypography: string;
  recommendedAssets: string[];
  imagePrompt: string;
  videoPrompt: string;
  createdAt: string;
}

export interface RecentlyViewedItem {
  assetId: string;
  assetType: AssetType;
  title: string;
  timestamp: number;
  href: string;
}
