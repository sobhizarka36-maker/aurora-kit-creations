import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sparkles,
  Copy,
  RefreshCw,
  Lightbulb,
  Eye,
  Type,
  Image as ImageIcon,
  Clapperboard,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { FilterSelect } from "@/components/filter-bar";
import { FavoriteButton } from "@/components/favorite-button";
import { EmptyState } from "@/components/empty-state";
import { IDEA_OPTIONS, generateIdeas } from "@/lib/idea-service";
import { trackView } from "@/lib/recently-viewed";
import type { IdeaInput, IdeaResult } from "@/lib/types";

export const Route = createFileRoute("/ideas")({
  head: () => ({
    meta: [
      { title: "مولّد الأفكار — AuroraKit" },
      {
        name: "description",
        content: "ولّد أفكار تصميم عربية كاملة: مفهوم، اتجاه بصري، نصوص، ألوان وبرومبتات جاهزة.",
      },
      { property: "og:title", content: "مولّد الأفكار — AuroraKit" },
      {
        property: "og:description",
        content: "أفكار تصميم كاملة حسب المجال والمنصة والأسلوب — فورًا ودون انتظار.",
      },
    ],
  }),
  component: IdeasPage,
});

const FIELDS: {
  key: keyof Omit<IdeaInput, "customDescription">;
  label: string;
  options: string[];
}[] = [
  { key: "contentType", label: "نوع المحتوى", options: IDEA_OPTIONS.contentTypes },
  { key: "platform", label: "المنصة", options: IDEA_OPTIONS.platforms },
  { key: "industry", label: "المجال", options: IDEA_OPTIONS.industries },
  { key: "goal", label: "الهدف", options: IDEA_OPTIONS.goals },
  { key: "visualStyle", label: "الأسلوب البصري", options: IDEA_OPTIONS.visualStyles },
  { key: "tone", label: "النبرة", options: IDEA_OPTIONS.tones },
  { key: "audience", label: "الجمهور", options: IDEA_OPTIONS.audiences },
  { key: "colorPreference", label: "تفضيل الألوان", options: IDEA_OPTIONS.colorPreferences },
];

function defaultInput(): IdeaInput {
  const first = (options: string[]) => options[0] ?? "";
  return {
    contentType: first(IDEA_OPTIONS.contentTypes),
    platform: first(IDEA_OPTIONS.platforms),
    industry: first(IDEA_OPTIONS.industries),
    goal: first(IDEA_OPTIONS.goals),
    visualStyle: first(IDEA_OPTIONS.visualStyles),
    tone: first(IDEA_OPTIONS.tones),
    audience: first(IDEA_OPTIONS.audiences),
    colorPreference: first(IDEA_OPTIONS.colorPreferences),
    customDescription: "",
  };
}

function copyText(text: string, label: string) {
  navigator.clipboard.writeText(text).then(() => toast.success(`تم نسخ ${label}`));
}

function IdeaCard({ idea }: { idea: IdeaResult }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div
        className="h-2"
        style={{
          background: `linear-gradient(90deg, ${idea.suggestedColors.join(", ")})`,
        }}
      />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-black leading-7 text-foreground">{idea.title}</h3>
          <FavoriteButton type="idea" id={idea.id} title={idea.title} />
        </div>

        <p className="text-sm leading-7 text-muted-foreground">{idea.concept}</p>

        <div className="space-y-3 text-xs leading-6">
          <p className="flex gap-2">
            <Eye className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <b className="text-foreground">الاتجاه البصري: </b>
              <span className="text-muted-foreground">{idea.visualDirection}</span>
            </span>
          </p>
          <p className="flex gap-2">
            <Type className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <b className="text-foreground">النص المقترح: </b>
              <span className="text-muted-foreground">«{idea.suggestedCopy}»</span>
            </span>
          </p>
          <p className="flex gap-2">
            <Layers className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <b className="text-foreground">الخطوط: </b>
              <span className="text-muted-foreground">{idea.suggestedTypography}</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5" dir="ltr">
          {idea.suggestedColors.map((c) => (
            <button
              key={c}
              onClick={() => copyText(c, c)}
              title={`نسخ ${c}`}
              className="h-8 flex-1 rounded-md border border-border transition-transform hover:scale-y-110"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {idea.recommendedAssets.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {idea.recommendedAssets.map((a) => (
              <span
                key={a}
                className="rounded-full bg-accent px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                {a}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto grid grid-cols-3 gap-1.5 pt-1">
          <button
            onClick={() =>
              copyText(
                `${idea.title}\n\n${idea.concept}\n\nالاتجاه البصري: ${idea.visualDirection}\nالنص: ${idea.suggestedCopy}\nالألوان: ${idea.suggestedColors.join(", ")}\nالخطوط: ${idea.suggestedTypography}`,
                "الفكرة كاملة",
              )
            }
            className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Copy className="size-3" /> الفكرة
          </button>
          <button
            onClick={() => copyText(idea.imagePrompt, "برومبت الصورة")}
            className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <ImageIcon className="size-3" /> برومبت صورة
          </button>
          <button
            onClick={() => copyText(idea.videoPrompt, "برومبت الفيديو")}
            className="flex items-center justify-center gap-1 rounded-md border border-border py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Clapperboard className="size-3" /> برومبت فيديو
          </button>
        </div>
      </div>
    </article>
  );
}

function IdeasPage() {
  const [input, setInput] = useState<IdeaInput>(defaultInput);
  const [ideas, setIdeas] = useState<IdeaResult[]>([]);
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    try {
      const results = await generateIdeas(input, 3);
      setIdeas(results);
      if (results[0]) {
        trackView({
          assetId: results[0].id,
          assetType: "idea",
          title: results[0].title,
          href: "/ideas",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="مولّد الأفكار"
        description="اختر المجال والمنصة والأسلوب، واحصل على 3 أفكار تصميم عربية كاملة بزوايا مختلفة — كل إعادة توليد تعطيك أفكارًا جديدة."
      />

      <section className="mb-8 rounded-2xl border border-border bg-card p-5">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {FIELDS.map((field) => (
            <label key={field.key} className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-muted-foreground">{field.label}</span>
              <FilterSelect
                value={input[field.key]}
                onChange={(v) => v && setInput((prev) => ({ ...prev, [field.key]: v }))}
                options={field.options.map((o) => ({ value: o, label: o }))}
                placeholder={field.label}
                allLabel={field.options[0] ?? field.label}
                className="w-full"
              />
            </label>
          ))}
        </div>
        <label className="mt-4 flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted-foreground">
            وصف إضافي (اختياري) — منتجك أو حملتك بجملة واحدة
          </span>
          <input
            value={input.customDescription ?? ""}
            onChange={(e) => setInput((prev) => ({ ...prev, customDescription: e.target.value }))}
            placeholder="مثال: إطلاق عطر صيفي جديد للشباب بسعر مخفّض"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/50"
          />
        </label>
        <button
          onClick={generate}
          disabled={busy}
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-black text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:px-8"
        >
          {ideas.length ? <RefreshCw className="size-4" /> : <Sparkles className="size-4" />}
          {busy ? "جارٍ التوليد…" : ideas.length ? "ولّد أفكارًا جديدة" : "ولّد 3 أفكار"}
        </button>
      </section>

      {ideas.length === 0 ? (
        <EmptyState
          icon={<Lightbulb className="size-6" />}
          title="أفكارك ستظهر هنا"
          description="اضبط الخيارات بالأعلى وكبس زر التوليد — كل فكرة تشمل مفهومًا واتجاهًا بصريًا ونصًا وألوانًا وبرومبتات جاهزة."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  );
}
