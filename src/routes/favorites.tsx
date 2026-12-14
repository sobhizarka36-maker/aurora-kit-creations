import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AssetGrid } from "@/components/asset-grid";
import { IconCard } from "@/components/icon-card";
import { VideoTemplateCard } from "@/components/video-template-card";
import { ColorCard } from "@/components/color-card";
import { GradientCard } from "@/components/gradient-card";
import { DimensionCard } from "@/components/dimension-card";
import { IconPreviewModal, VideoPreviewModal } from "@/components/preview-modal";
import { EmptyState } from "@/components/empty-state";
import { useFavorites, toggleFavorite } from "@/lib/favorites";
import {
  iconAssets,
  videoTemplates,
  colorPalettes,
  gradientAssets,
  dimensionPresets,
} from "@/data/assets";
import type { IconAsset, VideoTemplate } from "@/lib/types";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "المفضلة — AuroraKit" },
      { name: "description", content: "كل الأصول التي حفظتها في مفضلتك بمكان واحد." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites } = useFavorites();
  const [selectedIcon, setSelectedIcon] = useState<IconAsset | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoTemplate | null>(null);
  const [videoAutoPlay, setVideoAutoPlay] = useState(false);

  const favIcons = iconAssets.filter((i) =>
    favorites.some((f) => f.type === "icon" && f.id === i.id),
  );
  const favVideos = videoTemplates.filter((t) =>
    favorites.some((f) => f.type === "video-template" && f.id === t.id),
  );
  const favPalettes = colorPalettes.filter((p) =>
    favorites.some((f) => f.type === "palette" && f.id === p.id),
  );
  const favGradients = gradientAssets.filter((g) =>
    favorites.some((f) => f.type === "gradient" && f.id === g.id),
  );
  const favDimensions = dimensionPresets.filter((d) =>
    favorites.some((f) => f.type === "dimension" && f.id === d.id),
  );
  const favIdeas = favorites.filter((f) => f.type === "idea");
  const total =
    favIcons.length +
    favVideos.length +
    favPalettes.length +
    favGradients.length +
    favDimensions.length +
    favIdeas.length;

  const clearAll = () =>
    favorites.forEach((f) => toggleFavorite({ type: f.type, id: f.id, title: f.title }));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="المفضلة"
        count={total}
        description="الأصول والأفكار التي حفظتها — محفوظة على جهازك ومتاحة فورًا."
        actions={
          total > 0 ? (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
            >
              <Trash2 className="size-3.5" /> مسح الكل
            </button>
          ) : undefined
        }
      />

      {total === 0 ? (
        <EmptyState
          icon={<Heart className="size-6" />}
          title="لا توجد عناصر مفضلة بعد"
          description="كبس قلب أي أيقونة أو قالب أو لوحة ألوان وستظهر هنا."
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
        <div className="space-y-10">
          {favIcons.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                الأيقونات ({favIcons.length})
              </h2>
              <AssetGrid density="compact" variant="icons">
                {favIcons.map((icon) => (
                  <IconCard key={icon.id} icon={icon} onOpen={setSelectedIcon} density="compact" />
                ))}
              </AssetGrid>
            </section>
          )}
          {favVideos.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                قوالب الفيديو ({favVideos.length})
              </h2>
              <AssetGrid>
                {favVideos.map((t) => (
                  <VideoTemplateCard
                    key={t.id}
                    template={t}
                    onPreview={(t, play) => {
                      setVideoAutoPlay(Boolean(play));
                      setSelectedVideo(t);
                    }}
                  />
                ))}
              </AssetGrid>
            </section>
          )}
          {favPalettes.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                لوحات الألوان ({favPalettes.length})
              </h2>
              <AssetGrid>
                {favPalettes.map((p) => (
                  <ColorCard key={p.id} palette={p} />
                ))}
              </AssetGrid>
            </section>
          )}
          {favGradients.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                التدرجات ({favGradients.length})
              </h2>
              <AssetGrid>
                {favGradients.map((g) => (
                  <GradientCard key={g.id} gradient={g} />
                ))}
              </AssetGrid>
            </section>
          )}
          {favDimensions.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                المقاسات ({favDimensions.length})
              </h2>
              <AssetGrid>
                {favDimensions.map((d) => (
                  <DimensionCard key={d.id} preset={d} />
                ))}
              </AssetGrid>
            </section>
          )}
          {favIdeas.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-black text-foreground">
                الأفكار المحفوظة ({favIdeas.length})
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
                {favIdeas.map((f) => (
                  <div key={f.id} className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-sm font-bold leading-6 text-foreground">{f.title}</p>
                    <Link to="/ideas" className="mt-2 inline-block text-xs font-bold text-primary">
                      توليد أفكار جديدة ←
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <IconPreviewModal icon={selectedIcon} onClose={() => setSelectedIcon(null)} />
      <VideoPreviewModal
        template={selectedVideo}
        autoPlay={videoAutoPlay}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
