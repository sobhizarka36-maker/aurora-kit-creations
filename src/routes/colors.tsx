import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Palette, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { FilterBar, FilterSelect } from "@/components/filter-bar";
import { AssetGrid } from "@/components/asset-grid";
import { ColorCard } from "@/components/color-card";
import { GradientCard } from "@/components/gradient-card";
import { EmptyState } from "@/components/empty-state";
import { useFavorites } from "@/lib/favorites";
import { colorPalettes, gradientAssets } from "@/data/assets";

export const Route = createFileRoute("/colors")({
  head: () => ({
    meta: [
      { title: "الألوان والتدرجات — AuroraKit" },
      { name: "description", content: "لوحات ألوان وتدرجات جاهزة للتصميم مع نسخ فوري لصيغ HEX و RGB و CSS." },
      { property: "og:title", content: "الألوان والتدرجات — AuroraKit" },
      { property: "og:description", content: "لوحات ألوان وتدرجات جاهزة للتصميم مع نسخ فوري لصيغ HEX و RGB و CSS." },
    ],
  }),
  component: ColorsPage,
});

function ColorsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [style, setStyle] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const { isFavorite } = useFavorites();

  const categories = useMemo(
    () => [...new Set(colorPalettes.map((p) => p.category))].map((c) => ({ value: c, label: c })),
    [],
  );
  const styles = useMemo(
    () =>
      [...new Set(colorPalettes.map((p) => p.style).filter(Boolean) as string[])].map((s) => ({
        value: s,
        label: s,
      })),
    [],
  );

  const filteredPalettes = useMemo(() => {
    const q = query.trim();
    return colorPalettes.filter((p) => {
      if (category && p.category !== category) return false;
      if (style && p.style !== style) return false;
      if (onlyFavorites && !isFavorite("palette", p.id)) return false;
      if (!q) return true;
      return p.name.includes(q) || p.tags.some((t) => t.includes(q)) || p.colors.some((c) => c.includes(q));
    });
  }, [query, category, style, onlyFavorites, isFavorite]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="الألوان والتدرجات"
        count={colorPalettes.length + gradientAssets.length}
        description="لوحات ألوان متناسقة وتدرجات جاهزة — انسخ أي لون بصيغة HEX أو RGB أو CSS."
      />

      <FilterBar>
        <div className="w-full sm:w-64">
          <SearchInput value={query} onChange={setQuery} placeholder="ابحث بالاسم أو كود اللون…" />
        </div>
        <FilterSelect value={category} onChange={setCategory} options={categories} placeholder="التصنيف" allLabel="كل التصنيفات" />
        <FilterSelect value={style} onChange={setStyle} options={styles} placeholder="النمط" allLabel="كل الأنماط" />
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

      <h2 className="mb-3 text-sm font-black text-foreground">لوحات الألوان</h2>
      {filteredPalettes.length === 0 ? (
        <EmptyState icon={<Palette className="size-6" />} title="لا توجد لوحات مطابقة" description="جرّب تعديل البحث أو الفلاتر." />
      ) : (
        <AssetGrid>
          {filteredPalettes.map((p) => (
            <ColorCard key={p.id} palette={p} />
          ))}
        </AssetGrid>
      )}

      <h2 className="mb-3 mt-10 text-sm font-black text-foreground">التدرجات</h2>
      {gradientAssets.length === 0 ? (
        <EmptyState
          icon={<Palette className="size-6" />}
          title="لا توجد تدرجات بعد"
          description="ستضاف مكتبة التدرجات الجاهزة للتصدير في المرحلة القادمة."
        />
      ) : (
        <AssetGrid>
          {gradientAssets.map((g) => (
            <GradientCard key={g.id} gradient={g} />
          ))}
        </AssetGrid>
      )}
    </div>
  );
}
