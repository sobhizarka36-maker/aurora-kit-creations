import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useRef } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

/* ─── Data ─── */
const iconsData = [
  { e: "🚀", n: "صاروخ", d: "إطلاق منتجات وعروض" },
  { e: "💎", n: "جوهرة", d: "عروض VIP ومنتجات فاخرة" },
  { e: "🔥", n: "نار", d: "تخفيضات وأشياء رائجة" },
  { e: "⚡", n: "برق", d: "خدمات سريعة وطاقة" },
  { e: "🌟", n: "نجمة", d: "تميز وتقييمات" },
  { e: "🎁", n: "هدية", d: "هدايا وعروض مجانية" },
  { e: "📊", n: "رسم بياني", d: "إنفوجرافيك ونتائج" },
  { e: "💬", n: "فقاعة حديث", d: "شهادات عملاء" },
];

const videosData = [
  { t: "ريلز إعلاني سريع", d: "افتتاحية صادمة (ثانية واحدة) → عرض المنتج مع زوم ناعم → نص العرض بلون بارز → CTA ختامي. موسيقى حماسية، مدة 15 ثانية.", tag: "Reels / TikTok" },
  { t: "قبل وبعد", d: "شاشة منقسمة: قبل على اليمين وبعد على اليسار مع انتقال انزلاقي، نص كبير بالمنتصف يوضح التحول.", tag: "تفاعلي" },
  { t: "عرض شرائح أنيق", d: "5 شرائح بإنتقال Fade ناعم، كل شريحة جملة قصيرة + صورة بخلفية مموهة، إيقاع بطيء ومريح.", tag: "Instagram" },
  { t: "شهادة عميل", d: "صورة العميل دائرية بالوسط → الاقتباس يظهر كلمة كلمة → تقييم نجوم متحرك → الشعار.", tag: "Trust Building" },
  { t: "عد تنازلي للعرض", d: "أرقام كبيرة بتأثير Bounce مع خلفية متدرجة متحركة، ينتهي بكود الخصم.", tag: "Promo" },
  { t: "خلفية فيديو للنص", d: "مقطع طبيعة/مدينة بطيء مع طبقة تعتيم شفافة، والمساحة فارغة لإضافة نصك فوقه.", tag: "Backgrounds" },
];

const palettesData = [
  { n: "شفق هادئ", c: ["#3ff5d4", "#1a6b7a", "#0d2b33", "#f9f871"] },
  { n: "غروب مرجاني", c: ["#ff7e6b", "#c94f6d", "#5c2a4d", "#ffe3c4"] },
  { n: "ليمون منعش", c: ["#f9f871", "#b8cc66", "#3a5a40", "#fffbe6"] },
  { n: "محيط عميق", c: ["#0a4d5c", "#12708a", "#3fbfd4", "#e8fbff"] },
  { n: "فاخر ذهبي", c: ["#0d1b2a", "#1b263b", "#e0c368", "#f5efe0"] },
];

const fontsData = [
  ["Cairo + Tajawal", "عناوين Cairo Bold مع نصوص Tajawal — عصري وواضح"],
  ["Almarai + Changa", "الريادة الرسمية مع لمسة شبابية"],
  ["Amiri + Cairo", "فخامة تراثية للعناوين مع حداثة للنص"],
  ["Lalezar + Noto Kufi", "جرأة تسويقية عالية للإعلانات"],
];

const sizesData = [
  ["بوست إنستغرام", "1080 × 1080"],
  ["ستوري / ريلز", "1080 × 1920"],
  ["غلاف فيسبوك", "1640 × 856"],
  ["بوست تويتر/X", "1600 × 900"],
  ["غلاف يوتيوب", "2560 × 1440"],
  ["صورة مصغرة يوتيوب", "1280 × 720"],
  ["بوستر A4", "2480 × 3508"],
  ["بطاقة عمل", "1050 × 600"],
];

const ideasData = [
  "صمم إنفوجرافيك \"٥ أخطاء بتدمّر...\" بمجالك",
  "قالب اقتباس بخلفية متدرجة ونص بخط ضخم بالمنتصف",
  "بوست تشويقي: صورة مموهة وسؤال \"هل تعلم؟\"",
  "كاروسيل ٥ شرائح: مشكلة → حل → مثال → نتيجة → CTA",
  "تصميم قائمة أسعار بأسلوب Minimalist مع أيقونات",
  "غلاف بودكاست بألوان جريئة وعنوان ضخم قابل للقراءة",
  "ستوري استفتاء بخلفية ملونة وسؤال تفاعلي",
  "قالب عرض منتج بزاوية ثلاثية الأبعاد وظل ناعم",
];

const tabs = [
  { id: "icons", label: "🎯 الأيقونات" },
  { id: "video", label: "🎬 قوالب الفيديو" },
  { id: "colors", label: "🎨 الألوان والخطوط" },
  { id: "sizes", label: "📐 دليل المقاسات" },
  { id: "ideas", label: "💡 مولّد الأفكار" },
];

const glowColors = [
  "rgba(63,245,212,.12)",
  "rgba(255,126,107,.12)",
  "rgba(249,248,113,.12)",
  "rgba(63,245,212,.12)",
  "rgba(255,126,107,.12)",
];

/* ─── Component ─── */
function Index() {
  const [activeTab, setActiveTab] = useState("icons");
  const [glowPos, setGlowPos] = useState({ x: 0, y: 0 });
  const [glowColor, setGlowColor] = useState(glowColors[0]);
  const [ideaText, setIdeaText] = useState("اضغط الزر تحت وابدأ الإبداع 🚀");
  const [ideaOpacity, setIdeaOpacity] = useState(1);
  const mainRef = useRef<HTMLDivElement>(null);

  /* Mouse glow */
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setGlowPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const handleTabChange = useCallback((id: string, index: number) => {
    setActiveTab(id);
    setGlowColor(glowColors[index]);
  }, []);

  /* Icon actions */
  const copyIcon = useCallback((emoji: string) => {
    navigator.clipboard.writeText(emoji).then(() => {
      alert("تم النسخ! الصقه مباشرة داخل Canva ✓");
    });
  }, []);

  const downloadEmoji = useCallback((name: string, emoji: string) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.font = "420px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 256, 286);
    const a = document.createElement("a");
    a.download = name + ".png";
    a.href = c.toDataURL();
    a.click();
  }, []);

  /* Palette copy */
  const copyPalette = useCallback((colors: string[], name: string) => {
    navigator.clipboard.writeText(colors.join("\n")).then(() => {
      alert(`تم نسخ لوحة "${name}" ✓`);
    });
  }, []);

  /* Idea generator */
  const newIdea = useCallback(() => {
    setIdeaOpacity(0);
    setTimeout(() => {
      setIdeaText("💡 " + ideasData[Math.floor(Math.random() * ideasData.length)]);
      setIdeaOpacity(1);
    }, 250);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ backgroundColor: "#070b14" }}>
      {/* Aurora background */}
      <div className="fixed inset-0 -z-10 overflow-hidden" style={{ filter: "blur(90px)", opacity: 0.55 }}>
        <div
          className="absolute rounded-full"
          style={{
            width: "55vw", height: "55vw",
            backgroundColor: "#0a4d5c",
            top: "-15%", right: "-10%",
            mixBlendMode: "screen",
            animation: "aurora-float 18s ease-in-out infinite alternate",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: "45vw", height: "45vw",
            backgroundColor: "#5c2a1a",
            bottom: "-20%", left: "-10%",
            mixBlendMode: "screen",
            animation: "aurora-float 18s ease-in-out infinite alternate",
            animationDelay: "-6s",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: "35vw", height: "35vw",
            backgroundColor: "#4d4a12",
            top: "30%", left: "35%",
            mixBlendMode: "screen",
            animation: "aurora-float 18s ease-in-out infinite alternate",
            animationDelay: "-12s",
          }}
        />
      </div>

      {/* Mouse glow */}
      <div
        className="fixed pointer-events-none z-0"
        style={{
          width: 300, height: 300, borderRadius: "50%",
          background: `radial-gradient(circle,${glowColor},transparent 65%)`,
          left: glowPos.x, top: glowPos.y,
          transform: "translate(-50%, -50%)",
          transition: "background 0.5s",
        }}
      />

      {/* Header */}
      <header className="relative z-10 text-center px-5 pt-16 pb-10">
        <span
          className="inline-block px-5 py-1.5 rounded-full text-sm mb-5"
          style={{
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.06)",
            backdropFilter: "blur(12px)",
            color: "#3ff5d4",
          }}
        >
          ✦ صُنع خصيصاً لمستخدمي Canva ✦
        </span>
        <h1
          className="font-black leading-tight"
          style={{
            fontSize: "clamp(2.2rem, 6vw, 3.8rem)",
            background: "linear-gradient(120deg, #3ff5d4, #ff7e6b, #f9f871)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          AuroraKit
        </h1>
        <p className="mt-4 mx-auto max-w-lg text-base" style={{ color: "#8fa8c0" }}>
          رفيقك الإبداعي داخل Canva — أيقونات، قوالب فيديو، ألوان، خطوط، ومقاسات… كل شي بمكان واحد.
        </p>
      </header>

      {/* Navigation */}
      <nav className="sticky top-3 z-20 flex flex-wrap justify-center gap-2.5 px-5 py-5">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id, i)}
            className="px-5 py-2.5 rounded-full font-bold cursor-pointer transition-all duration-300 text-sm"
            style={{
              border: activeTab === tab.id ? "1px solid transparent" : "1px solid rgba(255,255,255,0.12)",
              background: activeTab === tab.id
                ? "linear-gradient(120deg, #3ff5d4, #ff7e6b)"
                : "rgba(255,255,255,0.06)",
              backdropFilter: "blur(14px)",
              color: activeTab === tab.id ? "#04121a" : "#eef6ff",
              animation: `aurora-breathe 3s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
              boxShadow: activeTab === tab.id ? "0 0 18px rgba(63,245,212,.25)" : "none",
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main ref={mainRef} className="relative z-10 mx-auto max-w-5xl px-5 pb-12">
        {/* ─── Icons Section ─── */}
        {activeTab === "icons" && (
          <section className="animate-rise">
            <h2 className="text-2xl font-black mt-8 mb-2" style={{ color: "#3ff5d4" }}>مكتبة الأيقونات</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>
              اضغط "SVG" لتحميل أيقونة بجودة عالية، أو "PNG" لتحميلها كصورة شفافة.
            </p>
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
              {iconsData.map((i) => (
                <div
                  key={i.n}
                  className="group relative rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backdropFilter: "blur(16px)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(63,245,212,.4)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 15px 40px rgba(0,0,0,.35)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <div
                    className="absolute top-0 right-0 left-0 h-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(90deg, #3ff5d4, #ff7e6b)" }}
                  />
                  <div className="text-4xl text-center py-3" style={{ filter: "drop-shadow(0 0 14px rgba(63,245,212,.4))" }}>
                    {i.e}
                  </div>
                  <h3 className="text-lg font-bold mb-1">{i.n}</h3>
                  <p className="text-sm leading-7" style={{ color: "#8fa8c0" }}>{i.d}</p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => copyIcon(i.e)}
                      className="flex-1 py-1.5 rounded-lg text-sm cursor-pointer transition-all duration-300 hover:bg-teal-500/15 hover:border-teal-400"
                      style={{ border: "1px solid rgba(255,255,255,0.12)", background: "transparent", color: "#eef6ff" }}
                    >
                      📋 انسخ
                    </button>
                    <button
                      onClick={() => downloadEmoji(i.n, i.e)}
                      className="flex-1 py-1.5 rounded-lg text-sm cursor-pointer transition-all duration-300 hover:bg-teal-500/15 hover:border-teal-400"
                      style={{ border: "1px solid rgba(255,255,255,0.12)", background: "transparent", color: "#eef6ff" }}
                    >
                      ⬇ PNG
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Video Section ─── */}
        {activeTab === "video" && (
          <section className="animate-rise">
            <h2 className="text-2xl font-black mt-8 mb-2" style={{ color: "#3ff5d4" }}>قوالب الفيديو الاحترافية</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>
              وصف تفصيلي جاهز تنسخه وتستخدمه كإلهام لبناء القالب داخل Canva.
            </p>
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {videosData.map((v) => (
                <div
                  key={v.t}
                  className="group relative rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backdropFilter: "blur(16px)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(63,245,212,.4)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 15px 40px rgba(0,0,0,.35)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <div
                    className="absolute top-0 right-0 left-0 h-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(90deg, #3ff5d4, #ff7e6b)" }}
                  />
                  <h3 className="text-lg font-bold mb-2">{v.t}</h3>
                  <p className="text-sm leading-7 mb-4" style={{ color: "#8fa8c0" }}>{v.d}</p>
                  <span
                    className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: "rgba(63,245,212,.12)", color: "#3ff5d4" }}
                  >
                    {v.tag}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Colors & Fonts Section ─── */}
        {activeTab === "colors" && (
          <section className="animate-rise">
            <h2 className="text-2xl font-black mt-8 mb-2" style={{ color: "#3ff5d4" }}>لوحات ألوان متناسقة</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>اضغط على أي لوحة لنسخ أكواد الألوان!</p>
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
              {palettesData.map((p) => (
                <div
                  key={p.n}
                  onClick={() => copyPalette(p.c, p.n)}
                  className="group relative rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backdropFilter: "blur(16px)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(63,245,212,.4)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 15px 40px rgba(0,0,0,.35)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <div
                    className="absolute top-0 right-0 left-0 h-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(90deg, #3ff5d4, #ff7e6b)" }}
                  />
                  <h3 className="text-lg font-bold mb-1">{p.n}</h3>
                  <p className="text-sm mb-3" style={{ color: "#8fa8c0" }}>اضغط للنسخ</p>
                  <div className="flex h-16 rounded-2xl overflow-hidden">
                    {p.c.map((color) => (
                      <div
                        key={color}
                        className="flex-1 transition-all duration-300 hover:flex-[1.6]"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-black mt-12 mb-2" style={{ color: "#3ff5d4" }}>تنسيقات خطوط مقترحة</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>تركيبات متوفرة داخل Canva مباشرة.</p>
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
              {fontsData.map((f) => (
                <div
                  key={f[0]}
                  className="group relative rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    backdropFilter: "blur(16px)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(63,245,212,.4)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 15px 40px rgba(0,0,0,.35)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <div
                    className="absolute top-0 right-0 left-0 h-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(90deg, #3ff5d4, #ff7e6b)" }}
                  />
                  <h3 className="text-lg font-bold mb-1">{f[0]}</h3>
                  <p className="text-sm leading-7" style={{ color: "#8fa8c0" }}>{f[1]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Sizes Section ─── */}
        {activeTab === "sizes" && (
          <section className="animate-rise">
            <h2 className="text-2xl font-black mt-8 mb-2" style={{ color: "#3ff5d4" }}>دليل مقاسات Canva الكامل</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>كل المقاسات الأساسية بالبكسل — لا تخطئ أبداً.</p>
            <div
              className="rounded-3xl overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                backdropFilter: "blur(16px)",
              }}
            >
              {sizesData.map((s, i) => (
                <div
                  key={s[0]}
                  className="flex justify-between items-center px-5 py-3.5"
                  style={{ borderBottom: i < sizesData.length - 1 ? "1px dashed rgba(255,255,255,0.12)" : "none" }}
                >
                  <span style={{ color: "#eef6ff" }}>{s[0]}</span>
                  <b style={{ color: "#f9f871" }}>{s[1]} px</b>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Ideas Section ─── */}
        {activeTab === "ideas" && (
          <section className="animate-rise">
            <h2 className="text-2xl font-black mt-8 mb-2" style={{ color: "#3ff5d4" }}>مولّد أفكار التصاميم</h2>
            <p className="mb-6" style={{ color: "#8fa8c0" }}>خلصت أفكار؟ اضغط الزر وخذ فكرة جديدة فوراً.</p>
            <div
              className="rounded-3xl p-8 text-center"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                backdropFilter: "blur(16px)",
              }}
            >
              <div
                className="text-xl font-bold leading-8 min-h-[60px] mb-6"
                style={{ color: "#eef6ff", opacity: ideaOpacity, transition: "opacity 0.25s" }}
              >
                {ideaText}
              </div>
              <button
                onClick={newIdea}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold cursor-pointer transition-all duration-300 hover:scale-105"
                style={{
                  background: "linear-gradient(120deg, #ff7e6b, #f9f871)",
                  color: "#04121a",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 25px rgba(63,245,212,.3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                }}
              >
                ✨ أعطني فكرة
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center px-5 py-10 text-sm" style={{ color: "#8fa8c0" }}>
        AuroraKit © 2025 — صُنع بحب لمصممي Canva العرب ✦
      </footer>
    </div>
  );
}
