import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/lib/favorites";
import type { AssetType } from "@/lib/types";

export function FavoriteButton({
  type,
  id,
  title,
  className,
}: {
  type: AssetType;
  id: string;
  title: string;
  className?: string;
}) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(type, id);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggle({ type, id, title });
      }}
      aria-label={active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg border border-border bg-card/80 backdrop-blur transition-colors hover:border-primary/40",
        active ? "text-red-400" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Heart className={cn("size-4", active && "fill-current")} />
    </button>
  );
}
