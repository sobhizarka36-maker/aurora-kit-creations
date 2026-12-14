import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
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
import { AssetGrid } from "@/components/asset-grid";
import { IconCard } from "@/components/icon-card";
import { VideoTemplateCard } from "@/components/video-template-card";
import { GradientCard } from "@/components/gradient-card";
import { IconPreviewModal, VideoPreviewModal } from "@/components/preview-modal";
import { useRecentlyViewed, trackView } from "@/lib/recently-viewed";
import {
  iconAssets,
  videoTemplates,
  colorPalettes,
  gradientAssets,
  dimensionPresets,
} from "@/data/assets";
import type { IconAsset, VideoTemplate } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم — AuroraKit" },
      {
        name: "description",
        content:
          "منصة أصول التصميم: أيقونات، قوالب فيديو، لوحات ألوان، مقاسات ومولّد أفكار في مكان واحد.",
      },
      { property: "og:title", content: "لوحة التحكم — AuroraKit" },
      {
        property: "og:description",
        content:
          "منصة أصول التصميم: أيقونات، قوالب فيديو، لوحات ألوان، مقاسات ومولّد أفكار في مكان واحد.",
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

const TYPE_LABELS: Record<string, string> = {
  icon: "أيقونة",
  "video-template": "قالب فيديو",
  palette: "لوحة ألوان",
  gradient: "تدرج",
  dimension: "مقاس",
  idea: "فكرة",
};

function Dashboard() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<IconAsset | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoTemplate | null>(null);
  const [videoAutoPlay, setVideoAutoPlay] = useState(false);
  const recent = useRecentlyViewed();

  const featuredIcons = useMemo(() => iconAssets.filter((_, i) => i % 17 === 0).slice(0, 8), []);
  const featuredTemplates = useMemo(() => videoTemplates.slice(0, 4), []);
  const featuredGradients = useMemo(
    () => gradientAssets.filter((_, i) => i % 9 === 0).slice(0, 4),
    [],
  );
  const newest = useMemo(
    () =>
      [
        ...iconAssets.map((i) => ({ kind: "icon" as const, asset: i, createdAt: i.createdAt })),
        ...videoTemplates.map((t) => ({
          kind: "video" as const,
          asset: t,
          createdAt: t.createdAt,
        })),
      ]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 4),
    [],
  );

  const openIcon = (icon: IconAsset) => {
    setSelectedIcon(icon);
    trackView({ assetId: icon.id, assetType: "icon", title: icon.name, href: "/icons" });
  };
  const openVideo = (t: VideoTemplate, autoPlay = false) => {
    setVideoAutoPlay(autoPlay);
    setSelectedVideo(t);
    trackView({
      assetId: t.id,
      assetType: "video-template",
      title: t.title,
      href: "/video-templates",
    });
  };

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero */}
      <section className="mb-10 rounded-3xl border border-border bg-card/60 px-6 py-10 sm:px-10">
        <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
          كل ما تحتاجه لتصمّم أسرع.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
          مكتبة أصول احترافية واحدة للمصممين — {iconAssets.length} أيقونة، {videoTemplates.length}{" "}
          قالب فيديو، {colorPalettes.length} لوحة ألوان و{gradientAssets.length} تدرجًا،{" "}
          {dimensionPresets.length} مقاس منصة، ومولّد أفكار عربي فوري.
        </p>
        <button
          onClick={() => setSearchOpen(true)}
          className="mt-6 flex h-11 w-full max-w-lg items-center gap-2.5 rounded-xl border border-border bg-background px-4 text-sm text-muted-foreground transition-colors hover:border-primary/40"
        >
          <Search className="size-4" />
          ابحث عن أيقونة، قالب، لون، مقاس…
        </button>
      </section>

      {/* Quick access */}
      <section className="mb-10">
        <SectionTitle icon={<Wand2 className="size-5" />} title="وصول سريع" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
          <QuickActionCard
            to="/icons"
            icon={<Shapes className="size-5" />}
            title="الأيقونات"
            description={`${iconAssets.length} أيقونة ثلاثية الأبعاد SVG وPNG قابلة للبحث والتصفية والتنزيل.`}
          />
          <QuickActionCard
            to="/video-templates"
            icon={<Clapperboard className="size-5" />}
            title="قوالب الفيديو"
            description={`${videoTemplates.length} قالبًا للريلز والتيك توك واليوتيوب مع ستوري بورد.`}
          />
          <QuickActionCard
            to="/colors"
            icon={<Palette className="size-5" />}
            title="الألوان والتدرجات"
            description={`${colorPalettes.length} لوحة و${gradientAssets.length} تدرجًا مع نسخ HEX وCSS وتنزيل PNG.`}
          />
          <QuickActionCard
            to="/sizes"
            icon={<Ruler className="size-5" />}
            title="المقاسات"
            description={`${dimensionPresets.length} مقاسًا دقيقًا لكل منصة ومقاسات الطباعة.`}
          />
          <QuickActionCard
            to="/ideas"
            icon={<Sparkles className="size-5" />}
            title="مولّد الأفكار"
            description="أفكار تصميم عربية كاملة مع اتجاه بصري ونصوص وبرومبتات."
          />
        </div>
      </section>

      {/* Featured */}
      <section className="mb-10">
        <SectionTitle icon={<TrendingUp className="size-5" />} title="مختارات مميزة" />
        <AssetGrid density="compact" variant="icons" className="mb-4">
          {featuredIcons.map((icon) => (
            <IconCard key={icon.id} icon={icon} onOpen={openIcon} density="compact" />
          ))}
        </AssetGrid>
        <AssetGrid>
          {featuredTemplates.map((t) => (
            <VideoTemplateCard key={t.id} template={t} onPreview={openVideo} />
          ))}
        </AssetGrid>
      </section>

      {/* New */}
      <section className="mb-10">
        <SectionTitle icon={<Star className="size-5" />} title="أحدث الإضافات" />
        <AssetGrid className="mb-4">
          {newest.map((item) =>
            item.kind === "icon" ? (
              <IconCard key={item.asset.id} icon={item.asset} onOpen={openIcon} />
            ) : (
              <VideoTemplateCard key={item.asset.id} template={item.asset} onPreview={openVideo} />
            ),
          )}
        </AssetGrid>
        <AssetGrid>
          {featuredGradients.map((g) => (
            <GradientCard key={g.id} gradient={g} />
          ))}
        </AssetGrid>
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
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
            {recent.slice(0, 6).map((r) => (
              <Link
                key={`${r.assetType}-${r.assetId}`}
                to={r.href}
                className="rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-primary/40"
              >
                <p className="truncate text-sm font-bold text-foreground">{r.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {TYPE_LABELS[r.assetType] ?? r.assetType}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick tools */}
      <section>
        <SectionTitle icon={<Sparkles className="size-5" />} title="أدوات سريعة" />
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <Link
            to="/colors"
            className="rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/40 sm:p-4"
          >
            <p className="text-xs font-bold text-foreground sm:text-sm">لوحات ألوان وتدرجات</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {colorPalettes.length} لوحة و{gradientAssets.length} تدرجًا جاهزة الآن
            </p>
          </Link>
          <Link
            to="/sizes"
            className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          >
            <p className="text-sm font-bold text-foreground">مقاسات المنصات</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dimensionPresets.length} مقاس دقيق
            </p>
          </Link>
          <Link
            to="/ideas"
            className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          >
            <p className="text-sm font-bold text-foreground">مولّد الأفكار</p>
            <p className="mt-1 text-xs text-muted-foreground">3 أفكار عربية كاملة بكبسة واحدة</p>
          </Link>
        </div>
      </section>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <IconPreviewModal icon={selectedIcon} onClose={() => setSelectedIcon(null)} />
      <VideoPreviewModal
        template={selectedVideo}
        autoPlay={videoAutoPlay}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
