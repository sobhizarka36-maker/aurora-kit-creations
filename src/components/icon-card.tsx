import { FavoriteButton } from "@/components/favorite-button";
import { IconGlyph } from "@/components/icon-glyph";
import type { IconAsset } from "@/lib/types";

export function IconCard({ icon, onOpen }: { icon: IconAsset; onOpen: (icon: IconAsset) => void }) {
  return (
    <button
      onClick={() => onOpen(icon)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-start transition-colors hover:border-primary/40"
    >
      <div className="flex aspect-square items-center justify-center bg-accent/30 p-8 text-foreground transition-transform duration-200 group-hover:scale-105">
        <IconGlyph icon={icon} className="size-full max-h-20 max-w-20" />
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-bold text-foreground">{icon.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {icon.category} · {icon.style}
        </p>
        {icon.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {icon.tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground"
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
        className="absolute end-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
      />
    </button>
  );
}
