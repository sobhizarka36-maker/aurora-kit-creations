import { downloadText } from "./downloads";
import type { VideoTemplate } from "./types";

/** Build a ready-to-execute production brief for a video template. */
export function templateBrief(template: VideoTemplate): string {
  const lines = [
    `قالب فيديو: ${template.title}`,
    `التصنيف: ${template.category}${template.platform ? ` · المنصة: ${template.platform}` : ""}`,
    `النسبة: ${template.aspectRatio} · المدة: ${template.duration} ثانية`,
    "",
  ];
  if (template.description) lines.push("الوصف:", template.description, "");
  if (template.hook) lines.push(`الخطاف الافتتاحي (أول ثانية): ${template.hook}`, "");
  if (template.scenes?.length) {
    lines.push("المشاهد بالترتيب:");
    template.scenes.forEach((scene, i) => lines.push(`${i + 1}. ${scene}`));
    lines.push("");
  }
  if (template.gradient?.length) {
    lines.push(`ألوان الخلفية المقترحة: ${template.gradient.join(" ← ")}`, "");
  }
  lines.push(
    "خطوات التنفيذ في Canva/CapCut:",
    `1. أنشئ مشروعًا بنسبة ${template.aspectRatio}.`,
    "2. طبّق تدرج الخلفية وأضف النص الافتتاحي بخط عربي عريض (Cairo ExtraBold).",
    "3. رتّب المشاهد كما في الأعلى مع انتقالات سريعة على إيقاع الموسيقى.",
    "4. اختم بدعوة واضحة لاتخاذ إجراء وشعارك.",
    "",
    "— AuroraKit",
  );
  return lines.join("\n");
}

export function downloadTemplateBrief(template: VideoTemplate) {
  downloadText(templateBrief(template), `${template.id}-brief.txt`, {
    type: "video-template",
    id: template.id,
    title: template.title,
    format: "موجز TXT",
  });
}
