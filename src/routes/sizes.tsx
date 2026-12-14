import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Ruler, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { FilterBar, FilterSelect } from "@/components/filter-bar";
import { AssetGrid } from "@/components/asset-grid";
import { DimensionCard } from "@/components/dimension-card";
import { EmptyState } from "@/components/empty-state";
import { useFavorites } from "@/lib/favorites";
import { dimensionPresets, dimensionCategories } from "@/data/assets";

export const Route = createFileRoute("/sizes")({
  head: () => ({
    meta: [
      { title: "المقاسات والأبعاد — AuroraKit" },
      {
        name: "description",
        content: "دليل مقاسات دقيق لإنستغرام وتيك توك ويوتيوب وفيسبوك ولينكدإن والطباعة.",
      },
      { property: "og:title", content: "المقاسات والأبعاد — AuroraKit" },
      {
        property: "og:description",
        content: "دليل مقاسات دقيق لإنستغرام وتيك توك ويوتيوب وفيسبوك ولينكدإن والطباعة.",
      },
    ],
  }),
  component: SizesPage,
});

function SizesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const { isFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dimensionPresets.filter((d) => {
      if (category && d.category !== category) return false;
      if (onlyFavorites && !isFavorite("dimension", d.id)) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.platform.toLowerCase().includes(q) ||
        `${d.width}x${d.height}`.includes(q)
      );
    });
  }, [query, category, onlyFavorites, isFavorite]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="المقاسات والأبعاد"
        count={dimensionPresets.length}
        description="أبعاد دقيقة ومحدّثة لكل منصة — انسخ المقاس واستخدمه مباشرة في أداة التصميم."
      />

      <FilterBar>
        <div className="w-full sm:w-64">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالاسم أو المنصة…" />
        </div>
        <FilterSelect
          value={category}
          onChange={setCategory}
          options={dimensionCategories.map((c) => ({ value: c, label: c }))}
          placeholder="المنصة"
          allLabel="كل المنصات"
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
          icon={<Ruler className="size-6" />}
          title="لا توجد مقاسات مطابقة"
          description="جرّب تعديل البحث أو اختيار منصة أخرى."
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">{filtered.length} مقاس</p>
          <AssetGrid>
            {filtered.map((d) => (
              <DimensionCard key={d.id} preset={d} />
            ))}
          </AssetGrid>
        </>
      )}
    </div>
  );
}
