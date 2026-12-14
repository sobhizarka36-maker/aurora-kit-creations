import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shapes, LayoutGrid, Rows3, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { FilterBar, FilterSelect } from "@/components/filter-bar";
import { AssetGrid, type GridDensity } from "@/components/asset-grid";
import { IconCard } from "@/components/icon-card";
import { IconPreviewModal } from "@/components/preview-modal";
import { EmptyState } from "@/components/empty-state";
import { useFavorites } from "@/lib/favorites";
import { trackView } from "@/lib/recently-viewed";
import { iconAssets } from "@/data/assets";
import type { IconAsset } from "@/lib/types";

export const Route = createFileRoute("/icons")({
  head: () => ({
    meta: [
      { title: "مكتبة الأيقونات — AuroraKit" },
      {
        name: "description",
        content: "تصفّح وابحث في مكتبة أيقونات AuroraKit مع فلاتر التصنيف والنمط وتحميل SVG و PNG.",
      },
      { property: "og:title", content: "مكتبة الأيقونات — AuroraKit" },
      {
        property: "og:description",
        content: "تصفّح وابحث في مكتبة أيقونات AuroraKit مع فلاتر التصنيف والنمط وتحميل SVG و PNG.",
      },
    ],
  }),
  component: IconsPage,
});

function IconsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [style, setStyle] = useState("");
  const [sort, setSort] = useState("newest");
  const [density, setDensity] = useState<GridDensity>("comfortable");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selected, setSelected] = useState<IconAsset | null>(null);
  const { isFavorite } = useFavorites();

  const categories = useMemo(
    () => [...new Set(iconAssets.map((i) => i.category))].map((c) => ({ value: c, label: c })),
    [],
  );
  const styles = useMemo(
    () => [...new Set(iconAssets.map((i) => i.style))].map((s) => ({ value: s, label: s })),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = iconAssets.filter((i) => {
      if (category && i.category !== category) return false;
      if (style && i.style !== style) return false;
      if (onlyFavorites && !isFavorite("icon", i.id)) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt),
    );
  }, [query, category, style, sort, onlyFavorites, isFavorite]);

  const openIcon = (icon: IconAsset) => {
    setSelected(icon);
    trackView({ assetId: icon.id, assetType: "icon", title: icon.name, href: "/icons" });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="مكتبة الأيقونات"
        count={iconAssets.length}
        description="أيقونات متجهة عالية الجودة قابلة للنسخ والتحميل بصيغتي SVG و PNG."
      />

      <FilterBar>
        <div className="w-full sm:w-64">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالاسم أو الوسم…" />
        </div>
        <FilterSelect
          value={category}
          onChange={setCategory}
          options={categories}
          placeholder="التصنيف"
          allLabel="كل التصنيفات"
        />
        <FilterSelect
          value={style}
          onChange={setStyle}
          options={styles}
          placeholder="النمط"
          allLabel="كل الأنماط"
        />
        <FilterSelect
          value={sort}
          onChange={(v) => setSort(v || "newest")}
          options={[
            { value: "newest", label: "الأحدث" },
            { value: "name", label: "الاسم" },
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
        <div className="ms-auto flex items-center gap-1 rounded-lg border border-border p-0.5">
          <button
            onClick={() => setDensity("comfortable")}
            aria-label="عرض مريح"
            className={
              density === "comfortable"
                ? "rounded-md bg-accent p-1.5 text-foreground"
                : "p-1.5 text-muted-foreground"
            }
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            onClick={() => setDensity("compact")}
            aria-label="عرض مضغوط"
            className={
              density === "compact"
                ? "rounded-md bg-accent p-1.5 text-foreground"
                : "p-1.5 text-muted-foreground"
            }
          >
            <Rows3 className="size-4" />
          </button>
        </div>
      </FilterBar>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Shapes className="size-6" />}
          title="لا توجد نتائج مطابقة"
          description={"جرّب تعديل كلمات البحث أو إزالة بعض الفلاتر."}
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-muted-foreground">{filtered.length} نتيجة</p>
          <AssetGrid density={density} variant="icons">
            {filtered.map((icon) => (
              <IconCard key={icon.id} icon={icon} onOpen={openIcon} density={density} />
            ))}
          </AssetGrid>
        </>
      )}

      <IconPreviewModal icon={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
