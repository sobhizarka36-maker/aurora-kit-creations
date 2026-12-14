import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { useDownloads, clearDownloads } from "@/lib/downloads";

export const Route = createFileRoute("/downloads")({
  head: () => ({
    meta: [
      { title: "التنزيلات — AuroraKit" },
      { name: "description", content: "سجل ملفاتك المنزّلة من مكتبة AuroraKit." },
    ],
  }),
  component: DownloadsPage,
});

const TYPE_LABELS: Record<string, string> = {
  icon: "أيقونة",
  "video-template": "قالب فيديو",
  palette: "لوحة ألوان",
  gradient: "تدرج",
  dimension: "مقاس",
  idea: "فكرة",
};

const TYPE_HREFS: Record<string, string> = {
  icon: "/icons",
  "video-template": "/video-templates",
  palette: "/colors",
  gradient: "/colors",
  dimension: "/sizes",
  idea: "/ideas",
};

function DownloadsPage() {
  const downloads = useDownloads();

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="التنزيلات"
        count={downloads.length}
        description="كل ما نزّلته من المكتبة — أيقونات SVG/PNG، تدرجات، وموجزات قوالب."
        actions={
          downloads.length > 0 ? (
            <button
              onClick={clearDownloads}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
            >
              <Trash2 className="size-3.5" /> مسح السجل
            </button>
          ) : undefined
        }
      />

      {downloads.length === 0 ? (
        <EmptyState
          icon={<Download className="size-6" />}
          title="لا توجد تنزيلات بعد"
          description="نزّل أي أيقونة أو تدرج أو موجز قالب وسيظهر هنا."
          action={
            <Link
              to="/icons"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              تصفّح الأيقونات
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          {downloads.map((d, i) => (
            <Link
              key={`${d.type}-${d.id}-${d.downloadedAt}-${i}`}
              to={TYPE_HREFS[d.type] ?? "/"}
              className="flex items-center gap-3 border-b border-border bg-card px-4 py-3 transition-colors last:border-b-0 hover:bg-accent/40"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-muted-foreground">
                <Download className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-foreground">{d.title}</span>
                <span className="block text-xs text-muted-foreground">
                  {TYPE_LABELS[d.type] ?? d.type} · {d.format}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(d.downloadedAt).toLocaleString("ar", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
