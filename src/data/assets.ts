/* ─── AuroraKit asset libraries (Phase 2) ──────────────────────────
 * Real, curated content lives in focused data modules; this barrel
 * keeps the original import path stable for every page/component.
 */
import { iconAssets as flatIcons } from "./icons";
import { icon3dAssets } from "./icons-3d";

/** 3D set first so it is the library's first impression. */
export const iconAssets = [...icon3dAssets, ...flatIcons];
export { videoTemplates } from "./video-templates";
export { colorPalettes, gradientAssets } from "./colors";
export { dimensionPresets, dimensionCategories } from "./dimensions";
