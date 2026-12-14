import { useRef, useState } from "react";
import { Copy, Download, FileCode, Clapperboard } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FavoriteButton } from "@/components/favorite-button";
import { IconGlyph } from "@/components/icon-glyph";
import { VideoThumbnail } from "@/components/video-thumbnail";
import { serializeIconSvg, downloadIconSvg, downloadIconPng } from "@/lib/icon-export";
import { downloadTemplateBrief } from "@/lib/video-brief";
import type { IconAsset, VideoTemplate } from "@/lib/types";

const ICON_COLORS = [
  "#111827",
  "#ffffff",
  "#3ff5d4",
  "#ff7e6b",
  "#f9f871",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
];

export function IconPreviewModal({
  icon,
  onClose,
}: {
  icon: IconAsset | null;
  onClose: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState(ICON_COLORS[2]);
  if (!icon) return null;

  const copySvg = () => {
    const markup = serializeIconSvg(stageRef.current, color);
    if (!markup) {
      toast.error("تعذّر توليد SVG لهذه الأيقونة");
      return;
    }
    navigator.clipboard.writeText(markup).then(() => toast.success("تم نسخ كود SVG"));
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{icon.name}</DialogTitle>
        </DialogHeader>

        <div
          ref={stageRef}
          className="flex aspect-square max-h-56 items-center justify-center rounded-xl bg-accent/30 p-8"
          style={{ color }}
        >
          <IconGlyph icon={icon} className="size-32" />
        </div>

        {icon.style === "ثلاثي الأبعاد" ? (
          <p className="text-xs text-muted-foreground">
            أيقونة ثلاثية الأبعاد بألوانها الأصلية — النسخ والتنزيل يحافظان على التدرجات والظلال.
          </p>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground">لون التصدير:</span>
            <div className="flex gap-1.5" dir="ltr">
              {ICON_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  aria-label={`لون ${c}`}
                  className={`size-6 rounded-full border transition-transform hover:scale-110 ${
                    color === c ? "border-primary ring-2 ring-primary/40" : "border-border"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground">
            {icon.category}
          </span>
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground">
            {icon.style}
          </span>
          {icon.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-accent px-2.5 py-1 text-xs text-muted-foreground"
            >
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
          <button
            onClick={() => {
              if (downloadIconSvg(stageRef.current, icon, color)) toast.success("تم تنزيل ملف SVG");
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <Download className="size-3.5" /> تحميل SVG
          </button>
          <button
            onClick={async () => {
              if (await downloadIconPng(stageRef.current, icon, color))
                toast.success("تم تنزيل PNG بخلفية شفافة");
              else toast.error("تعذّر توليد PNG");
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <Download className="size-3.5" /> تحميل PNG
          </button>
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{template.title}</DialogTitle>
        </DialogHeader>

        <div
          className={`mx-auto w-full overflow-hidden rounded-xl bg-accent/30 ${
            template.aspectRatio === "9:16" || template.aspectRatio === "4:5"
              ? "aspect-[9/16] max-w-64"
              : template.aspectRatio === "1:1"
                ? "aspect-square max-w-80"
                : "aspect-video"
          }`}
        >
          {template.previewVideo ? (
            <video
              src={template.previewVideo}
              controls
              autoPlay
              muted
              loop
              className="size-full object-cover"
            />
          ) : (
            <VideoThumbnail template={template} animated />
          )}
        </div>

        {template.description && (
          <p className="text-sm leading-7 text-muted-foreground">{template.description}</p>
        )}

        <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
          <span className="rounded-full bg-accent px-2.5 py-1">{template.category}</span>
          {template.platform && (
            <span className="rounded-full bg-accent px-2.5 py-1">{template.platform}</span>
          )}
          <span className="rounded-full bg-accent px-2.5 py-1" dir="ltr">
            {template.aspectRatio}
          </span>
          <span className="rounded-full bg-accent px-2.5 py-1">{template.duration} ثانية</span>
          {template.tags.map((t) => (
            <span key={t} className="rounded-full bg-accent px-2.5 py-1">
              {t}
            </span>
          ))}
        </div>

        {template.scenes && template.scenes.length > 0 && (
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-black text-foreground">
              <Clapperboard className="size-4 text-primary" /> ستوري بورد المشاهد
            </h3>
            <ol className="space-y-1.5">
              {template.scenes.map((scene, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-xs leading-6 text-muted-foreground"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-black text-primary">
                    {i + 1}
                  </span>
                  {scene}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => {
              downloadTemplateBrief(template);
              toast.success("تم تنزيل موجز القالب — جاهز للتنفيذ في Canva");
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Download className="size-3.5" /> تنزيل موجز التنفيذ
          </button>
          {template.hook && (
            <button
              onClick={() => {
                navigator.clipboard.writeText(template.hook!);
                toast.success("تم نسخ الخطاف الافتتاحي");
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
            >
              <Copy className="size-3.5" /> نسخ الخطاف
            </button>
          )}
          <FavoriteButton type="video-template" id={template.id} title={template.title} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
