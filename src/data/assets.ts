/* ─── AuroraKit asset libraries (Phase 2) ──────────────────────────
 * Real, curated content lives in focused data modules; this barrel
 * keeps the original import path stable for every page/component.
 */
import { iconAssets as catalogIcons } from "./icons";
import { icon3dAssets } from "./icons-3d";

/** The full catalog (132) plus the two unique 3D additions — all 3D, no duplicates. */
export const iconAssets = [...catalogIcons, ...icon3dAssets];
export { videoTemplates } from "./video-templates";
export { colorPalettes, gradientAssets } from "./colors";
export { dimensionPresets, dimensionCategories } from "./dimensions";
