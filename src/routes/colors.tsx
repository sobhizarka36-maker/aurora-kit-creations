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
      {
        name: "description",
        content: "لوحات ألوان وتدرجات جاهزة للتصميم مع نسخ فوري لصيغ HEX و RGB و CSS.",
      },
      { property: "og:title", content: "الألوان والتدرجات — AuroraKit" },
      {
        property: "og:description",
        content: "لوحات ألوان وتدرجات جاهزة للتصميم مع نسخ فوري لصيغ HEX و RGB و CSS.",
      },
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
    () =>
      [...new Set([...colorPalettes, ...gradientAssets].map((p) => p.category))].map((c) => ({
        value: c,
        label: c,
      })),
    [],
  );
  const styles = useMemo(
    () =>
      [
        ...new Set(
          [...colorPalettes, ...gradientAssets].map((p) => p.style).filter(Boolean) as string[],
        ),
      ].map((s) => ({ value: s, label: s })),
    [],
  );

  const matches = (name: string, tags: string[], colors: string[]) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      name.toLowerCase().includes(q) ||
      tags.some((t) => t.toLowerCase().includes(q)) ||
      colors.some((c) => c.toLowerCase().includes(q))
    );
  };

  const filteredPalettes = useMemo(
    () =>
      colorPalettes.filter((p) => {
        if (category && p.category !== category) return false;
        if (style && p.style !== style) return false;
        if (onlyFavorites && !isFavorite("palette", p.id)) return false;
        return matches(p.name, p.tags, p.colors);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, category, style, onlyFavorites, isFavorite],
  );

  const filteredGradients = useMemo(
    () =>
      gradientAssets.filter((g) => {
        if (category && g.category !== category) return false;
        if (style && g.style !== style) return false;
        if (onlyFavorites && !isFavorite("gradient", g.id)) return false;
        return matches(g.name, g.tags, g.colors);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, category, style, onlyFavorites, isFavorite],
  );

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

      <h2 className="mb-3 text-sm font-black text-foreground">
        لوحات الألوان <span className="text-muted-foreground">({filteredPalettes.length})</span>
      </h2>
      {filteredPalettes.length === 0 ? (
        <EmptyState
          icon={<Palette className="size-6" />}
          title="لا توجد لوحات مطابقة"
          description="جرّب تعديل البحث أو الفلاتر."
        />
      ) : (
        <AssetGrid>
          {filteredPalettes.map((p) => (
            <ColorCard key={p.id} palette={p} />
          ))}
        </AssetGrid>
      )}

      <h2 className="mb-3 mt-10 text-sm font-black text-foreground">
        التدرجات <span className="text-muted-foreground">({filteredGradients.length})</span>
      </h2>
      {filteredGradients.length === 0 ? (
        <EmptyState
          icon={<Palette className="size-6" />}
          title="لا توجد تدرجات مطابقة"
          description="جرّب تعديل البحث أو الفلاتر."
        />
      ) : (
        <AssetGrid>
          {filteredGradients.map((g) => (
            <GradientCard key={g.id} gradient={g} />
          ))}
        </AssetGrid>
      )}
    </div>
  );
}
