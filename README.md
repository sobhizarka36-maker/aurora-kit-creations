# AuroraKit Creative Suite

<!DOCTYPE html>

<html lang="ar" dir="rtl">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>AuroraKit — مساعد مصممي Canva</title>

<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">

<style>

:root{

  --bg:#070b14;

  --panel:rgba(255,255,255,0.06);

  --border:rgba(255,255,255,0.12);

  --teal:#3ff5d4;

  --coral:#ff7e6b;

  --lemon:#f9f871;

  --text:#eef6ff;

  --muted:#8fa8c0;

}

*{margin:0;padding:0;box-sizing:border-box;font-family:'Cairo',sans-serif}

body{background:var(--bg);color:var(--text);overflow-x:hidden}



/* ===== الخلفية السائلة (Liquid Aurora) ===== */

.aurora{position:fixed;inset:0;z-index:-1;overflow:hidden;filter:blur(90px);opacity:.55}

.blob{position:absolute;border-radius:50%;mix-blend-mode:screen;animation:float 18s ease-in-out infinite alternate}

.b1{width:55vw;height:55vw;background:#0a4d5c;top:-15%;right:-10%}

.b2{width:45vw;height:45vw;background:#5c2a1a;bottom:-20%;left:-10%;animation-delay:-6s}

.b3{width:35vw;height:35vw;background:#4d4a12;top:30%;left:35%;animation-delay:-12s}

@keyframes float{

  0%{transform:translate(0,0) scale(1)}

  50%{transform:translate(6vw,-4vh) scale(1.15)}

  100%{transform:translate(-4vw,5vh) scale(.95)}

}



/* هالة المؤشر */

.glow{position:fixed;width:300px;height:300px;border-radius:50%;

  background:radial-gradient(circle,rgba(63,245,212,.12),transparent 65%);

  pointer-events:none;z-index:0;transition:background .5s;transform:translate(-50%,-50%)}



/* ===== الهيدر ===== */

header{text-align:center;padding:70px 20px 40px;position:relative;z-index:1}

.badge{display:inline-block;padding:6px 18px;border-radius:99px;border:1px solid var(--border);

  background:var(--panel);backdrop-filter:blur(12px);color:var(--teal);font-size:.85rem;margin-bottom:18px}

h1{font-size:clamp(2.2rem,6vw,3.8rem);font-weight:900;line-height:1.2;

  background:linear-gradient(120deg,var(--teal),var(--coral),var(--lemon));

  -webkit-background-clip:text;background-clip:text;color:transparent}

header p{color:var(--muted);max-width:520px;margin:16px auto 0;font-size:1.05rem}



/* ===== التنقل ===== */

nav{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:20px;position:sticky;top:10px;z-index:10}

nav button{padding:10px 22px;border-radius:99px;border:1px solid var(--border);

  background:var(--panel);backdrop-filter:blur(14px);color:var(--text);

  font-family:inherit;font-weight:700;cursor:pointer;transition:.3s;font-size:.95rem;

  animation:breathe 3s ease-in-out infinite}

nav button:nth-child(2){animation-delay:.4s}nav button:nth-child(3){animation-delay:.8s}

nav button:nth-child(4){animation-delay:1.2s}nav button:nth-child(5){animation-delay:1.6s}

@keyframes breathe{0%,100%{box-shadow:0 0 0 rgba(63,245,212,0)}50%{box-shadow:0 0 18px rgba(63,245,212,.25)}}

nav button:hover,.active{background:linear-gradient(120deg,var(--teal),var(--coral));color:#04121a;border-color:transparent}



/* ===== الأقسام ===== */

main{max-width:1100px;margin:auto;padding:20px;position:relative;z-index:1}

section{display:none;animation:rise .6s ease}

section.show{display:block}

@keyframes rise{from{opacity:0;transform:translateY(25px)}to{opacity:1;transform:none}}

h2{font-size:1.6rem;font-weight:900;margin:30px 0 8px;color:var(--teal)}

.sub{color:var(--muted);margin-bottom:24px}



.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}



.card{background:var(--panel);border:1px solid var(--border);border-radius:22px;

  padding:22px;backdrop-filter:blur(16px);position:relative;overflow:hidden;transition:.35s}

.card:hover{transform:translateY(-6px);border-color:rgba(63,245,212,.4);box-shadow:0 15px 40px rgba(0,0,0,.35)}

.card::before{content:'';position:absolute;top:0;right:0;left:0;height:3px;

  background:linear-gradient(90deg,var(--teal),var(--coral));opacity:0;transition:.35s}

.card:hover::before{opacity:1}

.card h3{font-size:1.1rem;margin-bottom:6px}

.card p{color:var(--muted);font-size:.88rem;line-height:1.7}

.tag{display:inline-block;margin-top:12px;padding:4px 12px;border-radius:99px;

  font-size:.75rem;font-weight:700;background:rgba(63,245,212,.12);color:var(--teal)}



.btn{display:inline-flex;align-items:center;gap:8px;margin-top:16px;padding:9px 20px;

  border-radius:12px;border:none;cursor:pointer;font-family:inherit;font-weight:700;

  font-size:.9rem;color:#04121a;background:linear-gradient(120deg,var(--teal),var(--lemon));

  transition:.3s;text-decoration:none}

.btn:hover{transform:scale(1.05);box-shadow:0 8px 25px rgba(63,245,212,.3)}

.btn.pink{background:linear-gradient(120deg,var(--coral),var(--lemon))}



/* الأيقونات */

.icon-preview{font-size:2.6rem;text-align:center;padding:14px 0;

  filter:drop-shadow(0 0 14px rgba(63,245,212,.4))}

.icon-actions{display:flex;gap:8px;margin-top:12px}

.icon-actions button{flex:1;padding:7px;border-radius:10px;border:1px solid var(--border);

  background:transparent;color:var(--text);cursor:pointer;font-family:inherit;font-size:.82rem;transition:.3s}

.icon-actions button:hover{background:rgba(63,245,212,.15);border-color:var(--teal)}



/* لوحات الألوان */

.palette{display:flex;height:64px;border-radius:16px;overflow:hidden;margin-top:12px;cursor:pointer}

.palette div{flex:1;transition:.3s}

.palette div:hover{flex:1.6}



/* مولد المقاسات والأفكار */

.size-row{display:flex;justify-content:space-between;align-items:center;padding:13px 18px;

  border-bottom:1px dashed var(--border)}

.size-row:last-child{border:none}

.size-row b{color:var(--lemon)}

.idea-box{background:var(--panel);border:1px solid var(--border);border-radius:22px;

  padding:34px;text-align:center;margin-top:20px}

#ideaText{font-size:1.3rem;font-weight:700;line-height:1.8;min-height:60px}



footer{text-align:center;padding:40px 20px;color:var(--muted);font-size:.85rem;position:relative;z-index:1}



@media(max-width:600px){nav button{padding:8px 14px;font-size:.83rem}}

</style>

</head>

<body>



<div class="aurora"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div></div>

<div class="glow" id="glow"></div>



<header>

  <span class="badge">✦ صُنع خصيصاً لمستخدمي Canva ✦</span>

  <h1>AuroraKit</h1>

  <p>رفيقك الإبداعي داخل Canva — أيقونات، قوالب فيديو، ألوان، خطوط، ومقاسات… كل شي بمكان واحد.</p>

</header>



<nav>

  <button class="active" data-s="icons">🎯 الأيقونات</button>

  <button data-s="video">🎬 قوالب الفيديو</button>

  <button data-s="colors">🎨 الألوان والخطوط</button>

  <button data-s="sizes">📐 دليل المقاسات</button>

  <button data-s="ideas">💡 مولّد الأفكار</button>

</nav>



<main>



<section id="icons" class="show">

  <h2>مكتبة الأيقونات</h2>

  <p class="sub">اضغط "SVG" لتحميل أيقونة بجودة عالية، أو "PNG" لتحميلها كصورة شفافة.</p>

  <div class="grid" id="iconGrid"></div>

</section>



<section id="video">

  <h2>قوالب الفيديو الاحترافية</h2>

  <p class="sub">وصف تفصيلي جاهز تنسخه وتستخدمه كإلهام لبناء القالب داخل Canva.</p>

  <div class="grid" id="videoGrid"></div>

</section>



<section id="colors">

  <h2>لوحات ألوان متناسقة</h2>

  <p class="sub">اضغط على أي لوحة لنسخ أكواد الألوان!</p>

  <div class="grid" id="paletteGrid"></div>

  <h2 style="margin-top:44px">تنسيقات خطوط مقترحة</h2>

  <p class="sub">تركيبات متوفرة داخل Canva مباشرة.</p>

  <div class="grid" id="fontGrid"></div>

</section>



<section id="sizes">

  <h2>دليل مقاسات Canva الكامل</h2>

  <p class="sub">كل المقاسات الأساسية بالبكسل — لا تخطئ أبداً.</p>

  <div class="card" id="sizeList"></div>

</section>



<section id="ideas">

  <h2>مولّد أفكار التصاميم</h2>

  <p class="sub">خلصت أفكار؟ اضغط الزر وخذ فكرة جديدة فوراً.</p>

  <div class="idea-box">

    <div id="ideaText">اضغط الزر تحت وابدأ الإبداع 🚀</div>

    <button class="btn pink" onclick="newIdea()">✨ أعطني فكرة</button>

  </div>

</section>



</main>



<footer>AuroraKit © 2025 — صُنع بحب لمصممي Canva العرب ✦</footer>



<script>

// ===== هالة المؤشر =====

const glow=document.getElementById('glow');

document.addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});



// ===== التنقل =====

document.querySelectorAll('nav button').forEach(b=>{

  b.onclick=()=>{

    document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));

    document.querySelectorAll('main section').forEach(s=>s.classList.remove('show'));

    b.classList.add('active');

    document.getElementById(b.dataset.s).classList.add('show');

    const colors=['rgba(63,245,212,.12)','rgba(255,126,107,.12)','rgba(249,248,113,.12)'];

    glow.style.background=`radial-gradient(circle,${colors[[...b.parentNode.children].indexOf(b)]},transparent 65%)`;

  };

});



// ===== الأيقونات =====

const icons=[

 {e:'🚀',n:'صاروخ',d:'إطلاق منتجات وعروض'},

 {e:'💎',n:'جوهرة',d:'عروض VIP ومنتجات فاخرة'},

 {e:'🔥',n:'نار',d:'تخفيضات وأشياء رائجة'},

 {e:'⚡',n:'برق',d:'خدمات سريعة وطاقة'},

 {e:'🌟',n:'نجمة',d:'تميز وتقييمات'},

 {e:'🎁',n:'هدية',d:'هدايا وعروض مجانية'},

 {e:'📊',n:'رسم بياني',d:'إنفوجرافيك ونتائج'},

 {e:'💬',n:'فقاعة حديث',d:'شهادات عملاء'}

];

document.getElementById('iconGrid').innerHTML=icons.map(i=>`

<div class="card">

  <div class="icon-preview">${i.e}</div>

  <h3>i.n</h3><p>{i.n}</h3><p>i.n</h3><p>{i.d}</p>

  <div class="icon-actions">

    <button onclick="copyIcon('${i.e}')">📋 انسخ</button>

    <button onclick="dlEmoji('i.n′,′{i.n}','i.n′,′{i.e}')">⬇ PNG</button>

  </div>

</div>`).join('');



function copyIcon(e){navigator.clipboard.writeText(e);alert('تم النسخ! الصقه مباشرة داخل Canva ✓')}



function dlEmoji(name,e){

  const c=document.createElement('canvas');c.width=c.height=512;

  const x=c.getContext('2d');x.font='420px serif';x.textAlign='center';x.textBaseline='middle';

  x.fillText(e,256,286);

  const a=document.createElement('a');a.download=name+'.png';a.href=c.toDataURL();a.click();

}



// ===== قوالب الفيديو =====

const videos=[

 {t:'ريلز إعلاني سريع',d:'افتتاحية صادمة (ثانية واحدة) → عرض المنتج مع زوم ناعم → نص العرض بلون بارز → CTA ختامي. موسيقى حماسية، مدة 15 ثانية.',tag:'Reels / TikTok'},

 {t:'قبل وبعد',d:'شاشة منقسمة: قبل على اليمين وبعد على اليسار مع انتقال انزلاقي، نص كبير بالمنتصف يوضح التحول.',tag:'تفاعلي'},

 {t:'عرض شرائح أنيق',d:'5 شرائح بإنتقال Fade ناعم، كل شريحة جملة قصيرة + صورة بخلفية مموهة، إيقاع بطيء ومريح.',tag:'Instagram'},

 {t:'شهادة عماء',d:'صورة العميل دائرية بالوسط → الاقتباس يظهر كلمة كلمة → تقييم نجوم متحرك → الشعار.',tag:'Trust Building'},

 {t:'عد تنازلي للعرض',d:'أرقام كبيرة بتأثير Bounce مع خلفية متدرجة متحركة، ينتهي بكود الخصم.',tag:'Promo'},

 {t:'خلفية فيديو للنص',d:'مقطع طبيعة/مدينة بطيء مع طبقة تعتيم شفافة، والمساحة فارغة لإضافة نصك فوقه.',tag:'Backgrounds'}

];

document.getElementById('videoGrid').innerHTML=videos.map(v=>`

<div class="card"><h3>v.t</h3><p>{v.t}</h3><p>v.t</h3><p>{v.d}</p><span class="tag">${v.tag}</span></div>`).join('');



// ===== لوحات الألوان =====

const palettes=[

 {n:'شفق هادئ',c:['#3ff5d4','#1a6b7a','#0d2b33','#f9f871']},

 {n:'غروب مرجاني',c:['#ff7e6b','#c94f6d','#5c2a4d','#ffe3c4']},

 {n:'ليمون منعش',c:['#f9f871','#b8cc66','#3a5a40','#fffbe6']},

 {n:'محيط عميق',c:['#0a4d5c','#12708a','#3fbfd4','#e8fbff']},

 {n:'فاخر ذهبي',c:['#0d1b2a','#1b263b','#e0c368','#f5efe0']}

];

document.getElementById('paletteGrid').innerHTML=palettes.map(p=>`

<div class="card" onclick="copyPalette('p.c.join(′,′)′,′{p.c.join(',')}','p.c.join(′,′)′,′{p.n}')">

  <h3>${p.n}</h3><p>اضغط للنسخ</p>

  <div class="palette">{p.c.map(c=>`<div style="background:{c}"></div>`).join('')}</div>

</div>`).join('');



function copyPalette(c,n){navigator.clipboard.writeText(c.split(',').join('\n'));alert(`تم نسخ لوحة "${n}" ✓`)}



// ===== الخطوط =====

const fonts=[

 ['Cairo + Tajawal','عناوين Cairo Bold مع نصوص Tajawal — عصري وواضح'],

 ['Almarai + Changa','الريادة الرسمية مع لمسة شبابية'],

 ['Amiri + Cairo','فخامة تراثية للعناوين مع حداثة للنص'],

 ['Lalezar + Noto Kufi','جرأة تسويقية عالية للإعلانات']

];

document.getElementById('fontGrid').innerHTML=fonts.map(f=>`

<div class="card"><h3>f[0]</h3><p>{f[0]}</h3><p>f[0]</h3><p>{f[1]}</p></div>`).join('');



// ===== المقاسات =====

const sizes=[['بوست إنستغرام','1080 × 1080'],['ستوري / ريلز','1080 × 1920'],

['غلاف فيسبوك','1640 × 856'],['بوست تويتر/X','1600 × 900'],['غلاف يوتيوب','2560 × 1440'],

['صورة مصغرة يوتيوب','1280 × 720'],['بوستر A4','2480 × 3508'],['بطاقة عمل','1050 × 600']];

document.getElementById('sizeList').innerHTML=sizes.map(s=>

`<div class="size-row"><span>s[0]</span><b>{s[0]}</span><b>s[0]</span><b>{s[1]} px</b></div>`).join('');



// ===== مولد الأفكار =====

const ideas=[

 'صمم إنفوجرافيك "٥ أخطاء بتدمّر..." بمجالك',

 'قالب اقتباس بخلفية متدرجة ونص بخط ضخم بالمنتصف',

 'بوست تشويقي: صورة مموهة وسؤال "هل تعلم؟"',

 'كاروسيل ٥ شرائح: مشكلة → حل → مثال → نتيجة → CTA',

 'تصميم قائمة أسعار بأسلوب Minimalist مع أيقونات',

 'غلاف بودكاست بألوان جريئة وعنوان ضخم قابل للقراءة',

 'ستوري استفتاء بخلفية ملونة وسؤال تفاعلي',

 'قا

لب عرض منتج بزاوية ثلاثية الأبعاد وظل ناعم'

];

function newIdea(){

  const el=document.getElementById('ideaText');

  el.style.opacity=0;

  setTimeout(()=>{el.textContent='💡 '+ideas[Math.floor(Math.random()*ideas.length)];el.style.opacity=1},250);

}

</script>

</body>

</html>

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://aurora-kit-creations.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c446a005-61a7-45db-b21e-5292712cdd72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
