import { FavoriteButton } from "@/components/favorite-button";
import { IconGlyph } from "@/components/icon-glyph";
import type { GridDensity } from "@/components/asset-grid";
import type { IconAsset } from "@/lib/types";
import { cn } from "@/lib/utils";

export function IconCard({
  icon,
  onOpen,
  density = "comfortable",
}: {
  icon: IconAsset;
  onOpen: (icon: IconAsset) => void;
  density?: GridDensity;
}) {
  const compact = density === "compact";
  return (
    <button
      onClick={() => onOpen(icon)}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-start transition-colors hover:border-primary/40 sm:rounded-2xl"
    >
      <div
        className={cn(
          "flex items-center justify-center bg-accent/30 text-foreground transition-transform duration-200 group-hover:scale-105",
          compact ? "aspect-square p-3 sm:p-4" : "aspect-[4/3] p-4 sm:p-6",
        )}
      >
        <IconGlyph icon={icon} className={compact ? "size-10 sm:size-12" : "size-14 sm:size-16"} />
      </div>
      <div className={cn(compact ? "p-2 sm:p-3" : "p-2.5 sm:p-3")}>
        <p
          className={cn(
            "truncate font-bold text-foreground",
            compact ? "text-[11px] sm:text-sm" : "text-xs sm:text-sm",
          )}
          title={icon.name}
        >
          {icon.name}
        </p>
        <p
          className={cn(
            "mt-0.5 truncate text-[11px] text-muted-foreground sm:text-xs",
            compact && "hidden sm:block",
          )}
        >
          {icon.category} · {icon.style}
        </p>
        {icon.tags.length > 0 && (
          <div className={cn("mt-1.5 flex flex-wrap gap-1", compact && "hidden md:flex")}>
            {icon.tags.slice(0, 2).map((t) => (
              <span
                key={t}
                className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] leading-4 text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
      <FavoriteButton
        type="icon"
        id={icon.id}
        title={icon.name}
        className="absolute end-1.5 top-1.5 opacity-0 transition-opacity group-hover:opacity-100 max-sm:opacity-70"
      />
    </button>
  );
}
