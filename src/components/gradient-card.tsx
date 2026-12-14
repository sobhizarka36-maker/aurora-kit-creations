import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/favorite-button";
import { downloadBlob } from "@/lib/downloads";
import type { GradientAsset } from "@/lib/types";

/** Render the gradient to a 1920×1080 PNG wallpaper/background. */
function downloadGradientPng(gradient: GradientAsset) {
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const colors = gradient.colors.length ? gradient.colors : ["#0a4d5c", "#3ff5d4"];
  const grad = gradient.css.includes("radial")
    ? ctx.createRadialGradient(960, 540, 80, 960, 540, 1150)
    : ctx.createLinearGradient(0, 0, 1920, 1080);
  colors.forEach((c, i) => grad.addColorStop(colors.length === 1 ? 0 : i / (colors.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1920, 1080);
  canvas.toBlob((blob) => {
    if (!blob) return;
    downloadBlob(blob, `${gradient.id}.png`, {
      type: "gradient",
      id: gradient.id,
      title: gradient.name,
      format: "PNG 1920×1080",
    });
    toast.success("تم تنزيل التدرج كصورة PNG");
  }, "image/png");
}

export function GradientCard({ gradient }: { gradient: GradientAsset }) {
  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success(`تم نسخ ${label}`));
  };
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40">
      <div className="relative h-20 sm:h-28" style={{ background: gradient.css }}>
        <FavoriteButton
          type="gradient"
          id={gradient.id}
          title={gradient.name}
          className="absolute end-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
        />
        <div className="absolute bottom-2 start-2 flex gap-1" dir="ltr">
          {gradient.colors.map((c) => (
            <button
              key={c}
              onClick={() => copy(c, c)}
              title={`نسخ ${c}`}
              className="size-5 rounded-md border border-white/40 shadow transition-transform hover:scale-110"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-bold text-foreground">{gradient.name}</h3>
          <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
            {gradient.category}
          </span>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => copy(`background: ${gradient.css};`, "CSS")}
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Copy className="size-3" /> CSS
          </button>
          <button
            onClick={() => copy(gradient.colors.join(", "), "أكواد HEX")}
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Copy className="size-3" /> HEX
          </button>
          <button
            onClick={() => downloadGradientPng(gradient)}
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Download className="size-3" /> PNG
          </button>
        </div>
      </div>
    </div>
  );
}
