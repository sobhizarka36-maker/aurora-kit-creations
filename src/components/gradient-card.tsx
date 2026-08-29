import { Copy } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/favorite-button";
import type { GradientAsset } from "@/lib/types";

export function GradientCard({ gradient }: { gradient: GradientAsset }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40">
      <div className="relative h-28" style={{ background: gradient.css }}>
        <FavoriteButton
          type="gradient"
          id={gradient.id}
          title={gradient.name}
          className="absolute end-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>
      <div className="flex items-center justify-between p-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-foreground">{gradient.name}</h3>
          <p className="text-xs text-muted-foreground">{gradient.category}</p>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(`background: ${gradient.css};`);
            toast.success("تم نسخ CSS");
          }}
          className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Copy className="size-3" /> CSS
        </button>
      </div>
    </div>
  );
}
