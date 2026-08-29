import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Shapes,
  Clapperboard,
  Palette,
  Ruler,
  Sparkles,
  Search,
  History,
  TrendingUp,
  Star,
  Wand2,
} from "lucide-react";
import { QuickActionCard } from "@/components/quick-action-card";
import { EmptyState } from "@/components/empty-state";
import { GlobalSearch } from "@/components/global-search";
import { useRecentlyViewed } from "@/lib/recently-viewed";
import { iconAssets, videoTemplates, colorPalettes, dimensionPresets } from "@/data/assets";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم — AuroraKit" },
      {
        name: "description",
        content: "منصة أصول التصميم: أيقونات، قوالب فيديو، لوحات ألوان، مقاسات ومولّد أفكار في مكان واحد.",
      },
      { property: "og:title", content: "لوحة التحكم — AuroraKit" },
      {
        property: "og:description",
        content: "منصة أصول التصميم: أيقونات، قوالب فيديو، لوحات ألوان، مقاسات ومولّد أفكار في مكان واحد.",
      },
    ],
  }),
  component: Dashboard,
});

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-foreground">
      <span className="text-primary">{icon}</span>
      {title}
    </h2>
  );
}

function Dashboard() {
  const [searchOpen, setSearchOpen] = useState(false);
  const recent = useRecentlyViewed();

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero */}
      <section className="mb-10 rounded-3xl border border-border bg-card/60 px-6 py-10 sm:px-10">
        <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
          كل ما تحتاجه لتصمّم أسرع.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
          مكتبة أصول احترافية واحدة للمصممين — أيقونات، قوالب فيديو، لوحات ألوان وتدرجات، مقاسات
          المنصات، وأدوات إبداعية مدعومة بالذكاء الاصطناعي.
        </p>
        <button
          onClick={() => setSearchOpen(true)}
          className="mt-6 flex h-11 w-full max-w-lg items-center gap-2.5 rounded-xl border border-border bg-background px-4 text-sm text-muted-foreground transition-colors hover:border-primary/40"
        >
          <Search className="size-4" />
          ابحث عن أصل، لون، مقاس…
        </button>
      </section>

      {/* Quick access */}
      <section className="mb-10">
        <SectionTitle icon={<Wand2 className="size-5" />} title="وصول سريع" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard to="/icons" icon={<Shapes className="size-5" />} title="الأيقونات" description="مكتبة أيقونات SVG و PNG قابلة للبحث والتصفية." />
          <QuickActionCard to="/video-templates" icon={<Clapperboard className="size-5" />} title="قوالب الفيديو" description="قوالب جاهزة للريلز والتيك توك واليوتيوب." />
          <QuickActionCard to="/colors" icon={<Palette className="size-5" />} title="الألوان والتدرجات" description="لوحات متناسقة مع نسخ HEX و RGB و CSS." />
          <QuickActionCard to="/sizes" icon={<Ruler className="size-5" />} title="المقاسات" description="أبعاد دقيقة لكل منصة ومقاسات الطباعة." />
          <QuickActionCard to="/ideas" icon={<Sparkles className="size-5" />} title="مولّد الأفكار AI" description="أفكار تصميم كاملة مع اتجاه بصري ونصوص." />
        </div>
      </section>

      {/* Popular */}
      <section className="mb-10">
        <SectionTitle icon={<TrendingUp className="size-5" />} title="الأصول الأكثر استخداماً" />
        <EmptyState
          title="لا توجد بيانات استخدام بعد"
          description="ستظهر هنا الأصول الأكثر تحميلاً بمجرد ربط مكتبة الأصول الحقيقية وتتبّع الاستخدام."
        />
      </section>

      {/* New */}
      <section className="mb-10">
        <SectionTitle icon={<Star className="size-5" />} title="أصول جديدة" />
        {iconAssets.length + videoTemplates.length === 0 ? (
          <EmptyState
            title="لم تُضف أصول جديدة بعد"
            description="مكتبة الأيقونات وقوالب الفيديو قيد الإعداد — ستظهر الإضافات الجديدة هنا تلقائياً."
            action={
              <Link
                to="/colors"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                تصفّح الألوان المتاحة
              </Link>
            }
          />
        ) : null}
      </section>

      {/* Recently viewed */}
      <section className="mb-10">
        <SectionTitle icon={<History className="size-5" />} title="شوهدت مؤخراً" />
        {recent.length === 0 ? (
          <EmptyState
            title="لا يوجد سجل مشاهدة"
            description="الأصول التي تفتحها ستظهر هنا لتعود إليها بسرعة."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recent.slice(0, 6).map((r) => (
              <Link
                key={`${r.assetType}-${r.assetId}`}
                to={r.href}
                className="rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-primary/40"
              >
                <p className="truncate text-sm font-bold text-foreground">{r.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{r.assetType}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick tools */}
      <section>
        <SectionTitle icon={<Sparkles className="size-5" />} title="أدوات سريعة" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-bold text-foreground">لوحات ألوان جاهزة</p>
            <p className="mt-1 text-xs text-muted-foreground">{colorPalettes.length} لوحة متاحة الآن</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-bold text-foreground">مقاسات المنصات</p>
            <p className="mt-1 text-xs text-muted-foreground">{dimensionPresets.length} مقاس دقيق</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-bold text-foreground">مولّد الأفكار</p>
            <p className="mt-1 text-xs text-muted-foreground">بانتظار ربط محرك الذكاء الاصطناعي</p>
          </div>
        </div>
      </section>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
