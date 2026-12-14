import { useId } from "react";
import { icons, Shapes } from "lucide-react";
import type { IconAsset } from "@/lib/types";

/** Per-category 3D palettes: [highlight, main, deep shadow]. */
const PALETTES_3D: Record<string, [string, string, string]> = {
  واجهة: ["#7dd3fc", "#2563eb", "#172554"],
  تواصل: ["#f9a8d4", "#db2777", "#500724"],
  تجارة: ["#fde68a", "#f59e0b", "#78350f"],
  وسائط: ["#c4b5fd", "#7c3aed", "#2e1065"],
  طبيعة: ["#86efac", "#16a34a", "#052e16"],
  طعام: ["#fdba74", "#ea580c", "#431407"],
  "صحة ورياضة": ["#fca5a5", "#dc2626", "#450a0a"],
  تعليم: ["#93c5fd", "#4f46e5", "#1e1b4b"],
  تقنية: ["#67e8f9", "#0891b2", "#083344"],
  أعمال: ["#5eead4", "#0d9488", "#042f2e"],
  سفر: ["#bae6fd", "#0284c7", "#082f49"],
  "أشكال وزخرفة": ["#fde047", "#eab308", "#713f12"],
};

/**
 * Layered 3D rendering of a lucide glyph as one standalone SVG:
 * soft ground shadow, extruded dark copies for depth, a gradient
 * face, and a glossy highlight — so copy/download keep the effect.
 */
function IconGlyph3D({ icon, className }: { icon: IconAsset; className: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [light, main, deep] = PALETTES_3D[icon.category] ?? ["#a5f3fc", "#06b6d4", "#164e63"];
  const Cmp = icons[icon.lucideName as keyof typeof icons] ?? Shapes;
  const face = `ak3d-face-${uid}`;
  const gloss = `ak3d-gloss-${uid}`;
  const blur = `ak3d-blur-${uid}`;
  const glyph = (y: number, stroke: string, fill: string, opacity = 1) => (
    <Cmp
      x={12}
      y={y}
      width={40}
      height={40}
      stroke={stroke}
      strokeWidth={2.1}
      fill={fill}
      opacity={opacity}
      aria-hidden
    />
  );
  return (
    <svg viewBox="0 0 64 64" className={className} data-ak-3d="true" aria-hidden>
      <defs>
        <linearGradient id={face} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={main} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id={gloss} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={blur} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <ellipse
        cx="32"
        cy="56"
        rx="17"
        ry="4"
        fill="#000000"
        opacity="0.3"
        filter={`url(#${blur})`}
      />
      {glyph(13.5, deep, deep)}
      {glyph(12.5, deep, deep)}
      {glyph(11.5, deep, deep, 0.9)}
      {glyph(10, `url(#${face})`, `url(#${face})`)}
      {glyph(10, `url(#${gloss})`, `url(#${gloss})`, 0.55)}
      <ellipse
        cx="25"
        cy="17"
        rx="11"
        ry="5"
        fill="#ffffff"
        opacity="0.28"
        filter={`url(#${blur})`}
      />
    </svg>
  );
}

/**
 * Renders an icon asset as a real inline SVG (via lucide-react),
 * honouring the asset's style: خطي (outline), عريض (bold stroke),
 * ممتلئ (filled), ثلاثي الأبعاد (layered gradient 3D).
 */
export function IconGlyph({
  icon,
  className = "size-full",
}: {
  icon: IconAsset;
  className?: string;
}) {
  if (icon.lucideName) {
    if (icon.style === "ثلاثي الأبعاد") {
      return <IconGlyph3D icon={icon} className={className} />;
    }
    const Cmp = icons[icon.lucideName as keyof typeof icons] ?? Shapes;
    const filled = icon.style === "ممتلئ";
    return (
      <Cmp
        className={className}
        strokeWidth={icon.style === "عريض" ? 2.6 : 1.8}
        fill={filled ? "currentColor" : "none"}
        fillOpacity={filled ? 0.9 : undefined}
        aria-hidden
      />
    );
  }
  if (icon.preview) {
    return (
      <img
        src={icon.preview}
        alt={icon.name}
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    );
  }
  if (icon.svg && !icon.svg.startsWith("http")) {
    return (
      <span
        className={`flex items-center justify-center [&>svg]:size-full ${className}`}
        dangerouslySetInnerHTML={{ __html: icon.svg }}
      />
    );
  }
  return <Shapes className={className} aria-hidden />;
}
