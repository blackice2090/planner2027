# 2027 Planner V2 — مخطط 2027

<div dir="rtl">

## بالعربية

مع بداية السنة الميلادية 2027، بنيت مع وكيلي تطبيق مخطط لكل شيء — وهو يضع كل شيء فيه.

مخطط حياة كامل في **ملف HTML واحد**: افتحه في المتصفح ويعمل فورًا، بدون خادم وبدون تثبيت. بياناتك تُحفظ في متصفحك أنت (`localStorage`) ولا تغادر جهازك. يبدأ فارغًا تمامًا — كل ما يظهر فيه أنت من يكتبه.

### الأقسام الثمانية

| القسم | وش فيه |
|---|---|
| **اليوم** | أهم ثلاث مهام، قائمة مهام، عادات يومية، وقسم «القادم قريبًا» لمهام وأحداث الأسبوع الجاي |
| **الأهداف** | أهداف كبيرة مقسمة لخطوات صغيرة قابلة للإنجاز، مع تركيز الربع |
| **التقويم** | أحداث وتذكيرات، مع تكرار أسبوعي أو شهري |
| **المال** | دخل ومصروف والرصيد، مصنفة بالفئات |
| **الصحة** | ماء، خطوات، نوم، مزاج، ووزن |
| **المحتوى** | أفكار منشورات تتحرك من فكرة إلى مسودة إلى مجدول إلى منشور |
| **الرؤية** | السنة اللي تبي تشوفها، مكتوبة قدامك |
| **المراجعة** | إنجازاتك ودروس كل شهر |

ومعه نقاط وسلسلة أيام ومستويات تحفزك تكمل، وزر إضافة سريعة، وشريط تنقل عائم.

### عربي / إنجليزي 🌐

زر واحد (🌐) يبدّل الواجهة كاملة بين العربية (RTL) والإنجليزية (LTR)، ويحفظ اختيارك. بياناتك تبقى كما كتبتها في الحالتين.

### التشغيل

- **الأسهل:** افتح ملف [`index.html`](index.html) في أي متصفح. خلاص.
- **على GitHub Pages:** فعّل Pages من إعدادات المستودع (فرع `main`، المجلد الجذر) وسيعمل المخطط على رابطك مباشرة.
- الخطوط تُحمّل من Google Fonts عند وجود اتصال، وبدونه تعمل خطوط النظام.

> ملاحظة عن البيانات: الحفظ في `localStorage` داخل نفس المتصفح والجهاز. مسح بيانات الموقع من المتصفح يمسح المخطط، وفتحه من متصفح أو جهاز ثانٍ يبدأ فارغًا هناك.

### الكود المصدري

- [`index.html`](index.html) — النسخة المستقلة الكاملة في ملف واحد (React + التصميم مضمّنة داخله).
- [`src/client/src/App.tsx`](src/client/src/App.tsx) — كود الواجهة الأصلي كاملًا (الأقسام الثمانية + الترجمة العربية/الإنجليزية).
- [`src/client/src/theme.css`](src/client/src/theme.css) — التصميم الورقي الدافئ.
- [`src/standalone/`](src/standalone/) — طبقة الحفظ في المتصفح وسكربت بناء ملف HTML الواحد من الكود المصدري.
- [`src/server/`](src/server/) و[`src/drizzle/`](src/drizzle/) — نسخة الخادم الأصلية كما بُنيت داخل Muse (حفظ في قاعدة بيانات)، لمن يريد تشغيلها كمساحة Muse.

### لقطات الشاشة

في مجلد [`screenshots/`](screenshots/): اليوم، الأهداف، التقويم، المال، الصحة، المحتوى، الرؤية، المراجعة، القائمة الكاملة (بالعربي)، واليوم بالإنجليزية.

![اليوم](screenshots/01-today.png)
![الأهداف](screenshots/02-goals.png)
![التقويم](screenshots/03-calendar.png)
![اليوم بالإنجليزية](screenshots/10-today-english.png)

### الترخيص

MIT — خذه، عدّله، وابنِ نسختك على ذوقك. التفاصيل في [`LICENSE`](LICENSE).

بُني مع وكيلي في Muse — [@whosherehd](https://x.com/whosherehd)

</div>

---

## English

At the start of 2027, I built a planner app for everything with my agent — and my agent puts everything in it.

A complete life planner in **one HTML file**: open it in a browser and it just works — no server, no install. Your data is saved in your own browser (`localStorage`) and never leaves your device. It starts completely empty; everything in it is written by you.

### The eight sections

| Section | What's in it |
|---|---|
| **Today** | Top 3 priorities, to-dos, daily habits, and a "Coming up" strip for the next 7 days |
| **Goals** | Big goals broken into small, tickable steps, plus a quarter focus |
| **Calendar** | Events and reminders, with weekly or monthly repeats |
| **Money** | Money in, money out, and balance, by category |
| **Health** | Water, steps, sleep, mood, and weight |
| **Content** | Post ideas moving from idea → draft → scheduled → published |
| **Vision** | The year you want, written where you'll actually see it |
| **Review** | Your wins and monthly lessons |

Plus points, a day streak and levels to keep you going, a quick-add button, and a floating dock.

### Arabic / English 🌐

One button (🌐) switches the whole interface between Arabic (RTL) and English (LTR) and remembers your choice. Your own entries stay exactly as you wrote them either way.

### Run it

- **Easiest:** open [`index.html`](index.html) in any browser. That's it.
- **GitHub Pages:** enable Pages in the repo settings (branch `main`, root folder) and the planner runs on your link.
- Fonts load from Google Fonts when online and fall back to system fonts offline.

> About your data: it lives in `localStorage` in that one browser on that one device. Clearing site data clears the planner, and opening it in another browser or device starts empty there.

### Source code

- [`index.html`](index.html) — the complete standalone build in a single file (React + styles inlined).
- [`src/client/src/App.tsx`](src/client/src/App.tsx) — the full original UI source (all eight sections + Arabic/English strings).
- [`src/client/src/theme.css`](src/client/src/theme.css) — the warm-paper design.
- [`src/standalone/`](src/standalone/) — the browser-storage layer and the script that bundles the source into the single HTML file.
- [`src/server/`](src/server/) and [`src/drizzle/`](src/drizzle/) — the original server version as built inside Muse (database-backed), for running it as a Muse Space.

### Screenshots

In [`screenshots/`](screenshots/): Today, Goals, Calendar, Money, Health, Content, Vision, Review, the full menu (Arabic), and Today in English.

![Today](screenshots/01-today.png)
![Goals](screenshots/02-goals.png)
![Calendar](screenshots/03-calendar.png)
![Today in English](screenshots/10-today-english.png)

### License

MIT — take it, change it, build your own version your way. See [`LICENSE`](LICENSE).

Built with my agent in Muse — [@whosherehd](https://x.com/whosherehd)
