import { Play } from "lucide-react";
import type { VideoTemplate } from "@/lib/types";

/**
 * Generated thumbnail for a video template: layered gradient,
 * decorative shapes and the opening hook — no image files needed.
 * With `animated`, shapes drift and the hook slides in, simulating
 * the template's motion in the preview modal.
 */
export function VideoThumbnail({
  template,
  animated = false,
}: {
  template: VideoTemplate;
  animated?: boolean;
}) {
  const colors = template.gradient?.length ? template.gradient : ["#0a4d5c", "#3ff5d4"];
  const bg = `linear-gradient(150deg, ${colors.join(", ")})`;
  return (
    <div className="relative size-full overflow-hidden" style={{ background: bg }}>
      {/* decorative aurora shapes */}
      <div
        className={`absolute -top-10 -start-10 size-36 rounded-full bg-white/20 blur-2xl ${animated ? "aurora-drift" : ""}`}
      />
      <div
        className={`absolute -bottom-12 -end-8 size-40 rounded-full bg-black/25 blur-2xl ${animated ? "aurora-drift-slow" : ""}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
      {/* fake timeline bars */}
      <div className="absolute inset-x-3 top-3 flex gap-1" dir="ltr">
        {[0.9, 0.55, 0.75, 0.4].map((w, i) => (
          <span key={i} className="h-1 rounded-full bg-white/50" style={{ width: `${w * 22}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
        <span
          className={`flex size-11 items-center justify-center rounded-full bg-white/90 text-black shadow-lg ${animated ? "aurora-pulse" : ""}`}
        >
          <Play className="size-5 fill-current" />
        </span>
        {template.hook && (
          <p
            className={`max-w-[90%] text-sm font-black leading-snug text-white drop-shadow ${animated ? "aurora-rise" : ""}`}
          >
            {template.hook}
          </p>
        )}
        {template.platform && (
          <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-bold text-white/90 backdrop-blur">
            {template.platform}
          </span>
        )}
      </div>
    </div>
  );
}
