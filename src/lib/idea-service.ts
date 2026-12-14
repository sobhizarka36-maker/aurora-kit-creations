import type { IdeaInput, IdeaResult } from "./types";

/**
 * AuroraKit local idea engine.
 *
 * A fully client-side, template-and-bank driven generator: no backend,
 * no API key, works offline. Ideas are composed from curated Arabic
 * content banks (industries, goals, visual styles, tones, audiences,
 * platforms, color palettes, Arabic type pairings) using a seeded RNG.
 *
 * The seed is derived from the input plus a module-level generation
 * counter, so regenerating with identical inputs yields genuinely
 * different ideas, while the ideas inside one batch are forced onto
 * distinct creative angles (no near-duplicates).
 *
 * If a real AI backend is connected later, swap the body of
 * `generateIdeas` for an API call — the UI contract stays identical.
 */

/** Kept for backward compatibility with the Phase-1 UI state. */
export class IdeaServiceNotConnectedError extends Error {
  constructor() {
    super("AI idea engine is not connected yet.");
    this.name = "IdeaServiceNotConnectedError";
  }
}

/* ─── Selectable options (Arabic, UI-facing) ─────────────────────── */

export const IDEA_OPTIONS: {
  contentTypes: string[];
  platforms: string[];
  industries: string[];
  goals: string[];
  visualStyles: string[];
  tones: string[];
  audiences: string[];
  colorPreferences: string[];
} = {
  contentTypes: [
    "بوست إنستغرام",
    "ريلز",
    "ستوري",
    "كاروسيل تعليمي",
    "إعلان منتج",
    "غلاف يوتيوب",
    "صورة مصغرة يوتيوب",
    "غلاف فيسبوك",
    "بوستر",
    "فلاير ترويجي",
    "هوية بصرية",
    "عرض تقديمي",
    "بانر موقع إلكتروني",
    "بطاقة عمل",
  ],
  platforms: ["إنستغرام", "تيك توك", "يوتيوب", "فيسبوك", "لينكدإن", "X (تويتر)", "بنترست", "طباعة"],
  industries: [
    "مطاعم ومقاهي",
    "أزياء وملابس",
    "تقنية وتطبيقات",
    "عقارات",
    "صحة ولياقة",
    "تعليم وتدريب",
    "تجميل وعناية",
    "سفر وسياحة",
    "ألعاب وترفيه",
    "متجر إلكتروني",
    "خدمات مهنية",
    "سيارات",
    "مجوهرات وإكسسوارات",
    "فن وتصميم",
    "منتجات يدوية وحرف",
  ],
  goals: [
    "زيادة المبيعات",
    "بناء الوعي بالعلامة",
    "إطلاق منتج جديد",
    "زيادة التفاعل",
    "حجز مواعيد",
    "جذب متابعين جدد",
    "عرض خاص وخصم",
    "بناء الثقة والمصداقية",
    "تعليم الجمهور",
    "إعادة استهداف العملاء",
  ],
  visualStyles: [
    "بسيط نظيف",
    "جريء صارخ",
    "فاخر راقٍ",
    "باستيل ناعم",
    "نيون مستقبلي",
    "ترابي طبيعي",
    "ريترو كلاسيكي",
    "ثلاثي الأبعاد",
    "تحريري مجلّاتي",
    "مرح كرتوني",
  ],
  tones: [
    "حماسي",
    "ودود قريب",
    "رسمي احترافي",
    "مرح خفيف",
    "ملهم عاطفي",
    "غامض مشوّق",
    "فاخر هادئ",
    "مباشر بلا لفّ",
  ],
  audiences: [
    "شباب",
    "أمهات",
    "رواد أعمال",
    "طلاب",
    "عائلات",
    "محترفون وموظفون",
    "عشاق الموضة",
    "رياضيون",
    "أصحاب مشاريع صغيرة",
    "جمهور عام",
  ],
  colorPreferences: [
    "دافئة",
    "باردة",
    "باستيل",
    "نيون",
    "ذهبية فاخرة",
    "أحادية",
    "طبيعية",
    "بلا تفضيل",
  ],
};

/* ─── Seeded RNG ─────────────────────────────────────────────────── */

/** FNV-1a string hash → 32-bit seed. */
function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32: small, fast, good-enough distribution for picking. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)] as T;
}

function pickDistinct<T>(rng: Rng, items: readonly T[], count: number): T[] {
  const pool = [...items];
  const out: T[] = [];
  while (pool.length > 0 && out.length < count) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0] as T);
  }
  return out;
}

/** Module-level counter: every generation call shifts the seed. */
let generationCounter = 0;
/** Titles from the previous batch, avoided so regeneration feels fresh. */
let lastBatchTitles = new Set<string>();

/* ─── Color palettes (curated HEX, per preference) ───────────────── */

interface Palette {
  name: string;
  colors: string[];
}

const PALETTES: Record<string, Palette[]> = {
  دافئة: [
    { name: "غروب مرجاني", colors: ["#FF7E6B", "#C94F6D", "#5C2A4D", "#FFE3C4", "#FFB35C"] },
    { name: "بهارات السوق", colors: ["#B7410E", "#E07A3E", "#F2C14E", "#6B2D1F", "#FFF3E2"] },
    { name: "قهوة وعسل", colors: ["#4B2E2B", "#8A5A44", "#D9A441", "#F3E5D3", "#C96F4A"] },
    { name: "لهب الخريف", colors: ["#7F1D1D", "#C2410C", "#EA8C3C", "#FDE68A", "#431407"] },
    { name: "ورد الطائف", colors: ["#9D2C4A", "#E56B8C", "#F7C8C8", "#FFF1E6", "#5E1F33"] },
  ],
  باردة: [
    { name: "محيط عميق", colors: ["#0A4D5C", "#12708A", "#3FBFD4", "#E8FBFF", "#062A33"] },
    { name: "ليل قطبي", colors: ["#0B1D3A", "#1D4E89", "#5B8DEF", "#C7DBFC", "#7EE8D8"] },
    { name: "ضباب الشمال", colors: ["#334155", "#64748B", "#94A3B8", "#E2E8F0", "#38BDF8"] },
    { name: "نعناع مثلج", colors: ["#0F766E", "#2DD4BF", "#99F6E4", "#F0FDF9", "#134E4A"] },
    { name: "بنفسج الشفق", colors: ["#2E1065", "#6D28D9", "#A78BFA", "#EDE9FE", "#38BDF8"] },
  ],
  باستيل: [
    { name: "حلوى القطن", colors: ["#F9A8D4", "#C4B5FD", "#A5F3FC", "#FEF3C7", "#FFF7ED"] },
    { name: "صباح وردي", colors: ["#FBCFE8", "#FDE68A", "#BBF7D0", "#BFDBFE", "#FFFBEB"] },
    { name: "لافندر وحليب", colors: ["#DDD6FE", "#F5D0FE", "#FCE7F3", "#ECFDF5", "#FFFFFF"] },
    { name: "خوخي ناعم", colors: ["#FED7AA", "#FECACA", "#FEF9C3", "#D9F99D", "#FFF7ED"] },
    { name: "سماء الحليب", colors: ["#BAE6FD", "#DDD6FE", "#FBCFE8", "#FEF3C7", "#F8FAFC"] },
  ],
  نيون: [
    { name: "سايبر بانك", colors: ["#0D0221", "#FF2E97", "#00F5D4", "#FEE440", "#7B2FF7"] },
    { name: "أركيد ليلي", colors: ["#120458", "#FF2975", "#00E5FF", "#C6FF00", "#FFFFFF"] },
    { name: "ليزر بنفسجي", colors: ["#160B2E", "#B537F2", "#3A86FF", "#FF006E", "#E0AAFF"] },
    { name: "أخضر مصفوفة", colors: ["#031207", "#00FF87", "#00C853", "#CCFF90", "#0A2E1A"] },
    { name: "غروب رقمي", colors: ["#1A0533", "#FF6B35", "#FF2E97", "#FFD23F", "#00C2FF"] },
  ],
  "ذهبية فاخرة": [
    { name: "فاخر ذهبي", colors: ["#0D1B2A", "#1B263B", "#E0C368", "#F5EFE0", "#B08D3E"] },
    { name: "أسود وذهب", colors: ["#0A0A0A", "#1C1917", "#D4AF37", "#F5E7C1", "#8A6D2F"] },
    { name: "زمرد ملكي", colors: ["#06281E", "#0B4F3A", "#C9A227", "#EFE6CC", "#12805C"] },
    { name: "عنابي وشمبين", colors: ["#3B0A1E", "#6E1423", "#E7C873", "#FAF0DC", "#A4133C"] },
    { name: "عاجي وبرونز", colors: ["#2B2118", "#6F4E37", "#C19A5B", "#F7F0E1", "#E5D3B3"] },
  ],
  أحادية: [
    { name: "حبر وورق", colors: ["#111111", "#3A3A3A", "#8A8A8A", "#E8E8E8", "#FFFFFF"] },
    { name: "رمادي استوديو", colors: ["#1F2937", "#4B5563", "#9CA3AF", "#E5E7EB", "#F9FAFB"] },
    { name: "أزرق واحد", colors: ["#0B2A4A", "#155E9C", "#3E92CC", "#BFE3F5", "#EFF8FF"] },
    { name: "أخضر واحد", colors: ["#12261C", "#1E5631", "#4C956C", "#B7E4C7", "#F2FBF5"] },
    { name: "وردي واحد", colors: ["#4A0E2E", "#9D2C5F", "#E56B9F", "#FBCFE8", "#FFF5F9"] },
  ],
  طبيعية: [
    { name: "ليمون منعش", colors: ["#F9F871", "#B8CC66", "#3A5A40", "#FFFBE6", "#7FB069"] },
    { name: "شفق هادئ", colors: ["#3FF5D4", "#1A6B7A", "#0D2B33", "#F9F871", "#E6FFF7"] },
    { name: "غابة مطرية", colors: ["#1B4332", "#2D6A4F", "#74C69D", "#D8F3DC", "#081C15"] },
    { name: "رمل وصحراء", colors: ["#CB997E", "#DDBEA9", "#FFE8D6", "#6B705C", "#A5A58D"] },
    { name: "طين وزيتون", colors: ["#606C38", "#283618", "#DDA15E", "#FEFAE0", "#BC6C25"] },
  ],
  "بلا تفضيل": [
    { name: "شفق هادئ", colors: ["#3FF5D4", "#1A6B7A", "#0D2B33", "#F9F871", "#E6FFF7"] },
    { name: "غروب مرجاني", colors: ["#FF7E6B", "#C94F6D", "#5C2A4D", "#FFE3C4", "#FFB35C"] },
    { name: "محيط عميق", colors: ["#0A4D5C", "#12708A", "#3FBFD4", "#E8FBFF", "#062A33"] },
    { name: "فاخر ذهبي", colors: ["#0D1B2A", "#1B263B", "#E0C368", "#F5EFE0", "#B08D3E"] },
    { name: "ليمون منعش", colors: ["#F9F871", "#B8CC66", "#3A5A40", "#FFFBE6", "#7FB069"] },
  ],
};

/** When the user has no color preference, let the style steer the palette. */
const STYLE_PALETTE_HINT: Record<string, string> = {
  "نيون مستقبلي": "نيون",
  "فاخر راقٍ": "ذهبية فاخرة",
  "باستيل ناعم": "باستيل",
  "ترابي طبيعي": "طبيعية",
  "جريء صارخ": "دافئة",
  "بسيط نظيف": "أحادية",
  "ريترو كلاسيكي": "دافئة",
  "مرح كرتوني": "باستيل",
};

/* ─── Arabic typography pairings (real Google Fonts) ─────────────── */

interface TypePairing {
  text: string;
  styles: string[];
}

const TYPE_PAIRINGS: TypePairing[] = [
  {
    text: "العناوين بخط Cairo بوزن ExtraBold، والنصوص بخط Tajawal Regular — ثنائية عصرية واضحة تناسب السوشيال ميديا",
    styles: ["بسيط نظيف", "جريء صارخ", "ثلاثي الأبعاد"],
  },
  {
    text: "العناوين بخط Almarai ExtraBold، والنصوص بخط IBM Plex Sans Arabic Light — حضور مؤسسي نظيف ومقروء",
    styles: ["بسيط نظيف", "تحريري مجلّاتي", "فاخر راقٍ"],
  },
  {
    text: "العناوين بخط Amiri Bold بروح كلاسيكية، والنصوص بخط Tajawal — مزيج تراثي أنيق يليق بالفخامة",
    styles: ["فاخر راقٍ", "ريترو كلاسيكي", "ترابي طبيعي"],
  },
  {
    text: "العناوين بخط Changa ExtraBold بحواف حادة، والنصوص بخط Cairo Medium — طاقة رياضية صارخة",
    styles: ["جريء صارخ", "نيون مستقبلي", "ثلاثي الأبعاد"],
  },
  {
    text: "العناوين بخط Readex Pro Bold، والنصوص بخط Readex Pro Light — عائلة واحدة بتباين أوزان هادئ",
    styles: ["بسيط نظيف", "باستيل ناعم"],
  },
  {
    text: "العناوين بخط El Messiri SemiBold، والنصوص بخط Almarai Regular — نعومة أنثوية راقية",
    styles: ["باستيل ناعم", "فاخر راقٍ", "ترابي طبيعي"],
  },
  {
    text: "العناوين بخط Noto Kufi Arabic Bold، والنصوص بخط IBM Plex Sans Arabic — هندسة كوفية حديثة",
    styles: ["تحريري مجلّاتي", "بسيط نظيف", "نيون مستقبلي"],
  },
  {
    text: "العناوين بخط Lemonada Bold بروح مرحة، والنصوص بخط Tajawal Medium — خفيف وودود",
    styles: ["مرح كرتوني", "باستيل ناعم"],
  },
  {
    text: "العناوين بخط Rubik ExtraBold (يدعم العربية)، والنصوص بخط Rubik Regular — شبابي عالمي",
    styles: ["جريء صارخ", "مرح كرتوني", "ثلاثي الأبعاد"],
  },
  {
    text: "العناوين بخط Marhey Bold المرح، والنصوص بخط Cairo Regular — شخصية لعوبة للجمهور الشاب",
    styles: ["مرح كرتوني"],
  },
  {
    text: "العناوين بخط Harmattan Bold، والنصوص بخط Mada Regular — طابع تحريري دافئ قريب من الصحافة",
    styles: ["تحريري مجلّاتي", "ريترو كلاسيكي", "ترابي طبيعي"],
  },
  {
    text: "العناوين بخط Aref Ruqaa Bold بخط رقعة أصيل، والنصوص بخط Amiri — هوية عربية تراثية صريحة",
    styles: ["ريترو كلاسيكي", "ترابي طبيعي", "فاخر راقٍ"],
  },
];

/* ─── Industry banks ─────────────────────────────────────────────── */

interface IndustryProfile {
  subjects: string[];
  scenes: string[];
  props: string[];
  benefits: string[];
  enSubject: string;
  enScene: string;
  iconSet: string;
  gradient: string;
}

const INDUSTRIES: Record<string, IndustryProfile> = {
  "مطاعم ومقاهي": {
    subjects: [
      "طبق اليوم المميز",
      "فنجان القهوة المختصة",
      "برغر الحطب المدخّن",
      "حلوى الموسم",
      "وجبة الفطور الملكية",
    ],
    scenes: [
      "طاولة خشبية دافئة بإضاءة جانبية ذهبية وبخار يتصاعد ببطء",
      "مطبخ مفتوح حيّ وأيدي الشيف تضع اللمسة الأخيرة",
      "ركن مقهى صباحي بنوافذ كبيرة وضوء طبيعي ناعم",
      "لقطة علوية لطاولة عامرة بالأطباق الملوّنة",
    ],
    props: [
      "أعشاب طازجة ومكونات متناثرة بعناية",
      "أدوات نحاسية وأطباق خزفية مصنوعة يدويًا",
      "حبوب قهوة محمّصة وكوب زجاجي شفاف",
      "مناديل كتانية ولوح تقطيع ريفي",
    ],
    benefits: [
      "طعم يستحق أن تعود له كل يوم",
      "مكونات طازجة تصل صباح كل يوم",
      "تجربة ضيافة تشبه بيت العائلة",
      "وصفة سرية لا تجدها في مكان آخر",
    ],
    enSubject: "a signature dish with rising steam, styled food photography",
    enScene: "warm rustic cafe table, golden side light, shallow depth of field",
    iconSet: "أيقونات المطاعم والمقاهي الخطية",
    gradient: "تدرج «غروب المطبخ»",
  },
  "أزياء وملابس": {
    subjects: [
      "تشكيلة الموسم الجديدة",
      "القطعة الأساسية التي لا تموت",
      "إطلالة السهرة",
      "ألوان الصيف الجريئة",
      "تفصيل القماش الفاخر",
    ],
    scenes: [
      "عارضة بخلفية استوديو نظيفة وحركة قماش انسيابية",
      "شارع مدينة عصري وقت الغروب وإطلالة واثقة",
      "لقطة قريبة على نسيج القماش والخياطة الدقيقة",
      "مرآة غرفة قياس بإضاءة ناعمة وانعكاس أنيق",
    ],
    props: [
      "إكسسوارات معدنية بسيطة وحقيبة جلدية",
      "نظارة شمسية وحذاء بلون متباين",
      "علّاقات خشبية وقطع مطوية بعناية",
      "قماش حريري منسدل في الهواء",
    ],
    benefits: [
      "إطلالة تسبق الموضة بخطوة",
      "قماش يتنفس معك طوال اليوم",
      "قصّة مصممة لتناسب كل جسم",
      "جودة تدوم مواسم لا أسابيع",
    ],
    enSubject: "fashion model wearing the new seasonal collection, fabric in motion",
    enScene: "clean studio backdrop with soft editorial lighting, city sunset variant",
    iconSet: "أيقونات الأزياء والتسوّق",
    gradient: "تدرج «حرير المساء»",
  },
  "تقنية وتطبيقات": {
    subjects: [
      "التطبيق الذي يختصر يومك",
      "لوحة التحكم الذكية",
      "ميزة الذكاء الاصطناعي الجديدة",
      "تجربة الدفع بلمسة واحدة",
      "واجهة الاستخدام المعاد تصميمها",
    ],
    scenes: [
      "هاتف عائم فوق خلفية متدرجة وشاشة مضيئة بواجهة نظيفة",
      "يد تمسك الهاتف في مكتب حديث مضاء طبيعيًا",
      "بطاقات واجهة ثلاثية الأبعاد تتطاير حول الجهاز",
      "شاشة مقسومة: فوضى قبل، ونظام بعد",
    ],
    props: [
      "أيقونات عائمة وإشعارات صغيرة",
      "خطوط شبكية ودوائر تقنية خفيفة",
      "سماعات لاسلكية وساعة ذكية",
      "فقاعات محادثة ورسوم بيانية مصغّرة",
    ],
    benefits: [
      "وفّر ساعتين من يومك كل يوم",
      "كل شيء في مكان واحد أخيرًا",
      "سرعة تشعر بها من أول لمسة",
      "أمان بمعايير البنوك العالمية",
    ],
    enSubject: "floating smartphone showing a clean modern app interface, UI cards around it",
    enScene: "gradient tech backdrop, soft studio reflections, futuristic minimal set",
    iconSet: "أيقونات التقنية والواجهات",
    gradient: "تدرج «شفق رقمي»",
  },
  عقارات: {
    subjects: [
      "شقة بإطلالة لا تُنسى",
      "فيلا العائلة الجديدة",
      "المشروع السكني الأحدث",
      "مكتبك القادم في قلب المدينة",
      "بيت الأحلام بسعر اليوم",
    ],
    scenes: [
      "واجهة مبنى حديث وقت الغروب ونوافذ مضيئة دافئة",
      "غرفة معيشة واسعة بضوء طبيعي وأثاث هادئ",
      "لقطة جوية للحي والحدائق المحيطة",
      "شرفة تطل على أفق المدينة في الساعة الذهبية",
    ],
    props: [
      "مفاتيح ذهبية على طاولة رخامية",
      "مخطط طابق مرسوم بخطوط أنيقة",
      "نباتات داخلية وأريكة قماشية",
      "لافتة «للبيع» بتصميم راقٍ",
    ],
    benefits: [
      "موقع يرفع قيمة استثمارك كل سنة",
      "تشطيبات تسليم فوري بلا انتظار",
      "حي متكامل: مدارس وحدائق وخدمات",
      "أقساط مرنة تناسب خطتك",
    ],
    enSubject: "modern residential building facade at golden hour, warm lit windows",
    enScene: "bright spacious living room interior, architectural photography",
    iconSet: "أيقونات العقارات والسكن",
    gradient: "تدرج «أفق المدينة»",
  },
  "صحة ولياقة": {
    subjects: [
      "برنامج التحوّل في ٩٠ يومًا",
      "تمرين اليوم الكامل",
      "وجبة البروتين المثالية",
      "تحدي اللياقة الجماعي",
      "روتين الصباح النشط",
    ],
    scenes: [
      "رياضي في منتصف حركة قوية بإضاءة درامية",
      "صالة حديثة بمعدات نظيفة ومساحة واسعة",
      "لقطة قريبة لقطرات عرق وعضلات مشدودة",
      "مجموعة تتمرن معًا بطاقة جماعية معدية",
    ],
    props: [
      "دمبلز وحبل قفز وسجادة تمرين",
      "زجاجة ماء وساعة تتبع نبض",
      "خضروات طازجة وميزان مطبخ",
      "منشفة وحذاء رياضي ملوّن",
    ],
    benefits: [
      "نتائج تراها في المرآة قبل الميزان",
      "خطة تناسب وقتك لا العكس",
      "مدرب يتابعك خطوة بخطوة",
      "طاقة تدوم من الصباح للمساء",
    ],
    enSubject: "athlete mid-workout, dynamic pose, dramatic gym lighting",
    enScene: "modern clean gym interior, energetic atmosphere, motion freeze",
    iconSet: "أيقونات اللياقة والصحة",
    gradient: "تدرج «طاقة النبض»",
  },
  "تعليم وتدريب": {
    subjects: [
      "الدورة التي تغيّر مسارك المهني",
      "مهارة واحدة تفتح أبوابًا كثيرة",
      "شهادة معتمدة من بيتك",
      "منهج مبسّط بلا تعقيد",
      "ورشة تطبيقية مباشرة",
    ],
    scenes: [
      "طالب أمام لابتوب ودفتر ملاحظات مرتّب",
      "قاعة تدريب مضيئة وسبورة مليئة بالأفكار",
      "يد ترسم خريطة ذهنية ملوّنة",
      "شهادة تخرج وإضاءة احتفالية هادئة",
    ],
    props: [
      "كتب متراكبة وقلم تحديد أصفر",
      "سماعات وشاشة درس مباشر",
      "ملصقات ملاحظات بألوان زاهية",
      "حقيبة ظهر وكوب قهوة",
    ],
    benefits: [
      "تعلّم بوتيرتك، من أي مكان",
      "مشاريع عملية لا نظريات مملة",
      "مجتمع متعلمين يدعمك دائمًا",
      "شهادة تضيف سطرًا قويًا لسيرتك",
    ],
    enSubject: "focused student learning online with laptop and colorful notes",
    enScene: "bright study desk, natural window light, organized workspace",
    iconSet: "أيقونات التعليم والدورات",
    gradient: "تدرج «فجر المعرفة»",
  },
  "تجميل وعناية": {
    subjects: [
      "روتين العناية الصباحي",
      "السيروم الجديد بتركيبة طبيعية",
      "إطلالة المكياج الناعمة",
      "منتج الشعر الذي يغيّر كل شيء",
      "مجموعة العناية الكاملة",
    ],
    scenes: [
      "منتج على سطح رخامي بقطرات ماء وإضاءة ناعمة",
      "وجه بإشراقة طبيعية وخلفية باستيل هادئة",
      "يد تضع كريمًا بقوام حريري قريب",
      "رف حمام مرتّب بزجاجات أنيقة متناسقة",
    ],
    props: [
      "ورود طازجة وأوراق خضراء",
      "مرآة دائرية وإضاءة دافئة",
      "قطرات ماء على زجاج شفاف",
      "منشفة بيضاء ناعمة وشمعة صغيرة",
    ],
    benefits: [
      "بشرة تشع من أول أسبوع",
      "مكونات طبيعية بلا مواد قاسية",
      "نتيجة صالون وأنت في بيتك",
      "ثقة تظهر قبل المكياج",
    ],
    enSubject: "luxury skincare product on marble with water droplets and soft light",
    enScene: "pastel beauty backdrop, dewy skin glow, spa-like calm",
    iconSet: "أيقونات التجميل والعناية",
    gradient: "تدرج «ندى الصباح»",
  },
  "سفر وسياحة": {
    subjects: [
      "وجهة الموسم التي لا تُفوّت",
      "رحلة نهاية الأسبوع المثالية",
      "فندق بإطلالة على البحر",
      "مغامرة جبلية لا تُنسى",
      "باقة العسل الفاخرة",
    ],
    scenes: [
      "شاطئ فيروزي ورمال بيضاء وقت الشروق",
      "أزقة مدينة قديمة بألوان دافئة",
      "قمة جبل فوق السحاب في الصباح الباكر",
      "غرفة فندق تفتح على منظر بانورامي",
    ],
    props: [
      "حقيبة سفر وجواز سفر وقبعة قش",
      "خريطة ورقية وكاميرا فورية",
      "نظارة شمسية ومشروب استوائي",
      "تذكرة طيران وبوصلة نحاسية",
    ],
    benefits: [
      "ذكريات تبقى أطول من الرحلة",
      "سعر يشمل كل شيء بلا مفاجآت",
      "برنامج مرن على ذوقك أنت",
      "حجز مؤكد في دقائق",
    ],
    enSubject: "breathtaking travel destination, turquoise sea and white sand at sunrise",
    enScene: "panoramic hotel view, golden light, wanderlust atmosphere",
    iconSet: "أيقونات السفر والسياحة",
    gradient: "تدرج «أفق الرحلة»",
  },
  "ألعاب وترفيه": {
    subjects: [
      "اللعبة التي سيتحدث عنها الجميع",
      "شخصيتك الجديدة الأسطورية",
      "بطولة الموسم الكبرى",
      "تحديث الخريطة المنتظر",
      "سكن نادر لفترة محدودة",
    ],
    scenes: [
      "شخصية لعبة بوضعية بطولية وإضاءة نيون",
      "غرفة قيمنق بإضاءة RGB وشاشات متعددة",
      "ساحة معركة ملحمية بسماء درامية",
      "يد على يد تحكم وتركيز كامل",
    ],
    props: [
      "يد تحكم مضيئة وسماعات قيمنق",
      "عملات ذهبية وجوائز متطايرة",
      "برق وطاقة متوهجة حول الشخصية",
      "بطاقات قدرات وشارات إنجاز",
    ],
    benefits: [
      "متعة تبدأ من أول دقيقة لعب",
      "مجتمع لاعبين لا ينام",
      "جوائز حقيقية للفائزين",
      "تحديثات جديدة كل أسبوع",
    ],
    enSubject: "epic game character in heroic pose with neon energy effects",
    enScene: "gaming room with RGB lighting, multiple screens, immersive mood",
    iconSet: "أيقونات الألعاب والترفيه",
    gradient: "تدرج «نيون الأركيد»",
  },
  "متجر إلكتروني": {
    subjects: [
      "المنتج الأكثر مبيعًا هذا الشهر",
      "تشكيلة وصلت حديثًا",
      "عرض الشحن المجاني",
      "القطعة التي نفدت وعادت",
      "هدية مثالية لمن تحب",
    ],
    scenes: [
      "منتج على خلفية ملوّنة صريحة وظل قوي",
      "يد تفتح صندوق طلب بعناية وحماس",
      "رف منتجات مرتّب بألوان متناسقة",
      "لقطة مسطحة علوية لمحتويات الطلب",
    ],
    props: [
      "صندوق تغليف أنيق وبطاقة شكر",
      "شريط هدايا ومقص ذهبي",
      "هاتف يعرض صفحة المنتج",
      "ملصقات خصم وشارات ثقة",
    ],
    benefits: [
      "توصيل سريع لباب بيتك",
      "إرجاع مجاني بلا أسئلة",
      "جودة مضمونة أو نقودك تعود",
      "دفع عند الاستلام متاح",
    ],
    enSubject: "hero product shot on bold colored backdrop with strong shadow",
    enScene: "unboxing moment, premium packaging, e-commerce photography",
    iconSet: "أيقونات التسوق الإلكتروني",
    gradient: "تدرج «سوق الألوان»",
  },
  "خدمات مهنية": {
    subjects: [
      "استشارة تغيّر قرارك القادم",
      "فريق ينجز عنك باحتراف",
      "حل محاسبي بلا صداع",
      "هوية شركتك من الصفر",
      "صيانة تصل في نفس اليوم",
    ],
    scenes: [
      "اجتماع عمل حول طاولة زجاجية بإضاءة طبيعية",
      "مختص يشرح خطة على شاشة كبيرة",
      "مكتب حديث منظم بألوان هادئة",
      "مصافحة واثقة بعد اتفاق ناجح",
    ],
    props: [
      "لابتوب وتقارير مرتّبة",
      "بطاقة عمل أنيقة وقلم معدني",
      "نبتة مكتبية وكوب قهوة",
      "لوحة مهام وملصقات منظمة",
    ],
    benefits: [
      "خبرة سنوات في خدمة مشروعك",
      "شفافية كاملة في كل خطوة",
      "التزام بالمواعيد بلا أعذار",
      "نتائج قابلة للقياس لا وعود",
    ],
    enSubject: "professional team meeting around glass table, confident business people",
    enScene: "modern bright office, natural light, corporate photography",
    iconSet: "أيقونات الأعمال والخدمات",
    gradient: "تدرج «ثقة الأعمال»",
  },
  سيارات: {
    subjects: [
      "الموديل الجديد كليًا",
      "قوة تليق بحضورك",
      "تجربة قيادة لا تُنسى",
      "عرض التمويل الأقوى",
      "تفاصيل داخلية فاخرة",
    ],
    scenes: [
      "سيارة على طريق ساحلي وقت الغروب",
      "لقطة قريبة لمصباح أمامي حاد التصميم",
      "مقصورة داخلية بإضاءة محيطية هادئة",
      "سيارة في استوديو مظلم بخط ضوئي واحد",
    ],
    props: [
      "مفتاح ذكي على جلد فاخر",
      "عجلة رياضية بتفاصيل دقيقة",
      "طريق مفتوح وأفق واسع",
      "شاشة قيادة رقمية مضيئة",
    ],
    benefits: [
      "أداء يخطف الأنفاس وأمان يطمئنك",
      "استهلاك وقود أذكى من المنافسين",
      "ضمان ممتد وراحة بال كاملة",
      "قيمة إعادة بيع تحفظ مالك",
    ],
    enSubject: "sleek new car on coastal road at sunset, cinematic automotive shot",
    enScene: "dark studio with single light strip tracing the car silhouette",
    iconSet: "أيقونات السيارات والقيادة",
    gradient: "تدرج «أسفلت الغروب»",
  },
  "مجوهرات وإكسسوارات": {
    subjects: [
      "قطعة تُورث لا تُنسى",
      "خاتم اللحظة الأهم",
      "تشكيلة الذهب الجديدة",
      "ساعة بحضور ملكي",
      "هدية تليق بها",
    ],
    scenes: [
      "قطعة على مخمل داكن بلمعة ضوئية مركّزة",
      "يد أنيقة ترتدي القطعة بإضاءة ناعمة",
      "علبة هدايا تُفتح ببطء وترقّب",
      "لقطة ماكرو على تفاصيل النقش والحجر",
    ],
    props: [
      "مخمل عنابي وبتلات ورد",
      "مرآة صغيرة بإطار ذهبي",
      "شريط حريري وبطاقة إهداء",
      "قطرات ضوء متناثرة كالنجوم",
    ],
    benefits: [
      "ذهب عيار مضمون بشهادة رسمية",
      "تصميم لا يتكرر في السوق",
      "تغليف هدايا يليق بالمناسبة",
      "صيانة وتلميع مدى الحياة",
    ],
    enSubject: "luxury jewelry piece on dark velvet with sparkling light reflections",
    enScene: "macro shot of gemstone and engraving details, elegant hand model",
    iconSet: "أيقونات المجوهرات والهدايا",
    gradient: "تدرج «بريق المخمل»",
  },
  "فن وتصميم": {
    subjects: [
      "عمل فني يغيّر جدارك",
      "معرض الموسم الجديد",
      "هوية بصرية بروح مختلفة",
      "ورشة رسم للمبتدئين",
      "قطعة محدودة الإصدار",
    ],
    scenes: [
      "مرسم مضيء ولوحات بألوان جريئة",
      "يد فنان تمزج الألوان على لوحة خشبية",
      "جدار معرض أبيض وعمل واحد يخطف العين",
      "أدوات رسم مرتّبة كلوحة بحد ذاتها",
    ],
    props: [
      "فرش وألوان أكريليك زاهية",
      "إطار خشبي طبيعي",
      "دفتر اسكتشات وقلم رصاص",
      "قماش كانفس وبقع لون عفوية",
    ],
    benefits: [
      "قطعة أصلية لا نسخة مكررة",
      "فن يحكي قصتك أنت",
      "استشارة ألوان مجانية لمساحتك",
      "شحن آمن بتغليف متحفي",
    ],
    enSubject: "artist studio with bold colorful paintings and natural light",
    enScene: "gallery white wall with one striking artwork, minimal composition",
    iconSet: "أيقونات الفن والإبداع",
    gradient: "تدرج «لوحة الفنان»",
  },
  "منتجات يدوية وحرف": {
    subjects: [
      "قطعة صُنعت بحب ووقت",
      "حرفة الأجداد بروح اليوم",
      "هدية تحمل بصمة صانعها",
      "تشكيلة الخزف الجديدة",
      "نسيج يدوي بألوان الأرض",
    ],
    scenes: [
      "يدا حرفي تشكّلان الطين على العجلة",
      "ورشة دافئة بأدوات خشبية وضوء نافذة",
      "قطع جاهزة على رف ريفي بسيط",
      "خيوط ملوّنة تنسج نمطًا تراثيًا",
    ],
    props: [
      "طين طبيعي وأدوات نحت خشبية",
      "خيوط صوف بألوان ترابية",
      "بطاقة مكتوبة بخط اليد",
      "أغصان مجففة وقماش كتان",
    ],
    benefits: [
      "كل قطعة فريدة لا تشبه أختها",
      "دعم مباشر لحرفيين محليين",
      "مواد طبيعية صديقة للبيئة",
      "قصة تُروى مع كل هدية",
    ],
    enSubject: "artisan hands shaping clay on a pottery wheel, warm workshop light",
    enScene: "rustic craft workshop, wooden tools, handmade products on shelf",
    iconSet: "أيقونات الحرف والمنتجات اليدوية",
    gradient: "تدرج «طين الأرض»",
  },
};

const INDUSTRY_EN: Record<string, string> = {
  "مطاعم ومقاهي": "restaurant and cafe",
  "أزياء وملابس": "fashion",
  "تقنية وتطبيقات": "tech app",
  عقارات: "real estate",
  "صحة ولياقة": "health and fitness",
  "تعليم وتدريب": "education",
  "تجميل وعناية": "beauty and skincare",
  "سفر وسياحة": "travel and tourism",
  "ألعاب وترفيه": "gaming and entertainment",
  "متجر إلكتروني": "e-commerce store",
  "خدمات مهنية": "professional services",
  سيارات: "automotive",
  "مجوهرات وإكسسوارات": "jewelry",
  "فن وتصميم": "art and design",
  "منتجات يدوية وحرف": "handmade crafts",
};

/* ─── Goal / style / tone / audience banks ───────────────────────── */

interface GoalProfile {
  angles: string[];
  ctas: string[];
  hooks: string[];
  en: string;
}

const GOALS: Record<string, GoalProfile> = {
  "زيادة المبيعات": {
    angles: [
      "إبراز القيمة مقابل السعر بلا مبالغة",
      "إزالة آخر عائق قبل الشراء",
      "إظهار المنتج في لحظة الاستخدام الحقيقية",
    ],
    ctas: ["اطلب الآن", "اشترِ قبل نفاد الكمية", "أضف إلى السلة", "اطلب اليوم واستلم غدًا"],
    hooks: ["القطعة التي يطلبها الجميع", "سبب واحد يكفي لتجرّب", "الأكثر مبيعًا لسبب وجيه"],
    en: "drive immediate purchases with clear value",
  },
  "بناء الوعي بالعلامة": {
    angles: [
      "ربط العلامة بشعور لا بمنتج",
      "قصة قصيرة تُروى بصريًا في ثوانٍ",
      "حضور بصري يثبت في الذاكرة",
    ],
    ctas: ["تعرّف علينا أكثر", "اكتشف قصتنا", "كن جزءًا من الحكاية"],
    hooks: ["اسم ستتذكره", "وُلدنا من شغف واحد", "لسنا كالآخرين، وستلاحظ"],
    en: "build memorable brand awareness and emotional connection",
  },
  "إطلاق منتج جديد": {
    angles: ["كشف تدريجي يبني الترقّب", "المنتج كبطل يدخل المسرح", "أول من يجرّب يربح"],
    ctas: ["كن أول من يجرّب", "احجز نسختك الآن", "سجّل في قائمة الانتظار"],
    hooks: ["وصل أخيرًا", "شيء جديد كليًا بانتظارك", "العدّ التنازلي انتهى"],
    en: "launch a new product with excitement and anticipation",
  },
  "زيادة التفاعل": {
    angles: [
      "سؤال لا يستطيع الجمهور تجاهله",
      "اختيار بين خيارين محيّرين",
      "تحدٍّ صغير يدعو للمشاركة",
    ],
    ctas: ["شاركنا رأيك في التعليقات", "صوّت في الاستطلاع", "منشن صديقًا يشبهك"],
    hooks: ["سؤال سريع…", "أيّهما تختار؟", "رأيك يهمنا فعلًا"],
    en: "spark comments, shares and community interaction",
  },
  "حجز مواعيد": {
    angles: [
      "إظهار سهولة الحجز في خطوتين",
      "ندرة المواعيد المتاحة هذا الأسبوع",
      "تجربة العميل من الحجز حتى الوصول",
    ],
    ctas: ["احجز موعدك الآن", "اختر وقتك المناسب", "المقاعد محدودة هذا الأسبوع"],
    hooks: ["موعدك القادم أقرب مما تظن", "فتحنا حجوزات الأسبوع", "مكانك محفوظ… إن أسرعت"],
    en: "convert viewers into booked appointments",
  },
  "جذب متابعين جدد": {
    angles: [
      "وعد واضح بما سيجده المتابع كل يوم",
      "أفضل محتوى الحساب في لقطة واحدة",
      "دعوة للانضمام لمجتمع لا لصفحة",
    ],
    ctas: ["تابعنا للمزيد", "انضم إلى عائلتنا", "فعّل التنبيهات ولا تفوّت شيئًا"],
    hooks: ["هنا تجد ما تبحث عنه", "محتوى يستحق وقتك", "أهلًا بك في المكان الصحيح"],
    en: "attract new followers with a clear content promise",
  },
  "عرض خاص وخصم": {
    angles: ["الخصم كبطل بصري برقم ضخم", "مقارنة السعر قبل وبعد", "مهلة قصيرة تخلق إلحاحًا صادقًا"],
    ctas: ["اغتنم العرض قبل انتهائه", "تسوق بخصم اليوم فقط", "استخدم كود الخصم الآن"],
    hooks: ["لفترة محدودة فقط", "السعر الذي لن يتكرر", "خصم يستحق الاحتفال"],
    en: "promote a limited-time discount with urgency",
  },
  "بناء الثقة والمصداقية": {
    angles: [
      "أرقام وشهادات بدل الوعود",
      "كواليس العمل الحقيقي بلا تجميل",
      "وجوه الفريق والعملاء الحقيقيين",
    ],
    ctas: ["اقرأ قصص عملائنا", "تحدث معنا بلا التزام", "شاهد النتائج بنفسك"],
    hooks: ["ثقة تُبنى لا تُشترى", "أرقام تتكلم عنا", "عملاؤنا يقولونها أفضل"],
    en: "build trust with proof, testimonials and transparency",
  },
  "تعليم الجمهور": {
    angles: [
      "تبسيط فكرة معقدة في ثلاث خطوات",
      "خطأ شائع وتصحيحه بصريًا",
      "معلومة واحدة ذهبية تُحفظ وتُشارك",
    ],
    ctas: ["احفظ المنشور لترجع له", "شاركه مع من يحتاجه", "تابع السلسلة كاملة"],
    hooks: ["٩٠٪ يخطئون هنا", "تعلّمها في دقيقة", "السر الذي لا يخبرك به أحد"],
    en: "educate the audience with one memorable takeaway",
  },
  "إعادة استهداف العملاء": {
    angles: [
      "تذكير ودود بما تركوه خلفهم",
      "سبب جديد للعودة الآن تحديدًا",
      "مكافأة وفاء للعملاء السابقين",
    ],
    ctas: ["عد وأكمل طلبك", "اشتقنا لك، وهذه هديتك", "استكمل من حيث توقفت"],
    hooks: ["ما زال بانتظارك", "عدنا لك بعرض خاص", "لأنك عميلنا، لك الأولوية"],
    en: "win back previous customers with a personal reminder",
  },
};

interface StyleProfile {
  direction: string;
  layout: string;
  texture: string;
  en: string;
}

const STYLES: Record<string, StyleProfile> = {
  "بسيط نظيف": {
    direction: "مساحات بيضاء واسعة وعنصر بصري واحد يقود العين، بلا أي زحمة",
    layout: "شبكة محاذاة صارمة: عنوان كبير في الثلث العلوي وبطل بصري في المنتصف",
    texture: "أسطح ملساء وظلال ناعمة خفيفة",
    en: "minimal clean design, generous white space, single hero element",
  },
  "جريء صارخ": {
    direction: "ألوان متصادمة بثقة وعناوين ضخمة تملأ الإطار وتوقف التمرير فورًا",
    layout: "عنوان عملاق مائل قليلًا يتداخل مع صورة البطل، وعناصر مقصوصة عند الحواف",
    texture: "تباين حاد وحواف صريحة بلا تدرجات خجولة",
    en: "bold loud design, oversized typography, clashing confident colors",
  },
  "فاخر راقٍ": {
    direction: "إيقاع بطيء ومساحات مدروسة وتفاصيل صغيرة تتكلم عن الجودة",
    layout: "تمركز متماثل هادئ، خطوط رفيعة فاصلة، وشعار صغير بثقة في الأسفل",
    texture: "رخام ومخمل ولمسات معدنية ذهبية خفيفة",
    en: "luxury premium design, elegant symmetry, gold foil accents",
  },
  "باستيل ناعم": {
    direction: "ألوان حلوى هادئة وأشكال مستديرة تمنح شعورًا بالخفة والود",
    layout: "فقاعات وبقع لونية عضوية خلف البطل، وعنوان بخط مستدير ودود",
    texture: "تدرجات ناعمة وظلال وردية خفيفة",
    en: "soft pastel design, rounded organic shapes, dreamy gentle mood",
  },
  "نيون مستقبلي": {
    direction: "خلفية داكنة وتوهّج نيوني يرسم حدود العناصر كأنها من المستقبل",
    layout: "شبكة تقنية خفيفة، خطوط مضيئة تقود العين نحو البطل في المنتصف",
    texture: "زجاج داكن وانعكاسات ضوئية ووهج محيطي",
    en: "futuristic neon design, dark background, glowing edges, cyber aesthetic",
  },
  "ترابي طبيعي": {
    direction: "ألوان أرض ومواد طبيعية وضوء شمس حقيقي بلا فلاتر مبالغ فيها",
    layout: "تكوين عضوي غير متماثل، عناصر طبيعية تؤطّر المشهد من الزوايا",
    texture: "كتان وخشب وطين وأوراق مجففة",
    en: "earthy natural design, organic materials, warm sunlight, boho mood",
  },
  "ريترو كلاسيكي": {
    direction: "روح السبعينيات: ألوان دافئة وخطوط مموجة وحنين بصري محبب",
    layout: "إطار داخلي مزدوج، شارات دائرية، وعنوان بخط كلاسيكي مائل",
    texture: "حبيبات فيلم خفيفة وورق مصفرّ الحواف",
    en: "retro vintage design, 70s warm colors, film grain, nostalgic badges",
  },
  "ثلاثي الأبعاد": {
    direction: "عناصر ثلاثية الأبعاد منتفخة بلمعة بلاستيكية مرحة تطفو في الفراغ",
    layout: "بطل ثلاثي الأبعاد في المنتصف وحوله أيقونات عائمة بأعماق مختلفة",
    texture: "أسطح لامعة ناعمة وظلال ملونة تحت العناصر",
    en: "3D render style, inflated glossy shapes floating, playful depth",
  },
  "تحريري مجلّاتي": {
    direction: "روح المجلات الراقية: صورة قوية وعنوان كأنه غلاف عدد خاص",
    layout: "أعمدة نصية ضيقة، أرقام صفحات وهمية، وخط فاصل رفيع تحت العنوان",
    texture: "ورق مطفي وتباين فوتوغرافي غني",
    en: "editorial magazine design, cover-story layout, refined columns",
  },
  "مرح كرتوني": {
    direction: "رسوم كرتونية بخطوط سميكة وتعبيرات مبالغ فيها تنبض بالمرح",
    layout: "شخصية كرتونية كبيرة تتفاعل مع العنوان، ونجوم وقلوب متناثرة",
    texture: "ألوان مسطحة زاهية وحدود داكنة واضحة",
    en: "playful cartoon illustration, thick outlines, flat bright colors",
  },
};

interface ToneProfile {
  openers: string[];
  voice: string;
  en: string;
}

const TONES: Record<string, ToneProfile> = {
  حماسي: {
    openers: ["جاهز؟ لأن القادم أقوى!", "هذا وقتك، لا تنتظر!", "طاقة جديدة تبدأ الآن!"],
    voice: "جمل قصيرة نابضة وعلامات تعجب محسوبة",
    en: "energetic, exciting, high-energy voice",
  },
  "ودود قريب": {
    openers: ["أهلًا بك، عندنا شيء سيعجبك", "منّا لك، بحب", "خلّينا نحكي بصراحة وود"],
    voice: "لغة يومية دافئة كأنها رسالة من صديق",
    en: "warm, friendly, conversational voice",
  },
  "رسمي احترافي": {
    openers: ["يسرّنا أن نقدّم لكم", "بمعايير مهنية مدروسة", "حلول موثوقة لنتائج مستدامة"],
    voice: "صياغة رصينة دقيقة بلا إفراط عاطفي",
    en: "formal, professional, trustworthy voice",
  },
  "مرح خفيف": {
    openers: ["تحذير: قد تبتسم الآن", "جرّبها وادعُ لنا", "لأن الجدية الزائدة مملة"],
    voice: "دعابة خفيفة وتورية ذكية بلا إسفاف",
    en: "playful, witty, light-hearted voice",
  },
  "ملهم عاطفي": {
    openers: ["كل بداية عظيمة تبدأ بخطوة", "أنت أقرب مما تظن", "قصتك تستحق أن تُروى"],
    voice: "صور شعرية هادئة تلامس الطموح والأمل",
    en: "inspiring, emotional, uplifting voice",
  },
  "غامض مشوّق": {
    openers: ["شيء ما يقترب…", "لن نخبرك كل شيء الآن", "خلف هذا الباب مفاجأة"],
    voice: "تلميحات قصيرة وأسئلة مفتوحة تبني الفضول",
    en: "mysterious, intriguing, teaser voice",
  },
  "فاخر هادئ": {
    openers: ["حيث تلتقي التفاصيل بالذوق", "فخامة لا تحتاج أن ترفع صوتها", "مصمم لمن يقدّر الفرق"],
    voice: "كلمات قليلة مختارة بعناية وإيقاع واثق",
    en: "quiet luxury, refined, understated voice",
  },
  "مباشر بلا لفّ": {
    openers: ["باختصار: هذا ما ستحصل عليه", "بلا مقدمات طويلة", "النتيجة أولًا، والتفاصيل بعدها"],
    voice: "وضوح كامل وأرقام وحقائق بلا حشو",
    en: "direct, no-nonsense, benefit-first voice",
  },
};

interface AudienceProfile {
  insight: string;
  register: string;
  en: string;
}

const AUDIENCES: Record<string, AudienceProfile> = {
  شباب: {
    insight: "جيل يقرر في ثلاث ثوانٍ ويكره الإعلانات التقليدية، فيُخاطب بلغة سريعة وميم خفيف",
    register: "عامية خفيفة وإيقاع سريع",
    en: "young audience, fast-paced, scroll-stopping",
  },
  أمهات: {
    insight: "أمهات يبحثن عن الأمان والجودة وتوفير الوقت، وتقنعهن التفاصيل الصادقة",
    register: "دافئ مطمئن يركّز على راحة العائلة",
    en: "mothers, trust, safety and family comfort",
  },
  "رواد أعمال": {
    insight: "رواد أعمال يقيسون كل شيء بالعائد والوقت، فيحتاجون رقمًا واضحًا ووعدًا قابلًا للقياس",
    register: "عملي مركز على النتائج والنمو",
    en: "entrepreneurs, ROI-focused, ambitious",
  },
  طلاب: {
    insight: "طلاب بميزانية محدودة وطموح كبير، يجذبهم السعر العادل وروح المجتمع",
    register: "خفيف قريب من لغة الجامعة",
    en: "students, budget-aware, community-driven",
  },
  عائلات: {
    insight: "عائلات تبحث عن لحظات مشتركة وقيمة مقابل المال دون التضحية بالجودة",
    register: "عائلي دافئ يبرز المشاركة",
    en: "families, togetherness and value",
  },
  "محترفون وموظفون": {
    insight: "محترفون وقتهم ضيق، يقتنعون بالكفاءة والمظهر المهني الموثوق",
    register: "مهني مختصر يحترم الوقت",
    en: "busy professionals, efficiency and polish",
  },
  "عشاق الموضة": {
    insight: "عشاق موضة يلتقطون التفاصيل قبل الجميع ويحبون أن يكونوا أول من يعرف",
    register: "أنيق واثق بمفردات الموضة",
    en: "fashion lovers, trend-first, detail-obsessed",
  },
  رياضيون: {
    insight: "رياضيون تحركهم الأرقام والتحدي، ويستجيبون للغة الأداء والإنجاز",
    register: "قوي محفّز بلغة التحدي",
    en: "athletes, performance and challenge driven",
  },
  "أصحاب مشاريع صغيرة": {
    insight: "أصحاب مشاريع صغيرة يريدون حلولًا عملية بسعر معقول ودعمًا حقيقيًا",
    register: "عملي داعم بلا مصطلحات معقدة",
    en: "small business owners, practical and supportive",
  },
  "جمهور عام": {
    insight: "جمهور واسع يحتاج رسالة واضحة من أول نظرة بلا افتراض معرفة مسبقة",
    register: "بسيط واضح يناسب الجميع",
    en: "general audience, clear and accessible",
  },
};

/* ─── Platform / content-type specs ──────────────────────────────── */

interface PlatformProfile {
  spec: string;
  aspect: string;
  duration: string;
  dimensionAsset: string;
  en: string;
}

const PLATFORMS: Record<string, PlatformProfile> = {
  إنستغرام: {
    spec: "مربع أو عمودي ٤:٥، والعنوان داخل منطقة الأمان بعيدًا عن واجهة التطبيق",
    aspect: "4:5 vertical",
    duration: "15-30 seconds",
    dimensionAsset: "مقاس «بوست إنستغرام» 1080×1080",
    en: "Instagram post",
  },
  "تيك توك": {
    spec: "عمودي كامل ٩:١٦، خطاف بصري في أول ثانيتين ونص كبير يُقرأ بلا صوت",
    aspect: "9:16 vertical",
    duration: "15-25 seconds",
    dimensionAsset: "مقاس «فيديو تيك توك» 1080×1920",
    en: "TikTok vertical video",
  },
  يوتيوب: {
    spec: "أفقي ١٦:٩، عنوان من ثلاث كلمات كحد أقصى يُقرأ بحجم مصغّر",
    aspect: "16:9 horizontal",
    duration: "30-45 seconds",
    dimensionAsset: "مقاس «غلاف يوتيوب» 2560×1440",
    en: "YouTube thumbnail/cover",
  },
  فيسبوك: {
    spec: "أفقي أو مربع، رسالة واضحة لجمهور يتصفح بسرعة على الجوال",
    aspect: "1.91:1 horizontal",
    duration: "20-40 seconds",
    dimensionAsset: "مقاس «بوست فيسبوك» 1200×630",
    en: "Facebook post",
  },
  لينكدإن: {
    spec: "أفقي مهني، بيانات ووجوه حقيقية تبني المصداقية أكثر من الزخرفة",
    aspect: "1.91:1 horizontal",
    duration: "30-60 seconds",
    dimensionAsset: "مقاس «بوست لينكدإن» 1200×627",
    en: "LinkedIn professional post",
  },
  "X (تويتر)": {
    spec: "أفقي ١٦:٩، فكرة واحدة حادة تُفهم من النظرة الأولى",
    aspect: "16:9 horizontal",
    duration: "15-30 seconds",
    dimensionAsset: "مقاس «بوست تويتر/X» 1600×900",
    en: "X (Twitter) post",
  },
  بنترست: {
    spec: "عمودي طويل ٢:٣، صورة ملهمة قابلة للحفظ وإعادة النشر",
    aspect: "2:3 vertical",
    duration: "10-20 seconds",
    dimensionAsset: "مقاس بنترست 1000×1500",
    en: "Pinterest pin",
  },
  طباعة: {
    spec: "دقة ٣٠٠ DPI وهوامش قص آمنة، والعنوان يُقرأ من مسافة مترين",
    aspect: "A4 portrait",
    duration: "not applicable (print)",
    dimensionAsset: "مقاس «بوستر A4» 2480×3508",
    en: "print poster",
  },
};

interface ContentProfile {
  structure: string;
  templateAsset: string;
  en: string;
}

const CONTENT_TYPES: Record<string, ContentProfile> = {
  "بوست إنستغرام": {
    structure: "لقطة بطل واحدة وعنوان قصير ودعوة واضحة في الأسفل",
    templateAsset: "قالب بوست إنستغرام",
    en: "Instagram feed post",
  },
  ريلز: {
    structure: "خطاف في أول ثانيتين، ثلاث لقطات سريعة، وخاتمة بالدعوة لاتخاذ إجراء",
    templateAsset: "قالب ريلز إنستغرام",
    en: "Instagram Reel",
  },
  ستوري: {
    structure: "عنصر تفاعلي (استطلاع أو سؤال) ومساحة آمنة أعلى وأسفل الشاشة",
    templateAsset: "قالب ستوري إنستغرام",
    en: "Instagram Story",
  },
  "كاروسيل تعليمي": {
    structure: "غلاف يعد بنتيجة، شرائح خطوات مرقّمة، وشريحة أخيرة للخلاصة والدعوة",
    templateAsset: "قالب كاروسيل تعليمي",
    en: "educational carousel",
  },
  "إعلان منتج": {
    structure: "المنتج كبطل، فائدة واحدة رئيسية، وسعر أو عرض بارز بلا تشتيت",
    templateAsset: "قالب إعلان منتج",
    en: "product advertisement",
  },
  "غلاف يوتيوب": {
    structure: "وجه أو منتج كبير، ثلاث كلمات ضخمة، وتباين ينجو في الحجم المصغّر",
    templateAsset: "قالب غلاف يوتيوب",
    en: "YouTube channel cover",
  },
  "صورة مصغرة يوتيوب": {
    structure: "تعبير وجه مبالغ فيه أو منتج مقصوص، وكلمتان بحد أقصى بخط عريض",
    templateAsset: "قالب صورة مصغرة يوتيوب",
    en: "YouTube thumbnail",
  },
  "غلاف فيسبوك": {
    structure: "مشهد واسع وشعار في منطقة الأمان بعيدًا عن صورة الملف الشخصي",
    templateAsset: "قالب غلاف فيسبوك",
    en: "Facebook cover",
  },
  بوستر: {
    structure: "تسلسل بصري من بعيد: عنوان ضخم، صورة بطل، ثم تفاصيل صغيرة في الأسفل",
    templateAsset: "قالب بوستر A4",
    en: "poster",
  },
  "فلاير ترويجي": {
    structure: "عرض واضح في الأعلى، نقاط فوائد سريعة، ووسيلة تواصل بارزة",
    templateAsset: "قالب فلاير ترويجي",
    en: "promotional flyer",
  },
  "هوية بصرية": {
    structure: "لوحة هوية: شعار، ألوان، خطوط، وتطبيقات مصغّرة على بطاقة وتغليف",
    templateAsset: "قالب عرض هوية بصرية",
    en: "brand identity board",
  },
  "عرض تقديمي": {
    structure: "شريحة عنوان قوية، فكرة واحدة لكل شريحة، ورسوم بيانية بسيطة",
    templateAsset: "قالب عرض تقديمي",
    en: "presentation slide deck",
  },
  "بانر موقع إلكتروني": {
    structure: "عنوان ودعوة في جهة، وبطل بصري في الجهة المقابلة مع مساحة تنفس",
    templateAsset: "قالب بانر موقع",
    en: "website hero banner",
  },
  "بطاقة عمل": {
    structure: "وجه نظيف بالشعار والاسم، ووجه خلفي بمعلومات التواصل مرتبة",
    templateAsset: "قالب بطاقة عمل",
    en: "business card",
  },
};

/* ─── Creative angle archetypes (batch diversity) ────────────────── */

interface Angle {
  name: string;
  concept: string;
  layout: string;
  copyFrame: string;
  en: string;
}

const ANGLES: Angle[] = [
  {
    name: "البطل المنفرد",
    concept:
      "يُقدَّم {subject} كبطل وحيد في المنتصف بلا منافسين، وكل عنصر حوله يخدم لحظة ظهوره الأولى داخل {scene}",
    layout: "بطل مركزي كبير بإضاءة موجهة وخلفية هادئة تزيد حضوره",
    copyFrame: "عنوان يعلن وصول البطل، وسطر واحد يشرح لماذا يستحق الانتباه",
    en: "single hero subject centered, dramatic spotlight, clean backdrop",
  },
  {
    name: "قبل / بعد",
    concept:
      "انقسام بصري صريح بين حالة قبل وحالة بعد، حيث يظهر أثر {subject} في ثانية واحدة دون شرح طويل",
    layout: "نصفان متقابلان بخط فاصل مائل، باهت قبل ومشرق بعد",
    copyFrame: "سؤال عن الحالة الحالية ثم وعد بالنتيجة، مع دعوة للبدء اليوم",
    en: "split-screen before and after transformation, dull vs vibrant halves",
  },
  {
    name: "قصة مصغّرة",
    concept:
      "ثلاث لحظات متتابعة تحكي قصة قصيرة بطلها {subject} داخل {scene}، من المشكلة إلى لحظة الرضا",
    layout: "ثلاثة إطارات متدرجة الأحجام تقود العين كشريط قصصي",
    copyFrame: "بداية تشدّ، وسط يبني، وخاتمة تحمل الدعوة بشكل طبيعي",
    en: "three-frame mini story sequence, problem to satisfying resolution",
  },
  {
    name: "الرقم الصادم",
    concept:
      "رقم واحد كبير يتصدر المشهد ويرتبط مباشرة بـ{benefit}، بينما يظهر {subject} كدليل بصري بجانبه",
    layout: "رقم عملاق في ثلث الإطار وبطل بصري يوازنه في الثلث المقابل",
    copyFrame: "الرقم أولًا، ثم تفسيره في سطر، ثم الدعوة",
    en: "one huge bold number dominating the frame with supporting hero visual",
  },
  {
    name: "سؤال الفضول",
    concept:
      "يبدأ التصميم بسؤال يفتح فجوة فضول حول {subject}، ولا تُغلق الفجوة إلا بمتابعة المحتوى حتى النهاية",
    layout: "علامة استفهام أو عنصر مخفي جزئيًا يثير الترقب في المنتصف",
    copyFrame: "سؤال قصير حاد، تلميح بلا إجابة كاملة، ودعوة للاكتشاف",
    en: "curiosity-gap question, partially hidden element teasing the reveal",
  },
  {
    name: "التفصيل المكبّر",
    concept:
      "لقطة ماكرو جريئة على أدق تفاصيل {subject} حتى يتحول التفصيل الصغير إلى لوحة كاملة داخل {scene}",
    layout: "تكبير شديد يملأ الإطار، وعنوان صغير واثق في زاوية هادئة",
    copyFrame: "كلمات قليلة واثقة تدع التفاصيل تتكلم",
    en: "extreme macro close-up filling the frame, texture and detail as art",
  },
  {
    name: "الكواليس",
    concept:
      "نظرة صادقة من خلف الكواليس على صناعة {subject}، حيث تصبح الأيدي والعمل الحقيقي هما نجوم المشهد",
    layout: "لقطة وثائقية عفوية بإضاءة طبيعية وعناصر عمل حقيقية حول البطل",
    copyFrame: "حكاية قصيرة عن الجهد والحرفة، وخاتمة تدعو لتجربة النتيجة",
    en: "behind-the-scenes documentary shot, real hands at work, authentic light",
  },
  {
    name: "الدليل الاجتماعي",
    concept:
      "وجوه وآراء حقيقية تحيط بـ{subject} لتقول الرسالة بدلًا عن العلامة: الناس جرّبوا وأحبّوا",
    layout: "بطاقات شهادات صغيرة حول البطل المركزي مع نجوم تقييم واضحة",
    copyFrame: "اقتباس عميل حقيقي الأسلوب، ثم دعوة للانضمام لمن جرّبوا",
    en: "social proof layout, testimonial cards and star ratings around hero",
  },
  {
    name: "المقارنة الذكية",
    concept:
      "مقارنة بصرية عادلة بين الطريقة القديمة وطريقة {subject}، تنتهي بنتيجة واضحة لصالح الجديد",
    layout: "عمودان متقابلان: رمادي مزدحم مقابل ملوّن منظم",
    copyFrame: "«بدلًا من… جرّب…» بصياغة سريعة المقارنة",
    en: "side-by-side comparison, cluttered old way vs clean new way",
  },
  {
    name: "العدّ التنازلي",
    concept:
      "إحساس بالمهلة القصيرة يحيط بـ{subject}: مؤقّت أو أيام متبقية تجعل القرار الآن لا غدًا",
    layout: "شريط عدّ تنازلي بارز في الأعلى وبطل مضاء كأنه على مسرح",
    copyFrame: "مهلة واضحة، سبب للسرعة، ودعوة فورية",
    en: "countdown urgency design, timer strip, stage-lit hero subject",
  },
];

/* ─── Title templates ────────────────────────────────────────────── */

const TITLE_TEMPLATES: string[] = [
  "{hook}: {subject}",
  "{subject}… {benefit}",
  "حكاية {subject}",
  "{subject} بعيون {audience}",
  "لماذا يتحدث الجميع عن {subject}؟",
  "{subject} كما لم تره من قبل",
  "ثلاث ثوانٍ مع {subject}",
  "{benefit} — يبدأ من هنا",
  "سرّ {subject} الذي لا يُقال",
  "{subject} في {sceneShort}",
  "يوم كامل مع {subject}",
  "من أول نظرة: {subject}",
];

const CUSTOM_TITLE_TEMPLATES: string[] = [
  "{custom} — بروح {industry}",
  "«{custom}»: فكرة تليق بـ{audience}",
  "{custom}… كما يجب أن تُروى",
  "حول {custom}: زاوية جديدة",
  "{custom} بلمسة {style}",
  "{opener} {custom} يخطف العين",
  "سرّ {custom} الذي سيتحدث عنه الجميع",
  "{custom} من أول ثانية",
  "لماذا {custom} الآن؟",
  "{custom}: {benefit}",
  "حكاية {custom} في مشهد واحد",
  "{custom} بعيون {audience}",
  "ثلاث ثوانٍ تكفي: {custom}",
  "{custom}… بلا كلام زائد",
  "الوجه الآخر لـ{custom}",
  "{custom} كما لم يُقدَّم من قبل",
];

const HEADLINE_TEMPLATES: string[] = [
  "{opener} {benefit}.",
  "{hook} — {benefit}.",
  "{subject}، لأن {benefit}.",
  "{opener} جرّب {subject} وستفهم.",
];

/* ─── Profile resolution (exact → fuzzy → generic) ───────────────── */

function resolve<T>(bank: Record<string, T>, label: string): T | undefined {
  const clean = label.trim();
  if (bank[clean]) return bank[clean];
  const key = Object.keys(bank).find(
    (k) =>
      clean.includes(k) ||
      k.includes(clean) ||
      clean.split(/\s+/).some((w) => w.length > 2 && k.includes(w)),
  );
  return key ? bank[key] : undefined;
}

function genericIndustry(label: string): IndustryProfile {
  const name = label.trim() || "منتجك";
  return {
    subjects: [
      `${name} في أفضل صورة`,
      `تجربة ${name} الكاملة`,
      `تفاصيل ${name} التي تفرق`,
      `قصة ${name} من البداية`,
    ],
    scenes: [
      "مشهد نظيف بإضاءة طبيعية وخلفية هادئة",
      "بيئة عمل حقيقية نابضة بالحياة",
      "استوديو بسيط يبرز التفاصيل",
    ],
    props: ["عناصر داعمة مرتبة بعناية حول البطل", "أدوات العمل الحقيقية في الخلفية"],
    benefits: ["جودة تلاحظها من أول مرة", "تجربة مصممة حولك أنت", "قيمة حقيقية مقابل ما تدفع"],
    enSubject: `hero presentation of ${name}`,
    enScene: "clean bright setting with natural light",
    iconSet: "أيقونات عامة خطية",
    gradient: "تدرج «شفق هادئ»",
  };
}

const GENERIC_GOAL: GoalProfile = {
  angles: ["رسالة واحدة واضحة لا تتشتت", "إظهار الفائدة من أول نظرة"],
  ctas: ["اكتشف المزيد", "ابدأ الآن", "تواصل معنا"],
  hooks: ["شيء يستحق انتباهك", "فكرة بسيطة بأثر كبير"],
  en: "communicate one clear benefit",
};

const GENERIC_STYLE: StyleProfile = {
  direction: "تكوين متوازن وألوان متناسقة وعنوان واضح التسلسل",
  layout: "بطل بصري في المنتصف وعنوان في الثلث العلوي",
  texture: "أسطح نظيفة وظلال ناعمة",
  en: "clean balanced design",
};

const GENERIC_TONE: ToneProfile = {
  openers: ["أهلًا بك", "عندنا ما يهمك"],
  voice: "لغة واضحة وودودة",
  en: "clear friendly voice",
};

const GENERIC_AUDIENCE: AudienceProfile = {
  insight: "جمهور يحتاج رسالة واضحة من أول نظرة",
  register: "بسيط ومباشر",
  en: "general audience",
};

const GENERIC_PLATFORM: PlatformProfile = {
  spec: "تكوين آمن الحواف وعنوان كبير يُقرأ على الجوال",
  aspect: "4:5 vertical",
  duration: "15-30 seconds",
  dimensionAsset: "مقاس «بوست إنستغرام» 1080×1080",
  en: "social media post",
};

const GENERIC_CONTENT: ContentProfile = {
  structure: "لقطة بطل واحدة وعنوان قصير ودعوة واضحة",
  templateAsset: "قالب بوست إنستغرام",
  en: "social media design",
};

/* ─── Composition ────────────────────────────────────────────────── */

function normalizeInput(input: IdeaInput): IdeaInput {
  const fallback = (value: string | undefined, def: string) =>
    value && value.trim().length > 0 ? value.trim() : def;
  return {
    contentType: fallback(input.contentType, "بوست إنستغرام"),
    platform: fallback(input.platform, "إنستغرام"),
    industry: fallback(input.industry, "متجر إلكتروني"),
    goal: fallback(input.goal, "زيادة المبيعات"),
    visualStyle: fallback(input.visualStyle, "بسيط نظيف"),
    tone: fallback(input.tone, "ودود قريب"),
    audience: fallback(input.audience, "جمهور عام"),
    colorPreference: fallback(input.colorPreference, "بلا تفضيل"),
    ...(input.customDescription && input.customDescription.trim().length > 0
      ? { customDescription: input.customDescription.trim() }
      : {}),
  };
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trim()}…`;
}

interface AvoidSets {
  titles: Set<string>;
  subjects: Set<string>;
  palettes: Set<string>;
}

function composeIdea(
  input: IdeaInput,
  rng: Rng,
  angle: Angle,
  avoid: AvoidSets,
): { idea: IdeaResult; subject: string; paletteName: string } {
  const industry = resolve(INDUSTRIES, input.industry) ?? genericIndustry(input.industry);
  const goal = resolve(GOALS, input.goal) ?? GENERIC_GOAL;
  const style = resolve(STYLES, input.visualStyle) ?? GENERIC_STYLE;
  const tone = resolve(TONES, input.tone) ?? GENERIC_TONE;
  const audience = resolve(AUDIENCES, input.audience) ?? GENERIC_AUDIENCE;
  const platform = resolve(PLATFORMS, input.platform) ?? GENERIC_PLATFORM;
  const content = resolve(CONTENT_TYPES, input.contentType) ?? GENERIC_CONTENT;

  const freshSubjects = industry.subjects.filter((s) => !avoid.subjects.has(s));
  const subject = pick(rng, freshSubjects.length > 0 ? freshSubjects : industry.subjects);
  const scene = pick(rng, industry.scenes);
  const props = pickDistinct(rng, industry.props, 2);
  const benefit = pick(rng, industry.benefits);
  const goalAngle = pick(rng, goal.angles);
  const hook = pick(rng, goal.hooks);
  const cta = pick(rng, goal.ctas);
  const opener = pick(rng, tone.openers);

  // Palette: honor the preference; "بلا تفضيل" lets the style steer.
  let palettePool: Palette[] =
    resolve(PALETTES, input.colorPreference) ?? (PALETTES["بلا تفضيل"] as Palette[]);
  if (input.colorPreference === "بلا تفضيل") {
    const hint = STYLE_PALETTE_HINT[input.visualStyle];
    if (hint && PALETTES[hint] && rng() < 0.75) palettePool = PALETTES[hint] as Palette[];
  }
  const freshPalettes = palettePool.filter((p) => !avoid.palettes.has(p.name));
  const palette = pick(rng, freshPalettes.length > 0 ? freshPalettes : palettePool);
  const colors = palette.colors.slice(0, rng() < 0.5 ? 4 : 5);

  const typePool = TYPE_PAIRINGS.filter((t) => t.styles.includes(input.visualStyle));
  const typography = pick(rng, typePool.length > 0 ? typePool : TYPE_PAIRINGS).text;

  const custom = input.customDescription ?? "";
  const values: Record<string, string> = {
    subject,
    scene,
    sceneShort: truncate(scene, 42),
    benefit,
    hook,
    audience: input.audience,
    industry: input.industry,
    style: input.visualStyle,
    custom: truncate(custom, 48),
    opener,
  };

  const title = custom
    ? fill(pick(rng, CUSTOM_TITLE_TEMPLATES), values)
    : fill(pick(rng, TITLE_TEMPLATES), values);

  const conceptParts = [
    `زاوية «${angle.name}»: ${fill(angle.concept, values)}.`,
    `المشهد الأساسي: ${scene}، مع ${props.join(" و")}.`,
    `الرسالة موجهة إلى ${input.audience} — ${audience.insight}.`,
    `الهدف التسويقي (${input.goal}) يتحقق عبر ${goalAngle}.`,
  ];
  if (custom) {
    conceptParts.splice(
      1,
      0,
      `الفكرة مبنية حول وصفك: «${truncate(custom, 180)}» وتُترجم بصريًا في قلب المشهد لا كعنصر جانبي.`,
    );
  }
  const concept = conceptParts.join(" ");

  const visualDirection = [
    `الأسلوب (${input.visualStyle}): ${style.direction}.`,
    `التكوين: ${angle.layout}؛ وبنية المحتوى: ${content.structure}.`,
    `الخامات والملمس: ${style.texture}.`,
    `الألوان من لوحة «${palette.name}»: الأساسي ${colors[0]} للخلفية أو البطل، والمساند ${colors[1]} للعناصر الثانوية، ولمسة ${colors[2]} للعناوين والدعوة لاتخاذ إجراء، مع ${colors[3]} للمساحات الهادئة.`,
    `مواصفات ${input.platform}: ${platform.spec}.`,
  ].join(" ");

  const headline = fill(pick(rng, HEADLINE_TEMPLATES), values);
  const bodyVariants = [
    `${benefit}، بصياغة ${tone.voice} تناسب ${input.audience}.`,
    `لأن ${audience.register} هو ما يصل فعلًا إلى ${input.audience}، تأتي الرسالة قصيرة وواضحة: ${benefit}.`,
    `${subject}: ${benefit}، وهذه هي الرسالة كلها بلا حشو.`,
  ];
  const suggestedCopy = [
    `العنوان: ${headline}`,
    `النص: ${pick(rng, bodyVariants)}`,
    `الدعوة لاتخاذ إجراء: ${cta}`,
  ].join("\n");

  const recommendedAssets = Array.from(
    new Set([
      content.templateAsset,
      platform.dimensionAsset,
      `لوحة ألوان «${palette.name}»`,
      industry.iconSet,
      industry.gradient,
    ]),
  ).slice(0, 5);

  const hexList = colors.join(", ");
  const imagePrompt = [
    `Create a ${content.en} design (${platform.aspect}, optimized for ${platform.en}): ${industry.enSubject}, set in ${industry.enScene}.`,
    `Creative angle: ${angle.en}. Visual style: ${style.en}.`,
    `Color palette (use exactly these HEX colors): ${hexList}.`,
    custom
      ? "The composition must center on the client's custom concept as the unmistakable focal point of the scene."
      : "",
    `Goal: ${goal.en}. Audience: ${audience.en}. Tone: ${tone.en}.`,
    `Leave clean negative space in the upper third for an Arabic headline (do not render any text or letters in the image).`,
    `Professional advertising quality, sharp focus, balanced composition, high detail.`,
  ]
    .filter(Boolean)
    .join(" ");

  const videoPrompt = [
    `Create a ${platform.duration} ${platform.en} (${platform.aspect}) for a ${INDUSTRY_EN[input.industry] ?? "local business"} brand.`,
    `Opening hook (first 2 seconds): ${angle.en} — ${industry.enSubject}, immediate visual impact, no slow fade-in.`,
    `Scene 1 (0-5s): establish ${industry.enScene}. Scene 2 (5-15s): dynamic close-ups and smooth camera movement (slow push-in, then gentle orbit) showcasing details and props. Scene 3 (final 5s): hero shot settles center-frame with clean negative space for an Arabic end-card headline and call to action.`,
    `Visual style: ${style.en}. Color palette: ${hexList}. Lighting: cinematic, consistent throughout.`,
    custom
      ? "Visualize the client's custom concept as the central subject throughout every scene."
      : "",
    `Goal: ${goal.en}. Mood: ${tone.en}. Smooth transitions, no distorted hands or faces, no on-screen text or logos.`,
  ]
    .filter(Boolean)
    .join(" ");

  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.floor(rng() * 0xffffffff).toString(16)}`;

  const idea: IdeaResult = {
    id: `idea-${uuid}`,
    title,
    concept,
    visualDirection,
    suggestedCopy,
    suggestedColors: colors,
    suggestedTypography: typography,
    recommendedAssets,
    imagePrompt,
    videoPrompt,
    createdAt: new Date().toISOString(),
  };
  return { idea, subject, paletteName: palette.name };
}

/* ─── Public API ─────────────────────────────────────────────────── */

/**
 * Generate a batch of distinct ideas. Each idea in the batch is forced
 * onto a different creative angle, with different subjects, palettes
 * and titles where the banks allow it.
 */
export async function generateIdeas(input: IdeaInput, count = 3): Promise<IdeaResult[]> {
  const normalized = normalizeInput(input);
  const total = Math.max(1, Math.min(12, Math.floor(count) || 3));

  generationCounter += 1;
  const seed = hashString(JSON.stringify(normalized)) ^ Math.imul(generationCounter, 0x9e3779b1);
  const batchRng = mulberry32(seed);
  const angles = pickDistinct(batchRng, ANGLES, total);

  const avoid: AvoidSets = {
    titles: new Set(lastBatchTitles),
    subjects: new Set(),
    palettes: new Set(),
  };
  const results: IdeaResult[] = [];

  for (let i = 0; i < total; i++) {
    const angle = angles[i % angles.length] as Angle;
    let composed: { idea: IdeaResult; subject: string; paletteName: string } | undefined;
    // Retry with a shifted salt until the title is fresh within the batch.
    for (let attempt = 0; attempt < 24; attempt++) {
      const rng = mulberry32(seed + i * 7919 + attempt * 104729);
      composed = composeIdea(normalized, rng, angle, avoid);
      if (!avoid.titles.has(composed.idea.title)) break;
    }
    const final = composed as { idea: IdeaResult; subject: string; paletteName: string };
    avoid.titles.add(final.idea.title);
    avoid.subjects.add(final.subject);
    avoid.palettes.add(final.paletteName);
    results.push(final.idea);
  }

  lastBatchTitles = new Set(results.map((r) => r.title));
  return results;
}

/** Generate a single idea. Regenerating with the same input differs. */
export async function generateIdea(input: IdeaInput): Promise<IdeaResult> {
  const [idea] = await generateIdeas(input, 1);
  return idea as IdeaResult;
}
