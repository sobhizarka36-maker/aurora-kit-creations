import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, X, Clock, Palette, Ruler, Shapes, Clapperboard, Droplets } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  colorPalettes,
  dimensionPresets,
  iconAssets,
  videoTemplates,
  gradientAssets,
} from "@/data/assets";

const RECENT_KEY = "aurorakit:recent-searches";

type ResultCategory = "الكل" | "أيقونات" | "قوالب فيديو" | "ألوان" | "تدرجات" | "مقاسات";
const categories: ResultCategory[] = [
  "الكل",
  "أيقونات",
  "قوالب فيديو",
  "ألوان",
  "تدرجات",
  "مقاسات",
];

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ResultCategory, "الكل">;
  href: string;
  icon: typeof Palette;
}

const searchable: SearchResult[] = [
  ...iconAssets.map((i) => ({
    id: i.id,
    title: i.name,
    subtitle: `أيقونة · ${i.category} · ${i.tags.join("، ")}`,
    category: "أيقونات" as const,
    href: "/icons",
    icon: Shapes,
  })),
  ...videoTemplates.map((t) => ({
    id: t.id,
    title: t.title,
    subtitle: `قالب فيديو · ${t.platform ?? t.category} · ${t.tags.join("، ")}`,
    category: "قوالب فيديو" as const,
    href: "/video-templates",
    icon: Clapperboard,
  })),
  ...gradientAssets.map((g) => ({
    id: g.id,
    title: g.name,
    subtitle: `تدرج · ${g.category} · ${g.colors.join(" ")}`,
    category: "تدرجات" as const,
    href: "/colors",
    icon: Droplets,
  })),
  ...colorPalettes.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `لوحة ألوان · ${p.colors.length} ألوان`,
    category: "ألوان" as const,
    href: "/colors",
    icon: Palette,
  })),
  ...dimensionPresets.map((d) => ({
    id: d.id,
    title: d.name,
    subtitle: `مقاس · ${d.width}×${d.height}`,
    category: "مقاسات" as const,
    href: "/sizes",
    icon: Ruler,
  })),
];

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ResultCategory>("الكل");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (open) setRecent(readRecent());
  }, [open]);

  /* "/" focuses the search from anywhere */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !open &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const results = useMemo(() => {
    const q = query.trim();
    return searchable.filter((r) => {
      if (category !== "الكل" && r.category !== category) return false;
      if (!q) return true;
      return r.title.includes(q) || r.subtitle.includes(q);
    });
  }, [query, category]);

  const commitSearch = () => {
    const q = query.trim();
    if (!q) return;
    const next = [q, ...readRecent().filter((r) => r !== q)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    setRecent(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg">
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && commitSearch()}
            placeholder="ابحث عن أيقونات، قوالب، ألوان، مقاسات…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="مسح البحث"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex gap-1.5 border-b border-border px-4 py-2.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={
                category === c
                  ? "rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary"
                  : "rounded-full px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              }
            >
              {c}
            </button>
          ))}
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {!query && recent.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-[11px] font-bold text-muted-foreground">
                عمليات بحث سابقة
              </p>
              {recent.map((r) => (
                <button
                  key={r}
                  onClick={() => setQuery(r)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Clock className="size-3.5" /> {r}
                </button>
              ))}
            </div>
          )}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Search className="mx-auto mb-3 size-8 text-muted-foreground/40" />
              <p className="text-sm font-bold text-foreground">لا توجد نتائج</p>
              <p className="mt-1 text-xs text-muted-foreground">
                جرّب كلمة أخرى أو غيّر تصنيف البحث.
              </p>
            </div>
          ) : (
            <>
              <p className="px-2 py-1 text-[11px] text-muted-foreground">{results.length} نتيجة</p>
              {results.slice(0, 40).map((r) => (
                <Link
                  key={r.id}
                  to={r.href}
                  onClick={() => {
                    commitSearch();
                    onOpenChange(false);
                  }}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-muted-foreground">
                    <r.icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {r.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">{r.subtitle}</span>
                  </span>
                </Link>
              ))}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
