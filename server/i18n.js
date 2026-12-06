'use strict';
/**
 * All visible copy of the public site, in four languages.
 * English is the reference: any key missing in another language falls back to English.
 * Blog articles are NOT here: they live in the database and are managed in /admin.
 */

const LANGS = ['en', 'ar', 'de', 'fr'];
const DEFAULT_LANG = 'en';

const LANG_META = {
  en: { label: 'EN', name: 'English', dir: 'ltr', locale: 'en_US', dateLocale: 'en-GB' },
  ar: { label: 'AR', name: 'العربية', dir: 'rtl', locale: 'ar_AR', dateLocale: 'ar-u-nu-latn' },
  de: { label: 'DE', name: 'Deutsch', dir: 'ltr', locale: 'de_DE', dateLocale: 'de-DE' },
  fr: { label: 'FR', name: 'Français', dir: 'ltr', locale: 'fr_FR', dateLocale: 'fr-FR' },
};

/** Lead form option keys (stored in the database, shown with the EN labels in /admin). */
const NEED_KEYS = ['customers', 'digital', 'automation', 'strategy', 'unsure'];
const BUDGET_KEYS = ['lean', 'balanced', 'ambitious', 'unsure'];
const CATEGORY_KEYS = ['strategy', 'digitalization', 'automation', 'seo'];

const en = {
  meta: {
    homeTitle: 'Octal Marketing | Strategy, Digitalization & Automation for Any Business',
    homeDesc: 'We diagnose your business first, then build what fits: strategy, digitalization and automation sized to your real needs and budget.',
    blogTitle: 'Insights on Marketing, Digitalization & Automation | Octal Marketing',
    blogDesc: 'Practical articles on marketing strategy, business digitalization, workflow automation and local SEO for small and medium-sized businesses.',
    privacyTitle: 'Privacy notice | Octal Marketing',
    privacyDesc: 'How Octal Marketing handles the details you send through the contact form.',
    notFoundTitle: 'Page not found | Octal Marketing',
  },
  ui: { skip: 'Skip to content', menu: 'Menu', close: 'Close', language: 'Language', home: 'Home', bookCall: 'Book a strategy call' },
  nav: { how: 'How it works', capabilities: 'Capabilities', examples: 'Use examples', blog: 'Blog / SEO', contact: 'Contact' },
  hero: {
    badges: ['Strategy first', 'Built to your budget', 'EN · AR · DE · FR'],
    lines: ['Strategy,', 'digital &', 'automation'],
    em: 'built to fit',
    sub: 'We diagnose your business first, then build only what fits your goals and budget. No random ads. No bloated tools. Just a clear plan and practical execution.',
    primary: 'Book a strategy call',
    secondary: 'See how it works',
    trustChips: ['Free first call', 'Built to your budget', 'Plain language'],
    trustBenefits: ['Reply within one working day', 'No long contracts'],
    stageLabel: 'The 3-step flow',
    flow: [
      { n: '01', title: 'Diagnose', text: 'Audit your business, setup and bottlenecks first.' },
      { n: '02', title: 'Plan', text: 'A roadmap matched to your goals and budget.' },
      { n: '03', title: 'Build & automate', text: 'Assets, workflows and channels. Nothing you do not need.' },
    ],
  },
  toast: {
    label: 'Preview · sample data',
    items: [
      { icon: 'mail', title: 'New inquiry received', detail: 'Added to your lead list' },
      { icon: 'chat', title: 'Customer asks a common question', detail: 'Auto-reply sent, team notified' },
      { icon: 'check', title: 'Booking request confirmed', detail: 'Reminder scheduled for tomorrow' },
    ],
  },
  marquee: ['Strategy', 'Digitalization', 'Automation', 'SEO', 'Paid ads', 'Email', 'Content'],
  how: {
    title: 'Diagnose first. Then build what fits.',
    sub: 'No random ads. No tools you do not need. The same three steps every time, so you always know what happens next.',
    steps: [
      { label: 'Step 01', title: 'Diagnose', body: 'We audit your business, your current setup, your bottlenecks and your opportunities before we pick a single tool.', out: 'You get: a one-page diagnosis with the top problems and quick wins.' },
      { label: 'Step 02', title: 'Plan', body: 'We map a marketing, digitalization and automation roadmap matched to your goals and your budget. What to do, what to skip, in which order.', out: 'You get: a clear roadmap with priorities, timeline and cost.' },
      { label: 'Step 03', title: 'Build & automate', body: 'We deploy practical digital assets, workflows and growth channels. We cut manual work and unnecessary recurring tool costs.', out: 'You get: working tools, handed over and easy to use.' },
    ],
  },
  cap: {
    title: 'One partner. Four capabilities.',
    sub: 'Every tool, workflow and channel is sized to your real needs and budget. Nothing bloated, nothing over-engineered.',
    sizeLabel: 'How we size it',
    tabs: [
      { key: 'strategy', name: 'Strategy', title: 'Know what to do, and what to skip.', desc: 'We find what holds your business back and plan what to do about it.', items: ['Business and channel audit', 'Positioning and offer', 'Roadmap built around budget', 'Priorities and quick wins'], size: 'We rank every idea by impact and cost, then start with what pays off first.' },
      { key: 'digitalization', name: 'Digitalization', title: 'The digital basics, set up properly.', desc: 'The foundations your customers expect, built once and built well.', items: ['Website and landing pages', 'Digital menus, catalogs and price lists', 'Google profile and social foundations', 'Booking and inquiry flows'], size: 'One clean asset at a time, not a pile of half-used accounts.' },
      { key: 'automation', name: 'Automation', title: 'Let routine work run by itself.', desc: 'Repeated steps become reliable workflows, with a human kept where it matters.', items: ['Lead capture and instant replies', 'Follow-ups and reminders', 'Workflows between your tools', 'Replacing overlapping subscriptions'], size: 'We automate the steps that repeat and drop the tools you pay for but barely use.' },
      { key: 'growth', name: 'Growth channels', title: 'Added when the numbers say they pay off.', desc: 'Search, ads, email and content, switched on at the right moment.', items: ['SEO: local and organic', 'Paid ads', 'Email marketing', 'Content direction'], size: 'A channel is switched on only when your strategy shows it fits your goals and budget.' },
    ],
    compare: {
      leftTitle: 'The usual way',
      left: ['Templates first, questions later', 'Tools pile up, monthly bills grow', 'Ads before a clear offer'],
      rightTitle: 'The Octal way',
      right: ['Diagnosis first, then a plan', 'Only the tools you will actually use', 'Growth channels once the basics work'],
    },
  },
  ex: {
    title: 'What this can look like',
    sub: 'Examples of how the system adapts to your domain and budget. These are not packages: your diagnosis decides what you actually get.',
    sample: 'Sample',
    cards: [
      { kicker: 'Customer ordering', title: 'Menu, catalog or price list', text: 'A digital menu, catalog or price list that opens from a QR code or a link, updates in minutes and speaks your customers’ language.' },
      { kicker: 'Lead capture and replies', title: 'Every inquiry answered', text: 'One inquiry flow, an instant confirmation, a follow-up message and a single list of all your leads.' },
      { kicker: 'Web and social foundations', title: 'Found first, trusted next', text: 'A clear website, a complete Google profile and consistent social pages, so the right people find you and believe you.' },
    ],
    domainsLabel: 'Any business. Any domain.',
    domains: ['Retail', 'Services', 'Hospitality', 'Education', 'Health', 'Trades and crafts', 'Online brands', 'Startups', 'Your domain'],
  },
  blogHome: { title: 'Insights', sub: 'Practical notes on marketing strategy, digitalization, automation and local SEO.', all: 'Read all articles' },
  why: {
    title: 'Built around your business, not a package',
    sub: 'You work directly with the person who plans and builds your project. No layers, no tools you will never use.',
    points: [
      { title: 'Tailored to your real needs', text: 'Every recommendation comes from your diagnosis, your goals and your budget.' },
      { title: 'Budget-conscious tools', text: 'We pick the lightest tool that does the job, so you avoid pointless subscriptions.' },
      { title: 'Less repetitive work', text: 'Automation handles routine questions and follow-ups, so you can focus on customers.' },
      { title: 'Clear execution', text: 'A plain-language plan, clear priorities, and working results handed over to you.' },
    ],
  },
  faq: {
    title: 'Quick answers',
    items: [
      { q: 'Do you only work with certain industries?', a: 'No. The method works for any business or domain. We start by understanding your business, then choose what fits it.' },
      { q: 'How much does it cost?', a: 'It depends on your goals and budget, which is why we start with a free call. After the diagnosis you get a clear plan with priorities, timeline and cost before anything is built.' },
      { q: 'Can I start with just one thing?', a: 'Yes. A website, a digital menu or an automated reply flow can be a first step. We check that it fits the bigger picture, so it does not need rebuilding later.' },
      { q: 'Which languages do you work in?', a: 'We work in Arabic, English and German. This site is also available in French.' },
    ],
  },
  contact: {
    title: 'Start with a conversation',
    sub: 'Tell us a little about your business. We reply within one working day to arrange a time.',
    offers: [
      { title: 'Free strategy call', text: '30 minutes. We look at your current setup together and name your biggest opportunities.' },
      { title: 'Demo and trial walkthrough', text: 'See a working example close to your domain, such as a digital menu, an auto-reply flow or a lead form.' },
    ],
    emailLabel: 'Prefer email?',
    whatsappLabel: 'WhatsApp',
    form: {
      name: 'Your name',
      business: 'Business or domain',
      businessHint: 'What you do, in a few words',
      need: 'What do you need most?',
      budget: 'Budget range',
      contact: 'Email or phone',
      contactHint: 'Where should we reach you?',
      message: 'Anything else?',
      optional: 'optional',
      messagePH: 'For example: customers message us on three channels and we cannot answer them all.',
      consent: 'I agree that my details are used to reply to this request.',
      privacy: 'Privacy notice',
      submit: 'Send my request',
      sending: 'Sending…',
      needOptions: [
        { v: 'customers', label: 'Get more customers', hint: 'Strategy, SEO, ads, content' },
        { v: 'digital', label: 'Go digital', hint: 'Website, menu, booking, social' },
        { v: 'automation', label: 'Save time', hint: 'Replies, follow-ups, workflows' },
        { v: 'strategy', label: 'Clear strategy', hint: 'Diagnosis and roadmap' },
        { v: 'unsure', label: 'Not sure yet', hint: 'Help me decide' },
      ],
      budgetOptions: [
        { v: 'lean', label: 'Lean', hint: 'Just the essentials' },
        { v: 'balanced', label: 'Balanced', hint: 'A solid, focused mix' },
        { v: 'ambitious', label: 'Ambitious', hint: 'A full build-out' },
        { v: 'unsure', label: 'Not sure yet', hint: 'Advise me' },
      ],
      errors: {
        required: 'Please fill in this field.',
        short: 'Please enter at least 2 characters.',
        contact: 'Enter a valid email address or phone number.',
        consent: 'Please accept to continue.',
        choice: 'Please choose one option.',
        server: 'Your request could not be sent. Please try again, or email us directly.',
        rate: 'Too many requests. Please try again later.',
      },
      success: {
        title: 'Request sent',
        text: 'Thank you, {name}. We will contact you within one working day to arrange your strategy call.',
        nextTitle: 'What happens next',
        next: ['We read your answers', 'We reply with a time for a call', 'We look at your business together'],
      },
    },
  },
  footer: {
    tagline: 'Strategy first. Then digital and automation that fit.',
    langNote: 'Available in EN / AR / DE / FR',
    rights: 'All rights reserved.',
    privacy: 'Privacy notice',
  },
  blog: {
    title: 'Insights',
    sub: 'Practical articles on marketing strategy, digitalization, automation and local SEO.',
    all: 'All',
    cats: { strategy: 'Strategy', digitalization: 'Digitalization', automation: 'Automation', seo: 'SEO' },
    readMore: 'Read article',
    minRead: 'min read',
    published: 'Published',
    updated: 'Updated',
    back: 'All articles',
    related: 'Keep reading',
    empty: 'No articles in this category yet.',
    ctaTitle: 'Want this applied to your business?',
    ctaText: 'Book a free strategy call and we will look at your setup together.',
    filterLabel: 'Filter articles by topic',
    breadcrumb: 'Breadcrumb',
  },
  privacy: {
    title: 'Privacy notice',
    intro: 'This is a short, plain-language notice about the details you send through our contact form.',
    sections: [
      { h: 'Who we are', p: ['{brand} runs this website. You can reach us at {email}.'] },
      { h: 'What we collect', p: ['Only what you enter in the contact form: your name, your business, your choices, your contact details and an optional message. We also store the language of the page you used and a one-way fingerprint of your IP address to limit spam.', 'This website does not use advertising or analytics trackers.'] },
      { h: 'Why we use it', p: ['To reply to your request and to arrange a call. We do not sell your details.'] },
      { h: 'Where it is stored and for how long', p: ['Your details are stored on our own server. We keep them only as long as needed to handle your request and follow up, and we delete them on request.'] },
      { h: 'Cookies', p: ['This website sets no tracking cookies. A technical cookie is used only when the site owner signs in to the back office.'] },
      { h: 'Your rights', p: ['You can ask us to show, correct or delete your details at any time by writing to {email}.'] },
    ],
  },
  notFound: { title: 'This page does not exist', text: 'The page may have moved, or the link is wrong.', home: 'Back to the home page', blog: 'Read the blog' },
};

const fr = {
  meta: {
    homeTitle: 'Octal Marketing | Stratégie, digitalisation et automatisation pour toute entreprise',
    homeDesc: 'Nous diagnostiquons d’abord votre activité, puis nous construisons ce qui convient : stratégie, digitalisation et automatisation adaptées à vos besoins et à votre budget.',
    blogTitle: 'Conseils marketing, digitalisation et automatisation | Octal Marketing',
    blogDesc: 'Articles pratiques sur la stratégie marketing, la digitalisation, l’automatisation des tâches et le SEO local pour les petites et moyennes entreprises.',
    privacyTitle: 'Politique de confidentialité | Octal Marketing',
    privacyDesc: 'Comment Octal Marketing traite les informations envoyées via le formulaire de contact.',
    notFoundTitle: 'Page introuvable | Octal Marketing',
  },
  ui: { skip: 'Aller au contenu', menu: 'Menu', close: 'Fermer', language: 'Langue', home: 'Accueil', bookCall: 'Réserver un appel stratégique' },
  nav: { how: 'Notre méthode', capabilities: 'Savoir-faire', examples: 'Exemples', blog: 'Blog / SEO', contact: 'Contact' },
  hero: {
    badges: ['La stratégie d’abord', 'Adapté à votre budget', 'EN · AR · DE · FR'],
    lines: ['Stratégie,', 'digital et', 'automatisation'],
    em: 'sur mesure',
    sub: 'Nous diagnostiquons d’abord votre activité, puis nous ne construisons que ce qui correspond à vos objectifs et à votre budget. Pas de publicité au hasard, pas d’outils superflus : un plan clair et une exécution concrète.',
    primary: 'Réserver un appel stratégique',
    secondary: 'Voir la méthode',
    trustChips: ['Premier appel offert', 'Adapté à votre budget', 'Un langage simple'],
    trustBenefits: ['Réponse sous un jour ouvré', 'Pas d’engagement long'],
    stageLabel: 'La méthode en 3 étapes',
    flow: [
      { n: '01', title: 'Diagnostiquer', text: 'Nous auditons d’abord votre activité, vos outils et vos blocages.' },
      { n: '02', title: 'Planifier', text: 'Une feuille de route adaptée à vos objectifs et à votre budget.' },
      { n: '03', title: 'Construire et automatiser', text: 'Supports, flux et canaux. Rien de superflu.' },
    ],
  },
  toast: {
    label: 'Aperçu · données d’exemple',
    items: [
      { icon: 'mail', title: 'Nouvelle demande reçue', detail: 'Ajoutée à votre liste de contacts' },
      { icon: 'chat', title: 'Un client pose une question fréquente', detail: 'Réponse automatique envoyée, équipe prévenue' },
      { icon: 'check', title: 'Demande de réservation confirmée', detail: 'Rappel programmé pour demain' },
    ],
  },
  marquee: ['Stratégie', 'Digitalisation', 'Automatisation', 'SEO', 'Publicité en ligne', 'E-mail', 'Contenu'],
  how: {
    title: 'D’abord le diagnostic. Ensuite, ce qui convient.',
    sub: 'Pas de publicité au hasard, pas d’outils inutiles. Les mêmes trois étapes à chaque fois, pour que vous sachiez toujours la suite.',
    steps: [
      { label: 'Étape 01', title: 'Diagnostiquer', body: 'Nous auditons votre activité, votre organisation actuelle, vos blocages et vos opportunités avant de choisir le moindre outil.', out: 'Vous obtenez : un diagnostic d’une page avec les principaux problèmes et les gains rapides.' },
      { label: 'Étape 02', title: 'Planifier', body: 'Nous construisons une feuille de route marketing, digitalisation et automatisation adaptée à vos objectifs et à votre budget : quoi faire, quoi laisser, dans quel ordre.', out: 'Vous obtenez : une feuille de route claire avec priorités, calendrier et coûts.' },
      { label: 'Étape 03', title: 'Construire et automatiser', body: 'Nous mettons en place des supports numériques, des flux de travail et des canaux de croissance utiles. Nous réduisons le travail manuel et les abonnements inutiles.', out: 'Vous obtenez : des outils qui fonctionnent, livrés et faciles à utiliser.' },
    ],
  },
  cap: {
    title: 'Un seul partenaire. Quatre savoir-faire.',
    sub: 'Chaque outil, flux et canal est dimensionné selon vos vrais besoins et votre budget. Rien de gonflé, rien de surdimensionné.',
    sizeLabel: 'Comment nous dimensionnons',
    tabs: [
      { key: 'strategy', name: 'Stratégie', title: 'Savoir quoi faire, et quoi laisser.', desc: 'Nous identifions ce qui freine votre activité et planifions la réponse.', items: ['Audit de l’activité et des canaux', 'Positionnement et offre', 'Feuille de route selon le budget', 'Priorités et gains rapides'], size: 'Nous classons chaque idée par impact et par coût, puis nous commençons par ce qui rapporte le plus vite.' },
      { key: 'digitalization', name: 'Digitalisation', title: 'Les bases du digital, bien posées.', desc: 'Les fondations que vos clients attendent, construites une fois, et bien.', items: ['Site web et pages d’atterrissage', 'Menus, catalogues et tarifs numériques', 'Fiche Google et bases des réseaux sociaux', 'Parcours de réservation et de demande'], size: 'Un support propre à la fois, pas un tas de comptes à moitié utilisés.' },
      { key: 'automation', name: 'Automatisation', title: 'Laissez le travail répétitif tourner seul.', desc: 'Les étapes répétées deviennent des flux fiables, avec un humain là où cela compte.', items: ['Capture de contacts et réponses immédiates', 'Relances et rappels', 'Flux entre vos outils', 'Remplacement des abonnements en doublon'], size: 'Nous automatisons ce qui se répète et supprimons les outils payés mais peu utilisés.' },
      { key: 'growth', name: 'Canaux de croissance', title: 'Activés quand les chiffres le justifient.', desc: 'Recherche, publicité, e-mail et contenu, lancés au bon moment.', items: ['SEO : local et naturel', 'Publicité en ligne', 'E-mailing', 'Orientation éditoriale'], size: 'Un canal n’est activé que si votre stratégie montre qu’il convient à vos objectifs et à votre budget.' },
    ],
    compare: {
      leftTitle: 'La méthode habituelle',
      left: ['Des modèles d’abord, les questions ensuite', 'Les outils s’empilent, les factures grossissent', 'De la publicité avant une offre claire'],
      rightTitle: 'La méthode Octal',
      right: ['Le diagnostic d’abord, puis un plan', 'Seulement les outils que vous utiliserez', 'Des canaux de croissance une fois les bases solides'],
    },
  },
  ex: {
    title: 'À quoi cela peut ressembler',
    sub: 'Des exemples de la façon dont la méthode s’adapte à votre domaine et à votre budget. Ce ne sont pas des forfaits : votre diagnostic décide de ce que vous obtenez.',
    sample: 'Exemple',
    cards: [
      { kicker: 'Commande client', title: 'Menu, catalogue ou tarifs', text: 'Un menu, un catalogue ou une grille tarifaire numérique, accessible par QR code ou lien, modifiable en quelques minutes et dans la langue de vos clients.' },
      { kicker: 'Contacts et réponses', title: 'Chaque demande reçoit une réponse', text: 'Un seul parcours de demande, une confirmation immédiate, un message de suivi et une liste unique de tous vos contacts.' },
      { kicker: 'Bases web et réseaux', title: 'Trouvé d’abord, cru ensuite', text: 'Un site clair, une fiche Google complète et des réseaux cohérents, pour que les bonnes personnes vous trouvent et vous fassent confiance.' },
    ],
    domainsLabel: 'Toute entreprise. Tout domaine.',
    domains: ['Commerce', 'Services', 'Hôtellerie et restauration', 'Éducation', 'Santé', 'Artisanat et métiers', 'Marques en ligne', 'Start-ups', 'Votre domaine'],
  },
  blogHome: { title: 'Conseils', sub: 'Notes pratiques sur la stratégie marketing, la digitalisation, l’automatisation et le SEO local.', all: 'Lire tous les articles' },
  why: {
    title: 'Conçu autour de votre activité, pas d’un forfait',
    sub: 'Vous travaillez directement avec la personne qui conçoit et réalise votre projet. Pas d’intermédiaires, pas d’outils inutiles.',
    points: [
      { title: 'Adapté à vos vrais besoins', text: 'Chaque recommandation vient de votre diagnostic, de vos objectifs et de votre budget.' },
      { title: 'Des outils au juste prix', text: 'Nous choisissons l’outil le plus léger qui fait le travail, pour éviter les abonnements inutiles.' },
      { title: 'Moins de tâches répétitives', text: 'L’automatisation gère les questions courantes et les relances, pour que vous vous consacriez à vos clients.' },
      { title: 'Une exécution claire', text: 'Un plan en langage simple, des priorités claires et des résultats livrés qui fonctionnent.' },
    ],
  },
  faq: {
    title: 'Réponses rapides',
    items: [
      { q: 'Travaillez-vous seulement avec certains secteurs ?', a: 'Non. La méthode fonctionne pour toute entreprise et tout domaine. Nous commençons par comprendre votre activité, puis nous choisissons ce qui lui convient.' },
      { q: 'Combien cela coûte-t-il ?', a: 'Cela dépend de vos objectifs et de votre budget, c’est pourquoi nous commençons par un appel gratuit. Après le diagnostic, vous recevez un plan clair avec priorités, calendrier et coûts avant que rien ne soit construit.' },
      { q: 'Puis-je commencer par une seule chose ?', a: 'Oui. Un site, un menu numérique ou des réponses automatiques peuvent être une première étape. Nous vérifions qu’elle s’inscrit dans l’ensemble, pour ne rien refaire plus tard.' },
      { q: 'Dans quelles langues travaillez-vous ?', a: 'Nous travaillons en arabe, en anglais et en allemand. Ce site est aussi disponible en français.' },
    ],
  },
  contact: {
    title: 'Commençons par une conversation',
    sub: 'Parlez-nous un peu de votre activité. Nous répondons sous un jour ouvré pour fixer un rendez-vous.',
    offers: [
      { title: 'Appel stratégique gratuit', text: '30 minutes. Nous examinons ensemble votre organisation actuelle et nommons vos plus grandes opportunités.' },
      { title: 'Démo et essai guidé', text: 'Découvrez un exemple concret proche de votre domaine : menu numérique, réponses automatiques ou formulaire de contact.' },
    ],
    emailLabel: 'Vous préférez l’e-mail ?',
    whatsappLabel: 'WhatsApp',
    form: {
      name: 'Votre nom',
      business: 'Activité ou domaine',
      businessHint: 'Ce que vous faites, en quelques mots',
      need: 'De quoi avez-vous le plus besoin ?',
      budget: 'Budget envisagé',
      contact: 'E-mail ou téléphone',
      contactHint: 'Où pouvons-nous vous joindre ?',
      message: 'Autre chose ?',
      optional: 'facultatif',
      messagePH: 'Par exemple : nos clients nous écrivent sur trois canaux et nous ne pouvons pas répondre à tous.',
      consent: 'J’accepte que mes informations servent à répondre à cette demande.',
      privacy: 'Politique de confidentialité',
      submit: 'Envoyer ma demande',
      sending: 'Envoi…',
      needOptions: [
        { v: 'customers', label: 'Plus de clients', hint: 'Stratégie, SEO, publicité, contenu' },
        { v: 'digital', label: 'Passer au digital', hint: 'Site, menu, réservation, réseaux' },
        { v: 'automation', label: 'Gagner du temps', hint: 'Réponses, relances, flux' },
        { v: 'strategy', label: 'Une stratégie claire', hint: 'Diagnostic et feuille de route' },
        { v: 'unsure', label: 'Je ne sais pas encore', hint: 'Aidez-moi à choisir' },
      ],
      budgetOptions: [
        { v: 'lean', label: 'Réduit', hint: 'L’essentiel seulement' },
        { v: 'balanced', label: 'Équilibré', hint: 'Un ensemble solide et ciblé' },
        { v: 'ambitious', label: 'Ambitieux', hint: 'Une mise en place complète' },
        { v: 'unsure', label: 'Je ne sais pas encore', hint: 'Conseillez-moi' },
      ],
      errors: {
        required: 'Veuillez remplir ce champ.',
        short: 'Veuillez saisir au moins 2 caractères.',
        contact: 'Saisissez une adresse e-mail ou un numéro de téléphone valide.',
        consent: 'Veuillez accepter pour continuer.',
        choice: 'Veuillez choisir une option.',
        server: 'Votre demande n’a pas pu être envoyée. Réessayez ou écrivez-nous directement par e-mail.',
        rate: 'Trop de demandes. Réessayez plus tard.',
      },
      success: {
        title: 'Demande envoyée',
        text: 'Merci, {name}. Nous vous contactons sous un jour ouvré pour fixer votre appel stratégique.',
        nextTitle: 'La suite',
        next: ['Nous lisons vos réponses', 'Nous proposons un créneau d’appel', 'Nous examinons votre activité ensemble'],
      },
    },
  },
  footer: {
    tagline: 'La stratégie d’abord. Puis un digital et une automatisation adaptés.',
    langNote: 'Disponible en EN / AR / DE / FR',
    rights: 'Tous droits réservés.',
    privacy: 'Politique de confidentialité',
  },
  blog: {
    title: 'Conseils',
    sub: 'Articles pratiques sur la stratégie marketing, la digitalisation, l’automatisation et le SEO local.',
    all: 'Tous',
    cats: { strategy: 'Stratégie', digitalization: 'Digitalisation', automation: 'Automatisation', seo: 'SEO' },
    readMore: 'Lire l’article',
    minRead: 'min de lecture',
    published: 'Publié le',
    updated: 'Mis à jour le',
    back: 'Tous les articles',
    related: 'À lire aussi',
    empty: 'Aucun article dans cette catégorie pour le moment.',
    ctaTitle: 'Vous voulez l’appliquer à votre activité ?',
    ctaText: 'Réservez un appel stratégique gratuit et examinons votre organisation ensemble.',
    filterLabel: 'Filtrer les articles par thème',
    breadcrumb: 'Fil d’Ariane',
  },
  privacy: {
    title: 'Politique de confidentialité',
    intro: 'Voici une courte note, en langage simple, sur les informations envoyées via notre formulaire de contact.',
    sections: [
      { h: 'Qui sommes-nous', p: ['{brand} exploite ce site. Vous pouvez nous écrire à {email}.'] },
      { h: 'Ce que nous collectons', p: ['Uniquement ce que vous saisissez dans le formulaire : votre nom, votre activité, vos choix, vos coordonnées et un message facultatif. Nous enregistrons aussi la langue de la page utilisée et une empreinte à sens unique de votre adresse IP pour limiter le spam.', 'Ce site n’utilise ni traceurs publicitaires ni outils de mesure d’audience.'] },
      { h: 'Pourquoi nous les utilisons', p: ['Pour répondre à votre demande et fixer un appel. Nous ne vendons pas vos informations.'] },
      { h: 'Où elles sont stockées et combien de temps', p: ['Vos informations sont stockées sur notre propre serveur. Nous les conservons le temps nécessaire pour traiter votre demande et la suivre, et nous les supprimons sur demande.'] },
      { h: 'Cookies', p: ['Ce site ne dépose aucun cookie de suivi. Un cookie technique est utilisé uniquement lorsque le propriétaire du site se connecte à l’espace d’administration.'] },
      { h: 'Vos droits', p: ['Vous pouvez demander à tout moment à consulter, corriger ou supprimer vos informations en écrivant à {email}.'] },
    ],
  },
  notFound: { title: 'Cette page n’existe pas', text: 'La page a peut-être été déplacée, ou le lien est erroné.', home: 'Retour à l’accueil', blog: 'Lire le blog' },
};

const de = {
  meta: {
    homeTitle: 'Octal Marketing | Strategie, Digitalisierung & Automatisierung für jedes Unternehmen',
    homeDesc: 'Wir analysieren zuerst Ihr Unternehmen und bauen dann, was passt: Strategie, Digitalisierung und Automatisierung für Ihren echten Bedarf und Ihr Budget.',
    blogTitle: 'Praxiswissen zu Marketing, Digitalisierung & Automatisierung | Octal Marketing',
    blogDesc: 'Praktische Artikel zu Marketingstrategie, Digitalisierung, Prozessautomatisierung und lokalem SEO für kleine und mittlere Unternehmen.',
    privacyTitle: 'Datenschutzhinweis | Octal Marketing',
    privacyDesc: 'Wie Octal Marketing mit den Angaben aus dem Kontaktformular umgeht.',
    notFoundTitle: 'Seite nicht gefunden | Octal Marketing',
  },
  ui: { skip: 'Zum Inhalt springen', menu: 'Menü', close: 'Schließen', language: 'Sprache', home: 'Startseite', bookCall: 'Strategiegespräch buchen' },
  nav: { how: 'Vorgehen', capabilities: 'Leistungen', examples: 'Praxisbeispiele', blog: 'Blog / SEO', contact: 'Kontakt' },
  hero: {
    badges: ['Strategie zuerst', 'Passend zum Budget', 'EN · AR · DE · FR'],
    lines: ['Strategie,', 'digital &', 'Automation'],
    em: 'passgenau',
    sub: 'Wir analysieren zuerst Ihr Unternehmen und bauen dann nur, was zu Ihren Zielen und Ihrem Budget passt. Keine Zufallswerbung, keine überladenen Tools, sondern ein klarer Plan und praktische Umsetzung.',
    primary: 'Strategiegespräch buchen',
    secondary: 'So arbeiten wir',
    trustChips: ['Erstgespräch kostenlos', 'Passend zum Budget', 'Klare Sprache'],
    trustBenefits: ['Antwort innerhalb eines Werktags', 'Keine langen Verträge'],
    stageLabel: 'Der Ablauf in 3 Schritten',
    flow: [
      { n: '01', title: 'Analysieren', text: 'Zuerst prüfen wir Ihr Unternehmen, Ihr Setup und Ihre Engpässe.' },
      { n: '02', title: 'Planen', text: 'Eine Roadmap passend zu Ihren Zielen und Ihrem Budget.' },
      { n: '03', title: 'Umsetzen & automatisieren', text: 'Auftritte, Abläufe und Kanäle. Nichts, was Sie nicht brauchen.' },
    ],
  },
  toast: {
    label: 'Vorschau · Beispieldaten',
    items: [
      { icon: 'mail', title: 'Neue Anfrage eingegangen', detail: 'Zur Kontaktliste hinzugefügt' },
      { icon: 'chat', title: 'Kunde stellt eine häufige Frage', detail: 'Automatische Antwort gesendet, Team informiert' },
      { icon: 'check', title: 'Terminanfrage bestätigt', detail: 'Erinnerung für morgen geplant' },
    ],
  },
  marquee: ['Strategie', 'Digitalisierung', 'Automatisierung', 'SEO', 'Online-Werbung', 'E-Mail', 'Content'],
  how: {
    title: 'Erst analysieren. Dann bauen, was passt.',
    sub: 'Keine Zufallswerbung, keine unnötigen Tools. Immer dieselben drei Schritte, damit Sie jederzeit wissen, was als Nächstes passiert.',
    steps: [
      { label: 'Schritt 01', title: 'Analysieren', body: 'Wir prüfen Ihr Unternehmen, Ihr aktuelles Setup, Ihre Engpässe und Ihre Chancen, bevor wir ein einziges Tool auswählen.', out: 'Sie erhalten: eine einseitige Analyse mit den wichtigsten Problemen und schnellen Erfolgen.' },
      { label: 'Schritt 02', title: 'Planen', body: 'Wir erstellen eine Roadmap für Marketing, Digitalisierung und Automatisierung, abgestimmt auf Ihre Ziele und Ihr Budget: was zu tun ist, was warten kann, in welcher Reihenfolge.', out: 'Sie erhalten: eine klare Roadmap mit Prioritäten, Zeitplan und Kosten.' },
      { label: 'Schritt 03', title: 'Umsetzen & automatisieren', body: 'Wir setzen praktische digitale Bausteine, Abläufe und Wachstumskanäle um. So sinken manueller Aufwand und unnötige laufende Toolkosten.', out: 'Sie erhalten: funktionierende Lösungen, übergeben und leicht zu bedienen.' },
    ],
  },
  cap: {
    title: 'Ein Partner. Vier Leistungsfelder.',
    sub: 'Jedes Tool, jeder Ablauf und jeder Kanal wird auf Ihren echten Bedarf und Ihr Budget zugeschnitten. Nichts Aufgeblähtes, nichts Überdimensioniertes.',
    sizeLabel: 'So dimensionieren wir',
    tabs: [
      { key: 'strategy', name: 'Strategie', title: 'Wissen, was zu tun ist und was nicht.', desc: 'Wir finden heraus, was Ihr Unternehmen bremst, und planen die Lösung.', items: ['Analyse von Unternehmen und Kanälen', 'Positionierung und Angebot', 'Roadmap passend zum Budget', 'Prioritäten und schnelle Erfolge'], size: 'Wir bewerten jede Idee nach Wirkung und Kosten und beginnen mit dem, was sich zuerst auszahlt.' },
      { key: 'digitalization', name: 'Digitalisierung', title: 'Die digitale Basis, sauber aufgesetzt.', desc: 'Das Fundament, das Ihre Kunden erwarten: einmal, aber richtig gebaut.', items: ['Website und Landingpages', 'Digitale Speisekarten, Kataloge und Preislisten', 'Google-Profil und Social-Media-Grundlagen', 'Buchungs- und Anfrageabläufe'], size: 'Ein sauberer Baustein nach dem anderen, kein Haufen halb genutzter Accounts.' },
      { key: 'automation', name: 'Automatisierung', title: 'Routinearbeit läuft von selbst.', desc: 'Wiederkehrende Schritte werden zu verlässlichen Abläufen, mit einem Menschen dort, wo es zählt.', items: ['Anfragen erfassen und sofort antworten', 'Nachfassen und Erinnerungen', 'Abläufe zwischen Ihren Tools', 'Doppelte Abos ersetzen'], size: 'Wir automatisieren, was sich wiederholt, und streichen Tools, die Sie bezahlen, aber kaum nutzen.' },
      { key: 'growth', name: 'Wachstumskanäle', title: 'Zugeschaltet, wenn die Zahlen es rechtfertigen.', desc: 'Suche, Werbung, E-Mail und Content, zum richtigen Zeitpunkt aktiviert.', items: ['SEO: lokal und organisch', 'Online-Werbung', 'E-Mail-Marketing', 'Content-Ausrichtung'], size: 'Ein Kanal wird erst aktiviert, wenn Ihre Strategie zeigt, dass er zu Ihren Zielen und Ihrem Budget passt.' },
    ],
    compare: {
      leftTitle: 'Der übliche Weg',
      left: ['Erst Vorlagen, dann Fragen', 'Tools häufen sich, die Rechnungen wachsen', 'Werbung vor einem klaren Angebot'],
      rightTitle: 'Der Octal-Weg',
      right: ['Erst Analyse, dann Plan', 'Nur Tools, die Sie wirklich nutzen', 'Wachstumskanäle, sobald die Basis steht'],
    },
  },
  ex: {
    title: 'So kann das aussehen',
    sub: 'Beispiele dafür, wie sich das System an Ihre Branche und Ihr Budget anpasst. Das sind keine Pakete: Ihre Analyse entscheidet, was Sie wirklich bekommen.',
    sample: 'Beispiel',
    cards: [
      { kicker: 'Kundenbestellung', title: 'Speisekarte, Katalog oder Preisliste', text: 'Eine digitale Speisekarte, ein Katalog oder eine Preisliste, per QR-Code oder Link erreichbar, in Minuten aktualisiert und in der Sprache Ihrer Kunden.' },
      { kicker: 'Anfragen und Antworten', title: 'Jede Anfrage bekommt eine Antwort', text: 'Ein Anfrageweg, eine sofortige Bestätigung, eine Nachfass-Nachricht und eine einzige Liste aller Kontakte.' },
      { kicker: 'Web- und Social-Basis', title: 'Erst gefunden, dann überzeugt', text: 'Eine klare Website, ein vollständiges Google-Profil und stimmige Social-Media-Auftritte, damit die richtigen Menschen Sie finden und Ihnen vertrauen.' },
    ],
    domainsLabel: 'Jedes Unternehmen. Jede Branche.',
    domains: ['Handel', 'Dienstleistungen', 'Gastgewerbe', 'Bildung', 'Gesundheit', 'Handwerk', 'Online-Marken', 'Start-ups', 'Ihre Branche'],
  },
  blogHome: { title: 'Praxiswissen', sub: 'Praktische Hinweise zu Marketingstrategie, Digitalisierung, Automatisierung und lokalem SEO.', all: 'Alle Artikel lesen' },
  why: {
    title: 'Gebaut um Ihr Unternehmen, nicht um ein Paket',
    sub: 'Sie arbeiten direkt mit der Person, die Ihr Projekt plant und umsetzt. Keine Zwischenebenen, keine Tools, die Sie nie nutzen.',
    points: [
      { title: 'Zugeschnitten auf Ihren echten Bedarf', text: 'Jede Empfehlung basiert auf Ihrer Analyse, Ihren Zielen und Ihrem Budget.' },
      { title: 'Budgetbewusste Tool-Auswahl', text: 'Wir wählen das schlankste Tool, das die Aufgabe erfüllt, und vermeiden sinnlose Abos.' },
      { title: 'Weniger Routinearbeit', text: 'Automatisierung übernimmt Standardfragen und Nachfassen, damit Sie sich auf Ihre Kunden konzentrieren.' },
      { title: 'Klare Umsetzung', text: 'Ein Plan in verständlicher Sprache, klare Prioritäten und funktionierende Ergebnisse, die Sie übernehmen.' },
    ],
  },
  faq: {
    title: 'Kurze Antworten',
    items: [
      { q: 'Arbeiten Sie nur mit bestimmten Branchen?', a: 'Nein. Die Methode funktioniert für jedes Unternehmen und jede Branche. Wir verstehen zuerst Ihr Geschäft und wählen dann, was dazu passt.' },
      { q: 'Was kostet das?', a: 'Das hängt von Ihren Zielen und Ihrem Budget ab, deshalb beginnen wir mit einem kostenlosen Gespräch. Nach der Analyse erhalten Sie einen klaren Plan mit Prioritäten, Zeitplan und Kosten, bevor etwas gebaut wird.' },
      { q: 'Kann ich mit nur einer Sache anfangen?', a: 'Ja. Eine Website, eine digitale Speisekarte oder automatische Antworten können ein erster Schritt sein. Wir prüfen, ob sie zum Gesamtbild passen, damit später nichts neu gebaut werden muss.' },
      { q: 'In welchen Sprachen arbeiten Sie?', a: 'Wir arbeiten auf Arabisch, Englisch und Deutsch. Diese Website gibt es auch auf Französisch.' },
    ],
  },
  contact: {
    title: 'Beginnen wir mit einem Gespräch',
    sub: 'Erzählen Sie uns kurz von Ihrem Unternehmen. Wir antworten innerhalb eines Werktags und vereinbaren einen Termin.',
    offers: [
      { title: 'Kostenloses Strategiegespräch', text: '30 Minuten. Wir sehen uns gemeinsam Ihr aktuelles Setup an und benennen Ihre größten Chancen.' },
      { title: 'Demo und Testdurchlauf', text: 'Sehen Sie ein funktionierendes Beispiel nah an Ihrer Branche, etwa eine digitale Speisekarte, automatische Antworten oder ein Anfrageformular.' },
    ],
    emailLabel: 'Lieber per E-Mail?',
    whatsappLabel: 'WhatsApp',
    form: {
      name: 'Ihr Name',
      business: 'Unternehmen oder Branche',
      businessHint: 'Was Sie tun, in wenigen Worten',
      need: 'Was brauchen Sie am meisten?',
      budget: 'Budgetrahmen',
      contact: 'E-Mail oder Telefon',
      contactHint: 'Wie erreichen wir Sie?',
      message: 'Noch etwas?',
      optional: 'optional',
      messagePH: 'Zum Beispiel: Kunden schreiben uns auf drei Kanälen und wir schaffen nicht alle Antworten.',
      consent: 'Ich bin einverstanden, dass meine Angaben zur Beantwortung dieser Anfrage verwendet werden.',
      privacy: 'Datenschutzhinweis',
      submit: 'Anfrage senden',
      sending: 'Wird gesendet…',
      needOptions: [
        { v: 'customers', label: 'Mehr Kunden', hint: 'Strategie, SEO, Werbung, Content' },
        { v: 'digital', label: 'Digital werden', hint: 'Website, Speisekarte, Buchung, Social' },
        { v: 'automation', label: 'Zeit sparen', hint: 'Antworten, Nachfassen, Abläufe' },
        { v: 'strategy', label: 'Klare Strategie', hint: 'Analyse und Roadmap' },
        { v: 'unsure', label: 'Noch unklar', hint: 'Helfen Sie mir bei der Wahl' },
      ],
      budgetOptions: [
        { v: 'lean', label: 'Schlank', hint: 'Nur das Wesentliche' },
        { v: 'balanced', label: 'Ausgewogen', hint: 'Eine solide, fokussierte Mischung' },
        { v: 'ambitious', label: 'Ambitioniert', hint: 'Ein vollständiger Aufbau' },
        { v: 'unsure', label: 'Noch unklar', hint: 'Beraten Sie mich' },
      ],
      errors: {
        required: 'Bitte füllen Sie dieses Feld aus.',
        short: 'Bitte geben Sie mindestens 2 Zeichen ein.',
        contact: 'Geben Sie eine gültige E-Mail-Adresse oder Telefonnummer ein.',
        consent: 'Bitte stimmen Sie zu, um fortzufahren.',
        choice: 'Bitte wählen Sie eine Option.',
        server: 'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt per E-Mail.',
        rate: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.',
      },
      success: {
        title: 'Anfrage gesendet',
        text: 'Danke, {name}. Wir melden uns innerhalb eines Werktags, um Ihr Strategiegespräch zu vereinbaren.',
        nextTitle: 'Wie es weitergeht',
        next: ['Wir lesen Ihre Angaben', 'Wir schlagen einen Gesprächstermin vor', 'Wir sehen uns Ihr Unternehmen gemeinsam an'],
      },
    },
  },
  footer: {
    tagline: 'Erst Strategie. Dann Digitalisierung und Automatisierung, die passen.',
    langNote: 'Verfügbar auf EN / AR / DE / FR',
    rights: 'Alle Rechte vorbehalten.',
    privacy: 'Datenschutzhinweis',
  },
  blog: {
    title: 'Praxiswissen',
    sub: 'Praktische Artikel zu Marketingstrategie, Digitalisierung, Automatisierung und lokalem SEO.',
    all: 'Alle',
    cats: { strategy: 'Strategie', digitalization: 'Digitalisierung', automation: 'Automatisierung', seo: 'SEO' },
    readMore: 'Artikel lesen',
    minRead: 'Min. Lesezeit',
    published: 'Veröffentlicht am',
    updated: 'Aktualisiert am',
    back: 'Alle Artikel',
    related: 'Weiterlesen',
    empty: 'In dieser Kategorie gibt es noch keine Artikel.',
    ctaTitle: 'Sie möchten das auf Ihr Unternehmen anwenden?',
    ctaText: 'Buchen Sie ein kostenloses Strategiegespräch, dann sehen wir uns Ihr Setup gemeinsam an.',
    filterLabel: 'Artikel nach Thema filtern',
    breadcrumb: 'Brotkrumennavigation',
  },
  privacy: {
    title: 'Datenschutzhinweis',
    intro: 'Dies ist ein kurzer, verständlicher Hinweis zu den Angaben, die Sie über unser Kontaktformular senden.',
    sections: [
      { h: 'Wer wir sind', p: ['{brand} betreibt diese Website. Sie erreichen uns unter {email}.'] },
      { h: 'Was wir erfassen', p: ['Nur das, was Sie im Kontaktformular eingeben: Name, Unternehmen, Ihre Auswahl, Kontaktdaten und eine optionale Nachricht. Außerdem speichern wir die Sprache der genutzten Seite und einen nicht umkehrbaren Fingerabdruck Ihrer IP-Adresse, um Spam zu begrenzen.', 'Diese Website verwendet keine Werbe- oder Analyse-Tracker.'] },
      { h: 'Wofür wir sie verwenden', p: ['Um Ihre Anfrage zu beantworten und einen Termin zu vereinbaren. Wir verkaufen Ihre Angaben nicht.'] },
      { h: 'Wo sie gespeichert werden und wie lange', p: ['Ihre Angaben werden auf unserem eigenen Server gespeichert. Wir bewahren sie nur so lange auf, wie es für Bearbeitung und Nachfassen nötig ist, und löschen sie auf Wunsch.'] },
      { h: 'Cookies', p: ['Diese Website setzt keine Tracking-Cookies. Ein technisches Cookie wird nur verwendet, wenn sich der Betreiber im Administrationsbereich anmeldet.'] },
      { h: 'Ihre Rechte', p: ['Sie können jederzeit Auskunft, Berichtigung oder Löschung Ihrer Angaben verlangen, indem Sie an {email} schreiben.'] },
    ],
  },
  notFound: { title: 'Diese Seite gibt es nicht', text: 'Die Seite wurde vielleicht verschoben, oder der Link ist falsch.', home: 'Zur Startseite', blog: 'Zum Blog' },
};

const ar = {
  meta: {
    homeTitle: 'أوكتال ماركتينغ | استراتيجية ورقمنة وأتمتة لكل نشاط تجاري',
    homeDesc: 'نبدأ بتشخيص نشاطك، ثم نبني ما يناسبه: استراتيجية ورقمنة وأتمتة على قدر احتياجك الحقيقي وميزانيتك.',
    blogTitle: 'مقالات في التسويق والرقمنة والأتمتة | أوكتال ماركتينغ',
    blogDesc: 'مقالات عملية عن الاستراتيجية التسويقية ورقمنة الأعمال وأتمتة سير العمل وتحسين الظهور المحلي في محركات البحث للمؤسسات الصغيرة والمتوسطة.',
    privacyTitle: 'إشعار الخصوصية | أوكتال ماركتينغ',
    privacyDesc: 'كيف تتعامل أوكتال ماركتينغ مع البيانات التي ترسلها عبر نموذج التواصل.',
    notFoundTitle: 'الصفحة غير موجودة | أوكتال ماركتينغ',
  },
  ui: { skip: 'انتقل إلى المحتوى', menu: 'القائمة', close: 'إغلاق', language: 'اللغة', home: 'الرئيسية', bookCall: 'احجز مكالمة استراتيجية' },
  nav: { how: 'كيف نعمل', capabilities: 'ما نقدمه', examples: 'أمثلة عملية', blog: 'المدونة / SEO', contact: 'تواصل معنا' },
  hero: {
    badges: ['الاستراتيجية أولاً', 'على قدر ميزانيتك', 'EN · AR · DE · FR'],
    lines: ['استراتيجية،', 'رقمنة', 'وأتمتة'],
    em: 'على مقاسك',
    sub: 'نبدأ بتشخيص نشاطك التجاري، ثم نبني فقط ما يناسب أهدافك وميزانيتك. لا إعلانات عشوائية ولا أدوات زائدة، بل خطة واضحة وتنفيذ عملي.',
    primary: 'احجز مكالمة استراتيجية',
    secondary: 'تعرّف على طريقة عملنا',
    trustChips: ['المكالمة الأولى مجانية', 'على قدر ميزانيتك', 'لغة بسيطة'],
    trustBenefits: ['نرد خلال يوم عمل واحد', 'بلا عقود طويلة'],
    stageLabel: 'الخطوات الثلاث',
    flow: [
      { n: '01', title: 'التشخيص', text: 'نفحص أولاً نشاطك وإعداداتك الحالية ونقاط الاختناق.' },
      { n: '02', title: 'التخطيط', text: 'خارطة طريق تناسب أهدافك وميزانيتك.' },
      { n: '03', title: 'البناء والأتمتة', text: 'أصول رقمية وسير عمل وقنوات نمو. لا شيء لا تحتاجه.' },
    ],
  },
  toast: {
    label: 'معاينة · بيانات تجريبية',
    items: [
      { icon: 'mail', title: 'وصل طلب جديد', detail: 'أُضيف إلى قائمة العملاء المحتملين' },
      { icon: 'chat', title: 'عميل يطرح سؤالاً متكرراً', detail: 'أُرسل رد تلقائي وأُبلغ الفريق' },
      { icon: 'check', title: 'تأكيد طلب حجز', detail: 'تذكير مجدول ليوم غد' },
    ],
  },
  marquee: ['الاستراتيجية', 'الرقمنة', 'الأتمتة', 'SEO', 'الإعلانات المدفوعة', 'البريد الإلكتروني', 'المحتوى'],
  how: {
    title: 'نشخّص أولاً. ثم نبني ما يناسبك.',
    sub: 'لا إعلانات عشوائية ولا أدوات لا تحتاجها. ثلاث خطوات ثابتة في كل مشروع، لتعرف دائماً ما الذي سيحدث بعد ذلك.',
    steps: [
      { label: 'الخطوة 01', title: 'التشخيص', body: 'نفحص نشاطك وإعداداتك الحالية ونقاط الاختناق والفرص المتاحة، قبل أن نختار أي أداة.', out: 'ما تحصل عليه: تشخيص من صفحة واحدة بأهم المشكلات والمكاسب السريعة.' },
      { label: 'الخطوة 02', title: 'التخطيط', body: 'نرسم خارطة طريق للتسويق والرقمنة والأتمتة تناسب أهدافك وميزانيتك: ماذا نفعل، وما الذي نؤجله، وبأي ترتيب.', out: 'ما تحصل عليه: خارطة طريق واضحة بالأولويات والجدول الزمني والتكلفة.' },
      { label: 'الخطوة 03', title: 'البناء والأتمتة', body: 'ننفّذ أصولاً رقمية وسير عمل وقنوات نمو عملية. نقلّل العمل اليدوي واشتراكات الأدوات غير الضرورية.', out: 'ما تحصل عليه: أدوات تعمل فعلاً، تُسلَّم إليك وتسهل إدارتها.' },
    ],
  },
  cap: {
    title: 'شريك واحد. أربع خدمات.',
    sub: 'كل أداة وكل مسار عمل وكل قناة يُحدَّد حجمها وفق احتياجك الحقيقي وميزانيتك. لا شيء مبالغ فيه ولا تعقيد زائد.',
    sizeLabel: 'كيف نحدد الحجم المناسب',
    tabs: [
      { key: 'strategy', name: 'الاستراتيجية', title: 'اعرف ماذا تفعل، وما الذي تتجاوزه.', desc: 'نكتشف ما يعيق نشاطك ونخطط لمعالجته.', items: ['تدقيق النشاط والقنوات', 'التموضع والعرض', 'خارطة طريق على قدر الميزانية', 'الأولويات والمكاسب السريعة'], size: 'نرتّب كل فكرة بحسب أثرها وتكلفتها، ثم نبدأ بما يعود بالنفع أولاً.' },
      { key: 'digitalization', name: 'الرقمنة', title: 'الأساسيات الرقمية، مُعدّة كما يجب.', desc: 'الأسس التي ينتظرها عملاؤك، تُبنى مرة واحدة وتُبنى جيداً.', items: ['موقع إلكتروني وصفحات هبوط', 'قوائم وكتالوجات وقوائم أسعار رقمية', 'ملف جوجل وأساسيات وسائل التواصل', 'مسارات الحجز والاستفسار'], size: 'أصل واحد متقن في كل مرة، لا كومة حسابات نصف مستخدمة.' },
      { key: 'automation', name: 'الأتمتة', title: 'دع العمل الروتيني يسير وحده.', desc: 'الخطوات المتكررة تتحول إلى مسارات موثوقة، مع إبقاء الإنسان حيث يلزم.', items: ['التقاط العملاء المحتملين والرد الفوري', 'المتابعة والتذكيرات', 'مسارات عمل بين أدواتك', 'استبدال الاشتراكات المتداخلة'], size: 'نؤتمت الخطوات المتكررة ونستغني عن أدوات تدفع ثمنها ولا تكاد تستخدمها.' },
      { key: 'growth', name: 'قنوات النمو', title: 'تُفعَّل حين تثبت الأرقام جدواها.', desc: 'البحث والإعلانات والبريد والمحتوى، في الوقت المناسب.', items: ['SEO: المحلي والعضوي', 'الإعلانات المدفوعة', 'التسويق عبر البريد', 'توجيه المحتوى'], size: 'لا تُفعَّل القناة إلا حين تُظهر استراتيجيتك أنها تناسب أهدافك وميزانيتك.' },
    ],
    compare: {
      leftTitle: 'الطريقة المعتادة',
      left: ['قوالب جاهزة أولاً، والأسئلة لاحقاً', 'أدوات تتراكم وفواتير تكبر', 'إعلانات قبل أن يتضح العرض'],
      rightTitle: 'طريقة أوكتال',
      right: ['التشخيص أولاً ثم الخطة', 'الأدوات التي ستستخدمها فعلاً فقط', 'قنوات النمو بعد أن تستقر الأساسيات'],
    },
  },
  ex: {
    title: 'كيف يبدو ذلك عملياً',
    sub: 'أمثلة على كيفية تكيّف النظام مع مجال نشاطك وميزانيتك. هذه ليست باقات جاهزة: تشخيصك هو ما يحدد ما تحصل عليه فعلاً.',
    sample: 'مثال',
    cards: [
      { kicker: 'طلبات العملاء', title: 'قائمة أو كتالوج أو قائمة أسعار', text: 'قائمة أو كتالوج أو قائمة أسعار رقمية تُفتح برمز QR أو برابط، وتُحدَّث في دقائق، وتخاطب عملاءك بلغتهم.' },
      { kicker: 'استقطاب العملاء والرد عليهم', title: 'كل استفسار يجد جواباً', text: 'مسار استفسار واحد، وتأكيد فوري، ورسالة متابعة، وقائمة واحدة بكل العملاء المحتملين.' },
      { kicker: 'أساسيات الويب والتواصل', title: 'يجدونك أولاً، ثم يثقون بك', text: 'موقع واضح وملف جوجل مكتمل وصفحات تواصل متسقة، ليجدك الأشخاص المناسبون ويثقوا بك.' },
    ],
    domainsLabel: 'أي نشاط. أي مجال.',
    domains: ['التجزئة', 'الخدمات', 'الضيافة', 'التعليم', 'الصحة', 'الحرف والمهن', 'العلامات على الإنترنت', 'الشركات الناشئة', 'مجالك أنت'],
  },
  blogHome: { title: 'مقالات', sub: 'ملاحظات عملية عن الاستراتيجية التسويقية والرقمنة والأتمتة وتحسين الظهور المحلي.', all: 'اقرأ كل المقالات' },
  why: {
    title: 'مبني حول نشاطك، لا حول باقة جاهزة',
    sub: 'تتعامل مباشرة مع الشخص الذي يخطط مشروعك وينفذه. بلا وسطاء، وبلا أدوات لن تستخدمها.',
    points: [
      { title: 'مفصَّل على احتياجك الحقيقي', text: 'كل توصية تنبع من تشخيصك وأهدافك وميزانيتك.' },
      { title: 'أدوات تراعي ميزانيتك', text: 'نختار أخف أداة تؤدي المهمة، لتتجنب اشتراكات بلا فائدة.' },
      { title: 'عمل متكرر أقل', text: 'تتولى الأتمتة الأسئلة المعتادة والمتابعات، لتتفرغ لعملائك.' },
      { title: 'تنفيذ واضح', text: 'خطة بلغة بسيطة وأولويات واضحة ونتائج عاملة تُسلَّم إليك.' },
    ],
  },
  faq: {
    title: 'إجابات سريعة',
    items: [
      { q: 'هل تعملون مع قطاعات محددة فقط؟', a: 'لا. المنهج يصلح لأي نشاط ولأي مجال. نبدأ بفهم نشاطك ثم نختار ما يناسبه.' },
      { q: 'كم التكلفة؟', a: 'تعتمد على أهدافك وميزانيتك، ولذلك نبدأ بمكالمة مجانية. وبعد التشخيص تحصل على خطة واضحة بالأولويات والجدول الزمني والتكلفة قبل أن يُبنى أي شيء.' },
      { q: 'هل يمكنني البدء بشيء واحد فقط؟', a: 'نعم. موقع أو قائمة رقمية أو ردود تلقائية قد تكون خطوة أولى. نتأكد من أنها تتوافق مع الصورة الكاملة حتى لا تحتاج إلى إعادة بناء لاحقاً.' },
      { q: 'بأي لغات تعملون؟', a: 'نعمل بالعربية والإنجليزية والألمانية. وهذا الموقع متاح أيضاً بالفرنسية.' },
    ],
  },
  contact: {
    title: 'لنبدأ بمحادثة',
    sub: 'أخبرنا قليلاً عن نشاطك. نرد خلال يوم عمل واحد لنحدد موعداً.',
    offers: [
      { title: 'مكالمة استراتيجية مجانية', text: '30 دقيقة. نراجع معاً وضعك الحالي ونحدد أكبر الفرص المتاحة أمامك.' },
      { title: 'عرض تجريبي وجولة تعريفية', text: 'شاهد مثالاً عاملاً قريباً من مجالك، كقائمة رقمية أو ردود تلقائية أو نموذج استفسار.' },
    ],
    emailLabel: 'تفضّل البريد الإلكتروني؟',
    whatsappLabel: 'واتساب',
    form: {
      name: 'اسمك',
      business: 'النشاط أو المجال',
      businessHint: 'ما الذي تعمله، في بضع كلمات',
      need: 'ما أكثر ما تحتاجه؟',
      budget: 'نطاق الميزانية',
      contact: 'البريد الإلكتروني أو الهاتف',
      contactHint: 'كيف نصل إليك؟',
      message: 'هل من شيء آخر؟',
      optional: 'اختياري',
      messagePH: 'مثال: يراسلنا العملاء عبر ثلاث قنوات ولا نستطيع الرد على الجميع.',
      consent: 'أوافق على استخدام بياناتي للرد على هذا الطلب.',
      privacy: 'إشعار الخصوصية',
      submit: 'أرسل طلبي',
      sending: 'جارٍ الإرسال…',
      needOptions: [
        { v: 'customers', label: 'المزيد من العملاء', hint: 'استراتيجية، SEO، إعلانات، محتوى' },
        { v: 'digital', label: 'التحول الرقمي', hint: 'موقع، قائمة، حجز، تواصل اجتماعي' },
        { v: 'automation', label: 'توفير الوقت', hint: 'ردود، متابعات، سير عمل' },
        { v: 'strategy', label: 'استراتيجية واضحة', hint: 'تشخيص وخارطة طريق' },
        { v: 'unsure', label: 'لست متأكداً بعد', hint: 'ساعدني في الاختيار' },
      ],
      budgetOptions: [
        { v: 'lean', label: 'محدودة', hint: 'الأساسيات فقط' },
        { v: 'balanced', label: 'متوازنة', hint: 'مزيج متين ومركّز' },
        { v: 'ambitious', label: 'طموحة', hint: 'بناء متكامل' },
        { v: 'unsure', label: 'لست متأكداً بعد', hint: 'انصحني' },
      ],
      errors: {
        required: 'يرجى تعبئة هذا الحقل.',
        short: 'يرجى إدخال حرفين على الأقل.',
        contact: 'أدخل بريداً إلكترونياً أو رقم هاتف صالحاً.',
        consent: 'يرجى الموافقة للمتابعة.',
        choice: 'يرجى اختيار أحد الخيارات.',
        server: 'تعذّر إرسال طلبك. حاول مرة أخرى أو راسلنا مباشرة عبر البريد الإلكتروني.',
        rate: 'طلبات كثيرة. حاول مرة أخرى لاحقاً.',
      },
      success: {
        title: 'تم إرسال الطلب',
        text: 'شكراً {name}. سنتواصل معك خلال يوم عمل واحد لتحديد موعد المكالمة الاستراتيجية.',
        nextTitle: 'ما الذي سيحدث بعد ذلك',
        next: ['نقرأ إجاباتك', 'نقترح عليك موعداً للمكالمة', 'نراجع نشاطك معاً'],
      },
    },
  },
  footer: {
    tagline: 'الاستراتيجية أولاً. ثم رقمنة وأتمتة تناسبك.',
    langNote: 'متوفر بـ EN / AR / DE / FR',
    rights: 'جميع الحقوق محفوظة.',
    privacy: 'إشعار الخصوصية',
  },
  blog: {
    title: 'مقالات',
    sub: 'مقالات عملية عن الاستراتيجية التسويقية والرقمنة والأتمتة وتحسين الظهور المحلي.',
    all: 'الكل',
    cats: { strategy: 'الاستراتيجية', digitalization: 'الرقمنة', automation: 'الأتمتة', seo: 'SEO' },
    readMore: 'اقرأ المقال',
    minRead: 'دقيقة للقراءة',
    published: 'نُشر في',
    updated: 'حُدّث في',
    back: 'كل المقالات',
    related: 'تابع القراءة',
    empty: 'لا توجد مقالات في هذا التصنيف بعد.',
    ctaTitle: 'تريد تطبيق هذا على نشاطك؟',
    ctaText: 'احجز مكالمة استراتيجية مجانية لنراجع وضعك معاً.',
    filterLabel: 'تصفية المقالات حسب الموضوع',
    breadcrumb: 'مسار التنقل',
  },
  privacy: {
    title: 'إشعار الخصوصية',
    intro: 'هذا إشعار قصير وبلغة بسيطة عن البيانات التي ترسلها عبر نموذج التواصل لدينا.',
    sections: [
      { h: 'من نحن', p: ['تدير {brand} هذا الموقع. يمكنك مراسلتنا على {email}.'] },
      { h: 'ما الذي نجمعه', p: ['فقط ما تدخله في نموذج التواصل: اسمك ونشاطك واختياراتك وبيانات التواصل ورسالة اختيارية. نحفظ أيضاً لغة الصفحة التي استخدمتها وبصمة أحادية الاتجاه لعنوان IP الخاص بك للحد من الرسائل المزعجة.', 'لا يستخدم هذا الموقع أدوات تتبع إعلانية أو تحليلية.'] },
      { h: 'لماذا نستخدمها', p: ['للرد على طلبك وتحديد موعد مكالمة. نحن لا نبيع بياناتك.'] },
      { h: 'أين تُخزَّن ولمدة كم', p: ['تُخزَّن بياناتك على خادمنا الخاص. نحتفظ بها بالقدر اللازم لمعالجة طلبك ومتابعته فقط، ونحذفها عند طلبك.'] },
      { h: 'ملفات تعريف الارتباط', p: ['لا يضع هذا الموقع ملفات تتبع. يُستخدم ملف تقني فقط عندما يسجّل مالك الموقع دخوله إلى لوحة الإدارة.'] },
      { h: 'حقوقك', p: ['يمكنك في أي وقت أن تطلب الاطلاع على بياناتك أو تصحيحها أو حذفها بمراسلتنا على {email}.'] },
    ],
  },
  notFound: { title: 'هذه الصفحة غير موجودة', text: 'ربما نُقلت الصفحة، أو أن الرابط غير صحيح.', home: 'العودة إلى الصفحة الرئيسية', blog: 'اقرأ المدونة' },
};

const STR = { en, fr, de, ar };

/** Deep lookup with English fallback. t('de', 'hero.sub') */
function t(lang, path) {
  const get = (obj) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const v = get(STR[lang]);
  return v !== undefined ? v : get(STR.en);
}

/** Pick the best site language from an Accept-Language header. */
function pickLang(header) {
  if (!header) return DEFAULT_LANG;
  const wanted = String(header)
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { code: tag.toLowerCase().split('-')[0], q: q ? parseFloat(q.slice(2)) || 0 : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const w of wanted) if (LANGS.includes(w.code)) return w.code;
  return DEFAULT_LANG;
}

module.exports = { LANGS, DEFAULT_LANG, LANG_META, NEED_KEYS, BUDGET_KEYS, CATEGORY_KEYS, STR, t, pickLang };
