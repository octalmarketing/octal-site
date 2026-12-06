'use strict';
/**
 * Starter articles, inserted ONCE on the very first start of an empty database.
 * Edit, unpublish or delete them in /admin. Set SEED_DEMO_CONTENT=false to skip this.
 */
const { readingMinutes } = require('./markdown');

const A = [
  // ---------------- English ----------------
  {
    lang: 'en', slug: 'strategy-before-ads', translation_key: 'strategy-before-ads', category: 'strategy',
    title: 'Why strategy comes before ads (and what to do first)',
    excerpt: 'Spending on ads before you know who you serve and what you offer is the most expensive way to learn. Here is a simple order of work that saves budget.',
    meta_description: 'Why a clear strategy should come before paid ads, and a simple four-step order of work that saves budget for any business.',
    body_md: `Ads are the most visible part of marketing, so many businesses start there. The problem: ads amplify whatever is already true about your business. If the offer is unclear or the follow-up is slow, ads simply make the cracks more expensive.

## Start with a diagnosis

Before any budget goes out, answer four questions in writing:

- **Who exactly are you for?** Describe your best current customers, not "everyone".
- **What do they need first?** The problem they would pay to solve this month.
- **How do they find you today?** Search, word of mouth, social media, walk-ins.
- **What happens after they get in touch?** How fast do you reply, and what is the next step?

## Fix the leaks, then add fuel

Most small businesses find quick wins here: an outdated Google profile, a contact form nobody answers, a price list that is hard to find. Fixing these costs little and improves every channel at once.

## Pick one channel to prove

Choose the single channel closest to where your customers already look. Run it for a few weeks with a clear goal, such as "10 qualified inquiries", and measure what you actually got.

## Then, and only then, scale

When one channel works and your follow-up is reliable, adding budget is safe. When it does not, you have learned something cheap instead of something expensive.

**The rule of thumb:** diagnose, plan, build the basics, then grow. If you want help with the first step, [book a strategy call](/en/#contact).`,
  },
  {
    lang: 'en', slug: 'digitalize-without-overspending', translation_key: 'digitalize-without-overspending', category: 'digitalization',
    title: 'How to digitalize your business without overspending',
    excerpt: 'Digitalization does not mean buying more software. It means making the few things your customers touch clear, fast and easy to find.',
    meta_description: 'A practical way to digitalize a small or medium business: map the customer journey, fix the touchpoints and cut overlapping tools.',
    body_md: `Many owners hear "go digital" and picture a long list of subscriptions. In practice, good digitalization is smaller: it removes friction between a customer and your business.

## Map the customer journey first

Write down the steps a customer takes, from first hearing about you to paying and coming back. Mark each step as **manual**, **slow** or **unclear**. Those marks are your to-do list.

## Digitalize the points customers touch

Start with what customers see and use:

- A simple website that says what you do, where you are and how to reach you.
- A complete Google Business Profile with hours, photos and services.
- A digital menu, catalog or price list that opens from a link or QR code and is easy to update.
- One clear way to ask a question or request a booking.

## Count the tools you already pay for

List every subscription and what it is used for. Cancel overlaps. Often one tool already does the job of two or three.

## Choose the lightest option that works

A free or low-cost tool that you will really use beats a powerful platform that stays half set up. You can always upgrade when the need is proven.

## Keep ownership

Use your own domain and keep copies of your content and contact lists, so you can change tools without starting from zero.`,
  },
  {
    lang: 'en', slug: 'simple-automations-small-teams', translation_key: 'simple-automations-small-teams', category: 'automation',
    title: '5 simple automations that save a small team hours every week',
    excerpt: 'You do not need a complex system. These five automations handle the most repeated work in almost any business.',
    meta_description: 'Five simple workflow automations for small businesses: instant confirmations, one lead list, common answers, reminders and a weekly summary.',
    body_md: `Automation is not about replacing people. It is about removing the steps that nobody enjoys and everybody forgets. Start with these five.

## 1. Instant confirmation for every inquiry

When someone fills in your form, they get a short message right away: thank you, what happens next, and when to expect a reply. It builds trust and cuts "did you get my message?" follow-ups.

## 2. One list for every lead

Send every inquiry, from the form, email or messages, into a single list with a status. No more searching three inboxes.

## 3. Answers to common questions

Opening hours, prices, locations, how to book. Write the answers once and let an automatic reply handle them, with an easy way to reach a person.

## 4. Reminders and follow-ups

Send a reminder before appointments and a short check-in after a purchase or a visit. These small messages reduce no-shows and bring customers back.

## 5. A weekly summary

Receive one short report each week: new leads, replies pending, bookings. Decisions get easier when the numbers come to you.

## Before you automate

- Write the steps by hand first. If the process is unclear, automation makes the confusion faster.
- Keep a human in the loop for anything sensitive.
- Start with one automation, check that it works, then add the next.`,
  },
  {
    lang: 'en', slug: 'local-seo-checklist', translation_key: 'local-seo-checklist', category: 'seo',
    title: 'A practical local SEO checklist for any business',
    excerpt: 'Local search is often the cheapest way to be found by people ready to act. Use this checklist to cover the basics.',
    meta_description: 'A seven-step local SEO checklist for any business: Google Business Profile, consistent details, service pages, reviews and speed.',
    body_md: `When people search for a service "near me", search engines show a few nearby businesses first. These steps help you appear there.

## 1. Claim and complete your Google Business Profile

Add your exact name, address, phone number, opening hours, categories, services and real photos. Keep holiday hours updated.

## 2. Keep your details identical everywhere

Name, address and phone number should match across your website, social profiles and directories. Small differences confuse search engines.

## 3. Give each service its own page

One page per main service, with a clear title, a few paragraphs in plain language and a way to contact you. Mention the area you serve.

## 4. Write for real questions

Add short answers to what customers actually ask: prices, timing, how it works. Questions you hear every week are your best article ideas.

## 5. Ask for reviews

After a good experience, ask the customer to leave a review and make it easy with a direct link. Reply to every review, kind or critical.

## 6. Make the site fast on a phone

Most local searches happen on mobile. Compress images, keep pages light and test your site on a real phone.

## 7. Check your results monthly

Look at which searches bring visitors and which pages they land on. Improve one thing each month.

Local SEO is a habit more than a project. Small, steady improvements add up.`,
  },

  // ---------------- Français ----------------
  {
    lang: 'fr', slug: 'strategie-avant-publicite', translation_key: 'strategy-before-ads', category: 'strategy',
    title: 'Pourquoi la stratégie passe avant la publicité (et par où commencer)',
    excerpt: 'Dépenser en publicité avant de savoir qui vous servez et ce que vous proposez est la façon la plus coûteuse d’apprendre. Voici un ordre de travail simple qui économise du budget.',
    meta_description: 'Pourquoi une stratégie claire doit précéder la publicité payante, et un ordre de travail simple en quatre étapes pour toute entreprise.',
    body_md: `La publicité est la partie la plus visible du marketing, alors beaucoup d’entreprises commencent par elle. Le problème : la publicité amplifie ce qui est déjà vrai dans votre activité. Si l’offre est floue ou le suivi lent, elle ne fait que rendre les failles plus chères.

## Commencez par un diagnostic

Avant de dépenser quoi que ce soit, répondez par écrit à quatre questions :

- **Pour qui travaillez-vous exactement ?** Décrivez vos meilleurs clients actuels, pas « tout le monde ».
- **De quoi ont-ils besoin en premier ?** Le problème qu’ils paieraient pour résoudre ce mois-ci.
- **Comment vous trouvent-ils aujourd’hui ?** Recherche, bouche-à-oreille, réseaux sociaux, passage.
- **Que se passe-t-il après le premier contact ?** Quelle est votre rapidité de réponse, et quelle est l’étape suivante ?

## Colmatez les fuites, puis ajoutez du carburant

La plupart des petites entreprises trouvent ici des gains rapides : une fiche Google périmée, un formulaire sans réponse, une grille tarifaire introuvable. Les corriger coûte peu et améliore tous les canaux à la fois.

## Choisissez un seul canal à éprouver

Prenez le canal le plus proche de l’endroit où vos clients cherchent déjà. Testez-le quelques semaines avec un objectif clair, par exemple « 10 demandes qualifiées », et mesurez ce que vous obtenez vraiment.

## Ensuite seulement, passez à l’échelle

Quand un canal fonctionne et que votre suivi est fiable, augmenter le budget est sans risque. Sinon, vous avez appris quelque chose à bas prix plutôt qu’à prix fort.

**La règle simple :** diagnostiquer, planifier, poser les bases, puis croître. Pour de l’aide sur la première étape, [réservez un appel stratégique](/fr/#contact).`,
  },
  {
    lang: 'fr', slug: 'checklist-seo-local', translation_key: 'local-seo-checklist', category: 'seo',
    title: 'Une checklist SEO local pratique pour toute entreprise',
    excerpt: 'La recherche locale est souvent le moyen le moins cher d’être trouvé par des personnes prêtes à agir. Cette liste couvre les bases.',
    meta_description: 'Une checklist SEO local en sept étapes pour toute entreprise : fiche Google, informations cohérentes, pages de services, avis et rapidité.',
    body_md: `Quand on cherche un service « près de chez moi », les moteurs de recherche affichent d’abord quelques entreprises proches. Ces étapes vous aident à y figurer.

## 1. Revendiquez et complétez votre fiche Google

Ajoutez votre nom exact, votre adresse, votre téléphone, vos horaires, vos catégories, vos services et de vraies photos. Tenez les horaires de fêtes à jour.

## 2. Gardez des informations identiques partout

Nom, adresse et téléphone doivent être les mêmes sur votre site, vos réseaux sociaux et les annuaires. De petites différences perturbent les moteurs de recherche.

## 3. Une page par service

Une page par service principal, avec un titre clair, quelques paragraphes en langage simple et un moyen de vous contacter. Mentionnez la zone que vous desservez.

## 4. Répondez aux vraies questions

Ajoutez de courtes réponses à ce que vos clients demandent vraiment : prix, délais, fonctionnement. Les questions entendues chaque semaine sont vos meilleures idées d’articles.

## 5. Demandez des avis

Après une bonne expérience, invitez le client à laisser un avis avec un lien direct. Répondez à chaque avis, positif ou critique.

## 6. Un site rapide sur mobile

La plupart des recherches locales se font sur téléphone. Compressez les images, gardez des pages légères et testez sur un vrai téléphone.

## 7. Vérifiez vos résultats chaque mois

Regardez quelles recherches amènent des visiteurs et sur quelles pages ils arrivent. Améliorez une chose par mois.

Le SEO local est une habitude plus qu’un projet. De petites améliorations régulières finissent par compter.`,
  },

  // ---------------- Deutsch ----------------
  {
    lang: 'de', slug: 'strategie-vor-werbung', translation_key: 'strategy-before-ads', category: 'strategy',
    title: 'Warum Strategie vor Werbung kommt (und womit Sie anfangen)',
    excerpt: 'Werbung zu schalten, bevor Sie wissen, wen Sie bedienen und was Sie anbieten, ist der teuerste Weg zu lernen. Hier ist eine einfache Reihenfolge, die Budget spart.',
    meta_description: 'Warum eine klare Strategie vor bezahlter Werbung kommen sollte, und eine einfache Reihenfolge in vier Schritten für jedes Unternehmen.',
    body_md: `Werbung ist der sichtbarste Teil des Marketings, deshalb beginnen viele Unternehmen dort. Das Problem: Werbung verstärkt, was in Ihrem Unternehmen ohnehin schon gilt. Ist das Angebot unklar oder die Rückmeldung langsam, werden die Schwachstellen nur teurer.

## Beginnen Sie mit einer Analyse

Bevor Budget fließt, beantworten Sie vier Fragen schriftlich:

- **Für wen genau arbeiten Sie?** Beschreiben Sie Ihre besten aktuellen Kunden, nicht „alle“.
- **Was brauchen sie zuerst?** Das Problem, für dessen Lösung sie diesen Monat zahlen würden.
- **Wie finden sie Sie heute?** Suche, Empfehlung, Social Media, Laufkundschaft.
- **Was passiert nach der ersten Kontaktaufnahme?** Wie schnell antworten Sie, und was ist der nächste Schritt?

## Erst die Lecks stopfen, dann Treibstoff nachlegen

Die meisten kleinen Unternehmen finden hier schnelle Erfolge: ein veraltetes Google-Profil, ein Kontaktformular ohne Antwort, eine schwer auffindbare Preisliste. Das zu beheben kostet wenig und verbessert alle Kanäle zugleich.

## Wählen Sie einen Kanal zum Testen

Nehmen Sie den Kanal, der dort liegt, wo Ihre Kunden ohnehin suchen. Testen Sie ihn einige Wochen mit einem klaren Ziel, etwa „10 qualifizierte Anfragen“, und messen Sie, was wirklich ankommt.

## Erst dann skalieren

Wenn ein Kanal funktioniert und Ihr Nachfassen verlässlich ist, ist mehr Budget unbedenklich. Wenn nicht, haben Sie etwas Günstiges gelernt statt etwas Teures.

**Die Faustregel:** analysieren, planen, Basis bauen, dann wachsen. Wenn Sie beim ersten Schritt Unterstützung möchten, [buchen Sie ein Strategiegespräch](/de/#contact).`,
  },
  {
    lang: 'de', slug: 'lokale-seo-checkliste', translation_key: 'local-seo-checklist', category: 'seo',
    title: 'Eine praktische Checkliste für lokales SEO, für jedes Unternehmen',
    excerpt: 'Die lokale Suche ist oft der günstigste Weg, von Menschen gefunden zu werden, die handeln wollen. Diese Checkliste deckt die Grundlagen ab.',
    meta_description: 'Eine Checkliste für lokales SEO in sieben Schritten: Google-Unternehmensprofil, einheitliche Angaben, Leistungsseiten, Bewertungen und Ladezeit.',
    body_md: `Wer nach einer Leistung „in der Nähe“ sucht, bekommt zuerst einige Unternehmen aus der Umgebung angezeigt. Diese Schritte helfen Ihnen, dort zu erscheinen.

## 1. Google-Unternehmensprofil beanspruchen und vervollständigen

Tragen Sie Ihren genauen Namen, Adresse, Telefonnummer, Öffnungszeiten, Kategorien, Leistungen und echte Fotos ein. Halten Sie Feiertagszeiten aktuell.

## 2. Angaben überall gleich halten

Name, Adresse und Telefonnummer sollten auf Website, Social-Media-Profilen und in Verzeichnissen übereinstimmen. Kleine Abweichungen verwirren Suchmaschinen.

## 3. Jede Leistung auf einer eigenen Seite

Eine Seite pro Hauptleistung, mit klarem Titel, einigen Absätzen in verständlicher Sprache und einer Kontaktmöglichkeit. Nennen Sie Ihr Einzugsgebiet.

## 4. Echte Fragen beantworten

Ergänzen Sie kurze Antworten auf das, was Kunden tatsächlich fragen: Preise, Dauer, Ablauf. Fragen, die Sie jede Woche hören, sind Ihre besten Artikelideen.

## 5. Bewertungen erbitten

Bitten Sie nach einer guten Erfahrung um eine Bewertung und machen Sie es mit einem direkten Link einfach. Antworten Sie auf jede Bewertung, ob freundlich oder kritisch.

## 6. Die Website auf dem Smartphone schnell machen

Die meisten lokalen Suchen laufen mobil. Komprimieren Sie Bilder, halten Sie Seiten schlank und testen Sie auf einem echten Telefon.

## 7. Ergebnisse monatlich prüfen

Sehen Sie nach, welche Suchen Besucher bringen und auf welchen Seiten sie landen. Verbessern Sie jeden Monat eine Sache.

Lokales SEO ist eher eine Gewohnheit als ein Projekt. Kleine, stetige Verbesserungen summieren sich.`,
  },

  // ---------------- العربية ----------------
  {
    lang: 'ar', slug: 'الاستراتيجية-قبل-الإعلانات', translation_key: 'strategy-before-ads', category: 'strategy',
    title: 'لماذا تسبق الاستراتيجية الإعلانات (وبماذا تبدأ)',
    excerpt: 'الإنفاق على الإعلانات قبل أن تعرف من تخدم وماذا تقدّم هو أغلى طريقة للتعلّم. إليك ترتيباً بسيطاً للعمل يوفّر الميزانية.',
    meta_description: 'لماذا يجب أن تسبق الاستراتيجية الواضحة الإعلانات المدفوعة، وترتيب بسيط للعمل في أربع خطوات يناسب أي نشاط تجاري.',
    body_md: `الإعلانات هي الجزء الأكثر ظهوراً في التسويق، ولذلك يبدأ بها كثير من أصحاب الأعمال. المشكلة أن الإعلان يضخّم ما هو موجود أصلاً في نشاطك. فإذا كان العرض غير واضح أو المتابعة بطيئة، فكل ما يفعله الإعلان أنه يجعل الثغرات أغلى.

## ابدأ بالتشخيص

قبل إنفاق أي مبلغ، أجب كتابةً عن أربعة أسئلة:

- **لمن تعمل بالضبط؟** صِف أفضل عملائك الحاليين، لا «الجميع».
- **ما الذي يحتاجونه أولاً؟** المشكلة التي سيدفعون لحلّها هذا الشهر.
- **كيف يجدونك اليوم؟** البحث، التوصية الشفهية، وسائل التواصل، الزيارة المباشرة.
- **ماذا يحدث بعد أن يتواصلوا معك؟** ما سرعة ردّك، وما الخطوة التالية؟

## أصلح الثغرات أولاً ثم زد الوقود

تجد معظم المؤسسات الصغيرة هنا مكاسب سريعة: ملف جوجل قديم، نموذج تواصل بلا ردود، قائمة أسعار يصعب العثور عليها. إصلاح ذلك قليل التكلفة ويحسّن كل القنوات دفعة واحدة.

## اختر قناة واحدة لتجربتها

اختر القناة الأقرب إلى المكان الذي يبحث فيه عملاؤك أصلاً. شغّلها بضعة أسابيع بهدف واضح، مثل «10 استفسارات جادة»، وقِس ما حصلت عليه فعلاً.

## ثم وسّع، وليس قبل ذلك

حين تنجح قناة واحدة وتكون متابعتك موثوقة، تصبح زيادة الميزانية آمنة. وإن لم تنجح، فقد تعلّمت شيئاً بثمن زهيد بدل ثمن باهظ.

**القاعدة العامة:** شخّص، ثم خطّط، ثم ابنِ الأساسيات، ثم انمُ. وإن أردت مساعدة في الخطوة الأولى، [احجز مكالمة استراتيجية](/ar/#contact).`,
  },
  {
    lang: 'ar', slug: 'قائمة-تحقق-seo-المحلي', translation_key: 'local-seo-checklist', category: 'seo',
    title: 'قائمة تحقق عملية لتحسين الظهور المحلي في محركات البحث لأي نشاط',
    excerpt: 'غالباً ما يكون البحث المحلي أرخص طريقة ليجدك أشخاص مستعدون للشراء. تغطي هذه القائمة الأساسيات.',
    meta_description: 'قائمة تحقق من سبع خطوات لتحسين الظهور المحلي في محركات البحث لأي نشاط: ملف جوجل، بيانات متسقة، صفحات الخدمات، التقييمات والسرعة.',
    body_md: `حين يبحث الناس عن خدمة «بالقرب مني»، تعرض محركات البحث أولاً بضعة أنشطة قريبة. تساعدك هذه الخطوات على الظهور بينها.

## 1. طالب بملفك في جوجل وأكمله

أضف اسمك الدقيق وعنوانك ورقم هاتفك وساعات العمل والفئات والخدمات وصوراً حقيقية. وحافظ على تحديث مواعيد العطل.

## 2. اجعل بياناتك متطابقة في كل مكان

يجب أن يتطابق الاسم والعنوان والهاتف في موقعك وحساباتك الاجتماعية والأدلة. فالفروق الصغيرة تربك محركات البحث.

## 3. صفحة مستقلة لكل خدمة

صفحة لكل خدمة رئيسية، بعنوان واضح وبضع فقرات بلغة بسيطة ووسيلة للتواصل معك. اذكر المنطقة التي تخدمها.

## 4. اكتب إجابات للأسئلة الحقيقية

أضف إجابات قصيرة عمّا يسأل عنه عملاؤك فعلاً: الأسعار والمواعيد وطريقة العمل. الأسئلة التي تسمعها كل أسبوع هي أفضل أفكارك للمقالات.

## 5. اطلب التقييمات

بعد تجربة جيدة، اطلب من العميل أن يترك تقييماً، وسهّل ذلك برابط مباشر. وردّ على كل تقييم، إيجابياً كان أو ناقداً.

## 6. اجعل الموقع سريعاً على الهاتف

تتم معظم عمليات البحث المحلي من الهاتف. اضغط الصور وحافظ على خفة الصفحات واختبر موقعك على هاتف حقيقي.

## 7. راجع نتائجك شهرياً

انظر أي عمليات بحث تجلب الزوار وإلى أي صفحات يصلون. وحسّن شيئاً واحداً كل شهر.

تحسين الظهور المحلي عادة أكثر منه مشروعاً. والتحسينات الصغيرة المنتظمة تتراكم.`,
  },
];

function seed(db) {
  // Every starter article is stamped "now"; earlier in the list = newer, so the English articles lead.
  const base = Date.now();
  A.forEach((a, i) => {
    db.createArticle({
      ...a,
      status: 'published',
      meta_title: '',
      reading_minutes: readingMinutes(a.body_md),
      published_at: new Date(base - i * 60_000).toISOString(),
    });
  });
}

module.exports = { seed };
