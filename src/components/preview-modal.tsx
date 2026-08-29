import { Copy, Download, FileCode } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FavoriteButton } from "@/components/favorite-button";
import type { IconAsset, VideoTemplate } from "@/lib/types";

export function IconPreviewModal({
  icon,
  onClose,
}: {
  icon: IconAsset | null;
  onClose: () => void;
}) {
  if (!icon) return null;

  const copySvg = () => {
    if (!icon.svg) {
      toast.error("ملف SVG غير متوفر لهذه الأيقونة بعد");
      return;
    }
    navigator.clipboard.writeText(icon.svg);
    toast.success("تم نسخ كود SVG");
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{icon.name}</DialogTitle>
        </DialogHeader>

        <div className="flex aspect-square max-h-56 items-center justify-center rounded-xl bg-accent/30 p-8">
          {icon.preview ? (
            <img src={icon.preview} alt={icon.name} className="size-full object-contain" />
          ) : icon.svg ? (
            <span className="[&>svg]:size-32" dangerouslySetInnerHTML={{ __html: icon.svg }} />
          ) : (
            <span className="text-sm text-muted-foreground">لا توجد معاينة</span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground">{icon.category}</span>
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground">{icon.style}</span>
          {icon.tags.map((t) => (
            <span key={t} className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground">
              {t}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={copySvg}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <FileCode className="size-3.5" /> نسخ SVG
          </button>
          <a
            href={icon.svg && icon.svg.startsWith("http") ? icon.svg : undefined}
            download={icon.svg?.startsWith("http") ? `${icon.name}.svg` : undefined}
            onClick={(e) => {
              if (!icon.svg?.startsWith("http")) {
                e.preventDefault();
                toast.error("ملف SVG غير متوفر بعد");
              }
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <Download className="size-3.5" /> تحميل SVG
          </a>
          <a
            href={icon.png}
            download={icon.png ? `${icon.name}.png` : undefined}
            onClick={(e) => {
              if (!icon.png) {
                e.preventDefault();
                toast.error("ملف PNG غير متوفر بعد");
              }
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <Download className="size-3.5" /> تحميل PNG
          </a>
          <button
            onClick={() => {
              navigator.clipboard.writeText(icon.name);
              toast.success("تم نسخ اسم الأصل");
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <Copy className="size-3.5" /> نسخ الاسم
          </button>
        </div>

        <FavoriteButton type="icon" id={icon.id} title={icon.name} className="self-start" />
      </DialogContent>
    </Dialog>
  );
}

export function VideoPreviewModal({
  template,
  onClose,
}: {
  template: VideoTemplate | null;
  onClose: () => void;
}) {
  if (!template) return null;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{template.title}</DialogTitle>
        </DialogHeader>
        <div className="aspect-video overflow-hidden rounded-xl bg-accent/30">
          {template.previewVideo ? (
            <video src={template.previewVideo} controls autoPlay muted loop className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
              معاينة الفيديو غير متوفرة بعد
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
          <span className="rounded-full bg-accent px-2.5 py-1">{template.category}</span>
          <span className="rounded-full bg-accent px-2.5 py-1" dir="ltr">{template.aspectRatio}</span>
          <span className="rounded-full bg-accent px-2.5 py-1">{template.duration}s</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
