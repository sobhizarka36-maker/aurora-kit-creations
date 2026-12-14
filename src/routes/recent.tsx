import { createFileRoute, Link } from "@tanstack/react-router";
import { History, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { useRecentlyViewed } from "@/lib/recently-viewed";

export const Route = createFileRoute("/recent")({
  head: () => ({
    meta: [
      { title: "شوهدت مؤخرًا — AuroraKit" },
      { name: "description", content: "سجل الأصول والأفكار التي فتحتها مؤخرًا." },
    ],
  }),
  component: RecentPage,
});

const TYPE_LABELS: Record<string, string> = {
  icon: "أيقونة",
  "video-template": "قالب فيديو",
  palette: "لوحة ألوان",
  gradient: "تدرج",
  dimension: "مقاس",
  idea: "فكرة",
};

function RecentPage() {
  const recent = useRecentlyViewed();

  const clearAll = () => {
    localStorage.removeItem("aurorakit:recently-viewed");
    window.dispatchEvent(new Event("aurorakit:recently-viewed-changed"));
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="شوهدت مؤخرًا"
        count={recent.length}
        description="آخر الأصول والأفكار التي فتحتها — ارجع إليها بكبسة واحدة."
        actions={
          recent.length > 0 ? (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
            >
              <Trash2 className="size-3.5" /> مسح السجل
            </button>
          ) : undefined
        }
      />

      {recent.length === 0 ? (
        <EmptyState
          icon={<History className="size-6" />}
          title="لا يوجد سجل مشاهدة بعد"
          description="الأصول التي تفتحها ستظهر هنا تلقائيًا."
          action={
            <Link
              to="/"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              إلى لوحة التحكم
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
          {recent.map((r) => (
            <Link
              key={`${r.assetType}-${r.assetId}-${r.timestamp}`}
              to={r.href}
              className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <p className="truncate text-sm font-bold text-foreground">{r.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {TYPE_LABELS[r.assetType] ?? r.assetType} ·{" "}
                {new Date(r.timestamp).toLocaleString("ar", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
