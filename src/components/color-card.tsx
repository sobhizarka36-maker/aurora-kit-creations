import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/favorite-button";
import { trackView } from "@/lib/recently-viewed";
import type { ColorPalette } from "@/lib/types";

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

export function ColorCard({ palette }: { palette: ColorPalette }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      toast.success(`تم نسخ ${label}`);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  return (
    <div
      className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
      onClick={() =>
        trackView({
          assetId: palette.id,
          assetType: "palette",
          title: palette.name,
          href: "/colors",
        })
      }
    >
      <div className="relative flex h-16 sm:h-24">
        {palette.colors.map((c) => (
          <button
            key={c}
            onClick={() => copy(c, c)}
            title={`نسخ ${c}`}
            className="flex-1 transition-all duration-200 hover:flex-[1.5]"
            style={{ backgroundColor: c }}
          />
        ))}
        <FavoriteButton
          type="palette"
          id={palette.id}
          title={palette.name}
          className="absolute end-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>
      <div className="p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-1.5">
          <h3
            className="truncate text-[13px] font-bold text-foreground sm:text-sm"
            title={palette.name}
          >
            {palette.name}
          </h3>
          <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground sm:px-2">
            {palette.category}
          </span>
        </div>
        <div className="flex gap-1.5">
          {(["HEX", "RGB", "CSS"] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() =>
                copy(
                  fmt === "HEX"
                    ? palette.colors.join(", ")
                    : fmt === "RGB"
                      ? palette.colors.map(hexToRgb).join(", ")
                      : palette.colors.map((c, i) => `--color-${i + 1}: ${c};`).join(" "),
                  fmt,
                )
              }
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {copied === fmt ? (
                <Check className="size-3 text-primary" />
              ) : (
                <Copy className="size-3" />
              )}
              {fmt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
