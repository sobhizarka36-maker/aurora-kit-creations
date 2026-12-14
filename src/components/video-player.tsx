import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { VideoTemplate } from "@/lib/types";

type Status = "idle" | "playing" | "paused" | "ended";

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Animated preview player for a video template: plays the storyboard
 * scenes in sequence over the template's gradient, with segmented
 * progress bars, pause/resume and restart. Long templates are sped up
 * so the whole preview stays practical; the clock still maps onto the
 * template's real duration.
 */
export function VideoPlayer({
  template,
  autoPlay = false,
}: {
  template: VideoTemplate;
  autoPlay?: boolean;
}) {
  const scenes = useMemo(() => {
    const list = template.scenes?.filter(Boolean) ?? [];
    if (list.length) return list;
    return [template.hook, template.description, template.title].filter((s): s is string =>
      Boolean(s),
    );
  }, [template]);

  // Preview pacing: proportional to the real duration, capped so a
  // 90s template doesn't take 90s to preview.
  const sceneMs = useMemo(() => {
    const target = Math.min(template.duration, 20) * 1000;
    return Math.min(4000, Math.max(1600, target / Math.max(1, scenes.length)));
  }, [template.duration, scenes.length]);
  const totalMs = sceneMs * scenes.length;
  const speed = template.duration * 1000 > totalMs ? template.duration / (totalMs / 1000) : 1;

  const [status, setStatus] = useState<Status>(autoPlay ? "playing" : "idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const lastTick = useRef<number | null>(null);

  // Reset whenever the template changes (modal reused across templates).
  useEffect(() => {
    setElapsedMs(0);
    setStatus(autoPlay ? "playing" : "idle");
  }, [template.id, autoPlay]);

  useEffect(() => {
    if (status !== "playing") {
      lastTick.current = null;
      return;
    }
    const id = window.setInterval(() => {
      const now = performance.now();
      const delta = lastTick.current === null ? 0 : now - lastTick.current;
      lastTick.current = now;
      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= totalMs) {
          window.clearInterval(id);
          setStatus("ended");
          return totalMs;
        }
        return next;
      });
    }, 50);
    return () => {
      window.clearInterval(id);
      lastTick.current = null;
    };
  }, [status, totalMs]);

  const sceneIndex = Math.min(scenes.length - 1, Math.floor(elapsedMs / sceneMs));
  const sceneProgress = Math.min(1, (elapsedMs - sceneIndex * sceneMs) / sceneMs);
  const fraction = totalMs ? elapsedMs / totalMs : 0;
  const clockSec = fraction * template.duration;

  const play = () => {
    if (status === "ended") setElapsedMs(0);
    setStatus("playing");
  };
  const restart = () => {
    setElapsedMs(0);
    setStatus("playing");
  };
  const toggle = () => {
    if (status === "playing") setStatus("paused");
    else play();
  };

  const colors = template.gradient?.length ? template.gradient : ["#0a4d5c", "#3ff5d4"];
  const playing = status === "playing";

  return (
    <div
      className="relative size-full select-none overflow-hidden"
      style={{
        background: `linear-gradient(150deg, ${colors.join(", ")})`,
        backgroundSize: "200% 200%",
        animation: playing ? "aurora-pan 6s ease-in-out infinite alternate" : undefined,
      }}
    >
      {/* breathing aurora shapes */}
      <div
        className={`absolute -top-10 -start-10 size-36 rounded-full bg-white/20 blur-2xl ${playing ? "aurora-drift" : ""}`}
      />
      <div
        className={`absolute -bottom-12 -end-8 size-40 rounded-full bg-black/25 blur-2xl ${playing ? "aurora-drift-slow" : ""}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />

      {/* segmented scene progress */}
      <div className="absolute inset-x-3 top-3 z-10 flex gap-1" dir="ltr">
        {scenes.map((_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
            <span
              className="block h-full rounded-full bg-white"
              style={{
                width: `${i < sceneIndex || status === "ended" ? 100 : i === sceneIndex && status !== "idle" ? sceneProgress * 100 : 0}%`,
              }}
            />
          </span>
        ))}
      </div>

      {/* stage: click toggles play/pause */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "إيقاف مؤقت" : "تشغيل المعاينة"}
        className="absolute inset-0 z-[5] flex cursor-pointer flex-col items-center justify-center gap-3 p-5 text-center"
      >
        {status === "idle" && (
          <>
            <span className="aurora-pulse flex size-14 items-center justify-center rounded-full bg-white/95 text-black shadow-xl">
              <Play className="size-6 fill-current" />
            </span>
            {template.hook && (
              <span className="max-w-[92%] text-base font-black leading-snug text-white drop-shadow">
                {template.hook}
              </span>
            )}
            {template.platform && (
              <span className="rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] font-bold text-white/90 backdrop-blur">
                {template.platform}
              </span>
            )}
          </>
        )}

        {(status === "playing" || status === "paused") && (
          <>
            <span
              key={sceneIndex}
              className="aurora-rise max-w-[92%] text-base font-black leading-relaxed text-white drop-shadow sm:text-lg"
            >
              {scenes[sceneIndex]}
            </span>
            <span className="rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] font-bold text-white/90 backdrop-blur">
              مشهد {sceneIndex + 1} من {scenes.length}
            </span>
            {status === "paused" && (
              <span className="flex size-14 items-center justify-center rounded-full bg-white/95 text-black shadow-xl">
                <Play className="size-6 fill-current" />
              </span>
            )}
          </>
        )}

        {status === "ended" && (
          <>
            <span className="text-base font-black text-white drop-shadow">انتهت المعاينة</span>
            {template.hook && (
              <span className="max-w-[92%] text-sm font-bold leading-snug text-white/85 drop-shadow">
                {template.hook}
              </span>
            )}
            <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-xs font-black text-black shadow-xl">
              <RotateCcw className="size-4" /> إعادة التشغيل
            </span>
          </>
        )}
      </button>

      {/* control bar */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2.5 pt-6 text-white">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur transition-colors hover:bg-white/35"
        >
          {playing ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current" />
          )}
        </button>
        <button
          type="button"
          onClick={restart}
          aria-label="إعادة من البداية"
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur transition-colors hover:bg-white/35"
        >
          <RotateCcw className="size-4" />
        </button>
        <span className="shrink-0 text-[11px] font-bold tabular-nums" dir="ltr">
          {fmt(clockSec)} / {fmt(template.duration)}
        </span>
        <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-white/30" dir="ltr">
          <span
            className="block h-full rounded-full bg-white"
            style={{ width: `${fraction * 100}%` }}
          />
        </span>
        {speed > 1.05 && (
          <span
            className="shrink-0 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold"
            dir="ltr"
          >
            {speed.toFixed(1)}×
          </span>
        )}
      </div>
    </div>
  );
}
