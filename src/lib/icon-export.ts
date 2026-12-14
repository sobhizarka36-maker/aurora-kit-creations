import { downloadBlob } from "./downloads";
import type { IconAsset } from "./types";

/**
 * Serialize the rendered <svg> inside `root` into a standalone SVG
 * document (explicit size + color), ready to paste into Canva/Figma
 * or save as a file.
 */
export function serializeIconSvg(root: HTMLElement | null, color = "#111827"): string | null {
  const svg = root?.querySelector("svg");
  if (!svg) return null;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "512");
  clone.setAttribute("height", "512");
  clone.removeAttribute("class");
  // 3D icons carry their own gradients/shadows — never flatten them.
  if (!clone.hasAttribute("data-ak-3d")) {
    clone.setAttribute("stroke", color);
    const fill = clone.getAttribute("fill");
    if (fill && fill !== "none") clone.setAttribute("fill", color);
    clone.removeAttribute("fill-opacity");
  }
  return new XMLSerializer().serializeToString(clone);
}

export function downloadIconSvg(root: HTMLElement | null, icon: IconAsset, color?: string) {
  const markup = serializeIconSvg(root, color);
  if (!markup) return false;
  downloadBlob(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }), `${icon.id}.svg`, {
    type: "icon",
    id: icon.id,
    title: icon.name,
    format: "SVG",
  });
  return true;
}

/** Rasterize the icon to a transparent PNG (512×512) and download it. */
export async function downloadIconPng(
  root: HTMLElement | null,
  icon: IconAsset,
  color?: string,
): Promise<boolean> {
  const markup = serializeIconSvg(root, color);
  if (!markup) return false;
  const svgUrl = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("svg load failed"));
      img.src = svgUrl;
    });
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, size, size);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return false;
    downloadBlob(blob, `${icon.id}.png`, {
      type: "icon",
      id: icon.id,
      title: icon.name,
      format: "PNG",
    });
    return true;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
