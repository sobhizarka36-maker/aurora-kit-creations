import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clapperboard, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { FilterBar, FilterSelect } from "@/components/filter-bar";
import { AssetGrid } from "@/components/asset-grid";
import { VideoTemplateCard } from "@/components/video-template-card";
import { VideoPreviewModal } from "@/components/preview-modal";
import { EmptyState } from "@/components/empty-state";
import { useFavorites } from "@/lib/favorites";
import { trackView } from "@/lib/recently-viewed";
import { videoTemplates } from "@/data/assets";
import type { VideoTemplate } from "@/lib/types";

export const Route = createFileRoute("/video-templates")({
  head: () => ({
    meta: [
      { title: "قوالب الفيديو — AuroraKit" },
      {
        name: "description",
        content:
          "مكتبة قوالب فيديو احترافية للريلز والتيك توك واليوتيوب مع فلاتر النسبة والمدة والتصنيف.",
      },
      { property: "og:title", content: "قوالب الفيديو — AuroraKit" },
      {
        property: "og:description",
        content:
          "مكتبة قوالب فيديو احترافية للريلز والتيك توك واليوتيوب مع فلاتر النسبة والمدة والتصنيف.",
      },
    ],
  }),
  component: VideoTemplatesPage,
});

const templateCategories = [
  "Social Media",
  "Reels",
  "TikTok",
  "YouTube",
  "Product Ads",
  "Gaming",
  "Corporate",
  "Cinematic",
  "Intro / Outro",
  "Promotions",
];

const aspectRatios = ["9:16", "1:1", "4:5", "16:9"];

function VideoTemplatesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [aspect, setAspect] = useState("");
  const [duration, setDuration] = useState("");
  const [sort, setSort] = useState("newest");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selected, setSelected] = useState<VideoTemplate | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const { isFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = videoTemplates.filter((t) => {
      if (category && t.category !== category) return false;
      if (aspect && t.aspectRatio !== aspect) return false;
      if (duration === "short" && t.duration > 15) return false;
      if (duration === "medium" && (t.duration <= 15 || t.duration > 30)) return false;
      if (duration === "long" && t.duration <= 30) return false;
      if (onlyFavorites && !isFavorite("video-template", t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) =>
      sort === "title" ? a.title.localeCompare(b.title) : b.createdAt.localeCompare(a.createdAt),
    );
  }, [query, category, aspect, duration, sort, onlyFavorites, isFavorite]);

  const preview = (t: VideoTemplate, play = false) => {
    setAutoPlay(play);
    setSelected(t);
    trackView({
      assetId: t.id,
      assetType: "video-template",
      title: t.title,
      href: "/video-templates",
    });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="قوالب الفيديو"
        count={videoTemplates.length}
        description="قوالب فيديو بستوري بورد كامل مصنّفة حسب المنصة والنسبة والمدة — عاين ونزّل موجز التنفيذ."
      />

      <FilterBar>
        <div className="w-full sm:w-64">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث في القوالب…" />
        </div>
        <FilterSelect
          value={category}
          onChange={setCategory}
          options={templateCategories.map((c) => ({ value: c, label: c }))}
          placeholder="التصنيف"
          allLabel="كل التصنيفات"
          className="w-44"
        />
        <FilterSelect
          value={aspect}
          onChange={setAspect}
          options={aspectRatios.map((a) => ({ value: a, label: a }))}
          placeholder="النسبة"
          allLabel="كل النسب"
          className="w-32"
        />
        <FilterSelect
          value={duration}
          onChange={setDuration}
          options={[
            { value: "short", label: "أقل من 15 ثانية" },
            { value: "medium", label: "15–30 ثانية" },
            { value: "long", label: "أكثر من 30 ثانية" },
          ]}
          placeholder="المدة"
          allLabel="كل المدد"
          className="w-40"
        />
        <FilterSelect
          value={sort}
          onChange={(v) => setSort(v || "newest")}
          options={[
            { value: "newest", label: "الأحدث" },
            { value: "title", label: "العنوان" },
          ]}
          placeholder="الترتيب"
          allLabel="الأحدث"
          className="w-32"
        />
        <button
          onClick={() => setOnlyFavorites((f) => !f)}
          className={
            onlyFavorites
              ? "flex h-9 items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 text-xs font-bold text-primary"
              : "flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          <Heart className="size-3.5" /> المفضلة
        </button>
      </FilterBar>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Clapperboard className="size-6" />}
          title="لا توجد نتائج مطابقة"
          description={"جرّب تعديل الفلاتر أو كلمات البحث."}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">{filtered.length} قالب</p>
          <AssetGrid>
            {filtered.map((t) => (
              <VideoTemplateCard key={t.id} template={t} onPreview={preview} />
            ))}
          </AssetGrid>
        </>
      )}

      <VideoPreviewModal
        template={selected}
        autoPlay={autoPlay}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
