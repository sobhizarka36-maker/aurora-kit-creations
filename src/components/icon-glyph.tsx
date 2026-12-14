import { icons, Shapes } from "lucide-react";
import type { IconAsset } from "@/lib/types";

/**
 * Renders an icon asset as a real inline SVG (via lucide-react),
 * honouring the asset's style: خطي (outline), عريض (bold stroke),
 * ممتلئ (filled).
 */
export function IconGlyph({
  icon,
  className = "size-full",
}: {
  icon: IconAsset;
  className?: string;
}) {
  if (icon.lucideName) {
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
