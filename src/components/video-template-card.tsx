import { useRef, useState } from "react";
import { Play, Clock, Download } from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import type { VideoTemplate } from "@/lib/types";

export function VideoTemplateCard({
  template,
  onPreview,
}: {
  template: VideoTemplate;
  onPreview: (t: VideoTemplate) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovering, setHovering] = useState(false);

  /* Preview video is only loaded/played on hover to avoid loading
     dozens of video files at once. */
  const handleEnter = () => {
    setHovering(true);
    videoRef.current?.play().catch(() => {});
  };
  const handleLeave = () => {
    setHovering(false);
    videoRef.current?.pause();
  };

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
    >
      <div className="relative aspect-video bg-accent/30">
        {template.thumbnail && (
          <img
            src={template.thumbnail}
            alt={template.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        )}
        {hovering && template.previewVideo && (
          <video
            ref={videoRef}
            src={template.previewVideo}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="absolute bottom-2 start-2 flex items-center gap-1 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-bold text-foreground backdrop-blur">
          <Clock className="size-3" /> {template.duration}s
        </span>
        <span className="absolute bottom-2 end-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-bold text-foreground backdrop-blur" dir="ltr">
          {template.aspectRatio}
        </span>
        <FavoriteButton
          type="video-template"
          id={template.id}
          title={template.title}
          className="absolute end-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>
      <div className="p-4">
        <h3 className="truncate text-sm font-bold text-foreground">{template.title}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{template.category}</p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => onPreview(template)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Play className="size-3" /> معاينة
          </button>
          <button
            disabled={!template.downloadUrl}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-1.5 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Download className="size-3" /> استخدام
          </button>
        </div>
      </div>
    </div>
  );
}
