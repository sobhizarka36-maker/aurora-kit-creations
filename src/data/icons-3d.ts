import type { IconAsset } from "@/lib/types";

/**
 * إضافتان ثلاثيتا الأبعاد لا توجدان في الكتالوج الأساسي.
 * بقية مجموعة 3D السابقة كانت تكرارًا لأشكال موجودة أصلًا في
 * icons.ts، فحُذفت بعد تحويل الكتالوج كله إلى ثلاثي الأبعاد.
 */
export const icon3dAssets: IconAsset[] = [
  {
    id: "icon3d-cake",
    name: "كيك 3D",
    category: "طعام",
    style: "ثلاثي الأبعاد",
    lucideName: "Cake",
    tags: ["3D", "ثلاثي الأبعاد", "طعام"],
    createdAt: "2026-12-18",
  },
  {
    id: "icon3d-bookopen",
    name: "كتاب مفتوح 3D",
    category: "تعليم",
    style: "ثلاثي الأبعاد",
    lucideName: "BookOpen",
    tags: ["3D", "ثلاثي الأبعاد", "تعليم"],
    createdAt: "2026-12-22",
  },
];
