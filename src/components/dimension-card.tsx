import { Copy } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/favorite-button";
import type { DimensionPreset } from "@/lib/types";

function ratio(w: number, h: number) {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(w, h);
  return `${w / g}:${h / g}`;
}

export function DimensionCard({ preset }: { preset: DimensionPreset }) {
  return (
    <div className="group relative rounded-2xl border border-border bg-card p-3 sm:p-4 transition-colors hover:border-primary/40">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3
            className="truncate text-[13px] font-bold text-foreground sm:text-sm"
            title={preset.name}
          >
            {preset.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{preset.platform}</p>
        </div>
        <FavoriteButton type="dimension" id={preset.id} title={preset.name} />
      </div>

      {/* Mini ratio preview */}
      <div className="mb-2.5 flex h-12 items-center justify-center rounded-lg bg-accent/50 sm:mb-3 sm:h-16">
        <div
          className="rounded-sm border-2 border-primary/60 bg-primary/10"
          style={{
            aspectRatio: `${preset.width} / ${preset.height}`,
            height: preset.height >= preset.width ? "2.75rem" : undefined,
            width: preset.width > preset.height ? "4.5rem" : undefined,
            maxWidth: "100%",
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-foreground sm:text-xs" dir="ltr">
          {preset.width} × {preset.height}
        </span>
        <span
          className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-muted-foreground"
          dir="ltr"
        >
          {ratio(preset.width, preset.height)}
        </span>
      </div>

      <button
        onClick={() => {
          navigator.clipboard.writeText(`${preset.width} × ${preset.height}`);
          toast.success("تم نسخ الأبعاد");
        }}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <Copy className="size-3" /> نسخ الأبعاد
      </button>
    </div>
  );
}
