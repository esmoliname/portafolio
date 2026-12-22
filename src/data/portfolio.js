/**
 * src/data/portfolio.js — Single Source of Truth for portfolio data.
 * Pure ES module with zero external dependencies.
 *
 * Strict data integrity rules:
 * - Never invent live URLs, WhatsApp numbers, form endpoints, graduation years,
 *   English CEFR levels, credential IDs, verification links, or screenshots.
 * - Missing / pending fields stay `null`; renderers omit empty links cleanly.
 * - Exact spellings: "Fragans Jão" and "Ingeniería en Tecnologías de Información".
 */

/** @type {Readonly<{name: string, shortName: string, monogram: string, career: string, canonicalUrl: string, avatarSrc: string}>} */
export const SITE_CONFIG = {
  name: 'Esteban Molina Meza',
  shortName: 'Esteban Molina',
  monogram: 'EM',
  career: 'Ingeniería en Tecnologías de Información',
  canonicalUrl: 'https://esmoliname.github.io/portafolio/',
  avatarSrc: './avatar-esteban.jpg',
};

/** @type {Readonly<{email: string, whatsappNumber: string|null, formEndpoint: string|null, timezone: string, location: string, github: string, githubRepos: string, linkedin: string, instagram: string}>} */
export const CONTACT_CONFIG = {
  email: 'estebanmeza30259365@gmail.com',
  whatsappNumber: null,
  formEndpoint: null,
  timezone: 'CST · UTC-6',
  location: 'Ciudad Quesada, San Carlos, Costa Rica',
  github: 'https://github.com/esmoliname',
  githubRepos: 'https://github.com/esmoliname?tab=repositories',
  linkedin: 'https://www.linkedin.com/in/esteban-molina-meza-63b6072b6/',
  instagram: 'https://www.instagram.com/esteban__molina_/',
};

/**
 * 4 verifiable hero metrics rendered in a 4-column desktop / 2x2 mobile strip.
 * @type {Array<{id: string, valueKey: string, labelKey: string}>}
 */
export const HERO_METRICS = [
  { id: 'projects', valueKey: 'hero.metrics.m1Value', labelKey: 'hero.metrics.m1Label' },
  { id: 'certs', valueKey: 'hero.metrics.m2Value', labelKey: 'hero.metrics.m2Label' },
  { id: 'focus', valueKey: 'hero.metrics.m3Value', labelKey: 'hero.metrics.m3Label' },
  { id: 'base', valueKey: 'hero.metrics.m4Value', labelKey: 'hero.metrics.m4Label' },
];

/**
 * 4 service capsules mapped to project filter categories.
 * @type {Array<{id: string, filter: string, dotClass: string, labelKey: string}>}
 */
export const SERVICES = [
  { id: 'fullstack', filter: 'fullstack', dotClass: 'dot-indigo', labelKey: 'hero.services.fullstack' },
  { id: 'ai', filter: 'ai', dotClass: 'dot-violet', labelKey: 'hero.services.ai' },
  { id: 'security', filter: 'security', dotClass: 'dot-emerald', labelKey: 'hero.services.security' },
  { id: 'webxr', filter: 'fullstack', dotClass: 'dot-sky', labelKey: 'hero.services.webxr' },
];

/**
 * 20 physical keys for the interactive 3D mechanical keyboard.
 * `specialtyIndex` maps each key to specialty cards 01-08 (1-indexed).
 * @type {Array<{code: string, name: string, bg: string, fg: string, hotkey: string, icon: string, specialtyIndex: number}>}
 */
export const KEYBOARD_SKILLS = [
  { code: 'JS', name: 'JavaScript', bg: '#f97316', fg: '#ffffff', hotkey: '1', icon: 'text', specialtyIndex: 4 },
  { code: 'TS', name: 'TypeScript', bg: '#0284c7', fg: '#ffffff', hotkey: '2', icon: 'text', specialtyIndex: 4 },
  { code: 'HTML', name: 'HTML5', bg: '#dc2626', fg: '#ffffff', hotkey: '3', icon: 'text', specialtyIndex: 4 },
  { code: 'CSS', name: 'CSS3', bg: '#7c3aed', fg: '#ffffff', hotkey: '4', icon: 'text', specialtyIndex: 4 },
  { code: 'VUE', name: 'Vue 3', bg: '#10b981', fg: '#ffffff', hotkey: '5', icon: 'vue', specialtyIndex: 4 },
  { code: 'REACT', name: 'React', bg: '#18181b', fg: '#38bdf8', hotkey: 'q', icon: 'react', specialtyIndex: 4 },
  { code: 'NEXT', name: 'Next.js', bg: '#111111', fg: '#ffffff', hotkey: 'w', icon: 'next', specialtyIndex: 4 },
  { code: 'TW', name: 'Tailwind CSS', bg: '#06b6d4', fg: '#ffffff', hotkey: 'e', icon: 'tailwind', specialtyIndex: 4 },
  { code: '3JS', name: 'Three.js / WebXR', bg: '#18181b', fg: '#ffffff', hotkey: 'r', icon: 'threejs', specialtyIndex: 4 },
  { code: 'LVL', name: 'Laravel', bg: '#ef4444', fg: '#ffffff', hotkey: 't', icon: 'laravel', specialtyIndex: 5 },
  { code: 'PY', name: 'Python', bg: '#2563eb', fg: '#facc15', hotkey: 'a', icon: 'python', specialtyIndex: 2 },
  { code: 'FAPI', name: 'FastAPI', bg: '#059669', fg: '#ffffff', hotkey: 's', icon: 'fastapi', specialtyIndex: 5 },
  { code: 'AI', name: 'IA & LLMs', bg: '#7c3aed', fg: '#ffffff', hotkey: 'd', icon: 'ai', specialtyIndex: 1 },
  { code: 'SQL', name: 'SQL / PostgreSQL', bg: '#0369a1', fg: '#ffffff', hotkey: 'f', icon: 'sql', specialtyIndex: 6 },
  { code: 'SUPA', name: 'Supabase', bg: '#16a34a', fg: '#ffffff', hotkey: 'g', icon: 'supabase', specialtyIndex: 5 },
  { code: 'GIT', name: 'Git', bg: '#ea580c', fg: '#ffffff', hotkey: 'z', icon: 'git', specialtyIndex: 7 },
  { code: 'GH', name: 'GitHub', bg: '#18181b', fg: '#ffffff', hotkey: 'x', icon: 'github', specialtyIndex: 8 },
  { code: 'DCK', name: 'Docker & Podman', bg: '#2563eb', fg: '#ffffff', hotkey: 'c', icon: 'docker', specialtyIndex: 8 },
  { code: 'LNX', name: 'Linux', bg: '#18181b', fg: '#fcc624', hotkey: 'v', icon: 'linux', specialtyIndex: 8 },
  { code: 'VCL', name: 'Vercel & Cloud', bg: '#111111', fg: '#ffffff', hotkey: 'b', icon: 'vercel', specialtyIndex: 8 },
];

/**
 * 8 technical specialties (cards 01-08) synchronized with the 3D keyboard.
 * @type {Array<{index: number, code: string, titleKey: string, descKey: string, themeAccent: string, themeAccentRgb: string}>}
 */
export const SPECIALTIES = [
  { index: 1, code: '01', titleKey: 'skills.specialties.s1Title', shortKey: 'skills.specialties.s1Short', descKey: 'skills.specialties.s1Desc', themeAccent: '#a855f7', themeAccentRgb: '168, 85, 247' },
  { index: 2, code: '02', titleKey: 'skills.specialties.s2Title', shortKey: 'skills.specialties.s2Short', descKey: 'skills.specialties.s2Desc', themeAccent: '#facc15', themeAccentRgb: '250, 204, 21' },
  { index: 3, code: '03', titleKey: 'skills.specialties.s3Title', shortKey: 'skills.specialties.s3Short', descKey: 'skills.specialties.s3Desc', themeAccent: '#c084fc', themeAccentRgb: '192, 132, 252' },
  { index: 4, code: '04', titleKey: 'skills.specialties.s4Title', shortKey: 'skills.specialties.s4Short', descKey: 'skills.specialties.s4Desc', themeAccent: '#38bdf8', themeAccentRgb: '56, 189, 248' },
  { index: 5, code: '05', titleKey: 'skills.specialties.s5Title', shortKey: 'skills.specialties.s5Short', descKey: 'skills.specialties.s5Desc', themeAccent: '#10b981', themeAccentRgb: '16, 185, 129' },
  { index: 6, code: '06', titleKey: 'skills.specialties.s6Title', shortKey: 'skills.specialties.s6Short', descKey: 'skills.specialties.s6Desc', themeAccent: '#38bdf8', themeAccentRgb: '56, 189, 248' },
  { index: 7, code: '07', titleKey: 'skills.specialties.s7Title', shortKey: 'skills.specialties.s7Short', descKey: 'skills.specialties.s7Desc', themeAccent: '#8b5cf6', themeAccentRgb: '139, 92, 246' },
  { index: 8, code: '08', titleKey: 'skills.specialties.s8Title', shortKey: 'skills.specialties.s8Short', descKey: 'skills.specialties.s8Desc', themeAccent: '#6366f1', themeAccentRgb: '99, 102, 241' },
];

/**
 * Professional experience in reverse chronological order (left column on desktop).
 * @type {Array<{id: string, nodeClass: string, dateKey: string, orgKey: string, titleKey: string, descKey: string}>}
 */
export const EXPERIENCE = [
  {
    id: 'c4a',
    nodeClass: 'node-violet',
    dateKey: 'experience.items.c4aDate',
    orgKey: 'experience.items.c4aOrg',
    titleKey: 'experience.items.c4aTitle',
    descKey: 'experience.items.c4aDesc',
  },
  {
    id: 'freelance',
    nodeClass: 'node-emerald',
    dateKey: 'experience.items.freelanceDate',
    orgKey: 'experience.items.freelanceOrg',
    titleKey: 'experience.items.freelanceTitle',
    descKey: 'experience.items.freelanceDesc',
  },
];

/**
 * Formal education in reverse chronological order (right column on desktop).
 * Pending graduation year for CTP Guatuso remains `null` (rendered via i18n status).
 * @type {Array<{id: string, nodeClass: string, dateKey: string, orgKey: string, titleKey: string, descKey: string, focusKey: string|null, graduationYear: number|null}>}
 */
export const EDUCATION = [
  {
    id: 'utn',
    nodeClass: '',
    dateKey: 'experience.items.utnDate',
    orgKey: 'experience.items.utnOrg',
    titleKey: 'experience.items.utnTitle',
    descKey: 'experience.items.utnDesc',
    focusKey: 'experience.items.utnFocus',
    logoSrc: null,
    logoBadge: 'UTN',
    logoAltKey: 'experience.items.utnLogoAlt',
    graduationYear: null,
  },
  {
    id: 'ctp',
    nodeClass: 'node-sky',
    dateKey: 'experience.items.ctpDate',
    orgKey: 'experience.items.ctpOrg',
    titleKey: 'experience.items.ctpTitle',
    descKey: 'experience.items.ctpDesc',
    focusKey: null,
    logoSrc: null,
    logoBadge: null,
    logoAltKey: null,
    graduationYear: null,
  },
];

/**
 * Languages summary displayed at the bottom of the Education column.
 * `cefrLevel` stays `null` to avoid inventing unverified proficiency grades.
 * @type {Array<{id: string, nameKey: string, levelKey: string, cefrLevel: string|null}>}
 */
export const LANGUAGES = [
  {
    id: 'es',
    nameKey: 'experience.languages.spanishName',
    levelKey: 'experience.languages.spanishLevel',
    cefrLevel: null,
  },
  {
    id: 'en',
    nameKey: 'experience.languages.englishName',
    levelKey: 'experience.languages.englishLevel',
    cefrLevel: null,
  },
];

/**
 * Ecosystem groups for digital credentials and technical training.
 * @type {Array<{id: string, titleKey: string, subtitleKey: string}>}
 */
export const CERTIFICATION_GROUPS = [
  {
    id: 'ai-llms',
    titleKey: 'experience.certGroups.aiTitle',
    subtitleKey: 'experience.certGroups.aiSubtitle',
  },
  {
    id: 'github-cloud',
    titleKey: 'experience.certGroups.githubTitle',
    subtitleKey: 'experience.certGroups.githubSubtitle',
  },
  {
    id: 'data-analytics',
    titleKey: 'experience.certGroups.dataTitle',
    subtitleKey: 'experience.certGroups.dataSubtitle',
  },
];

/**
 * Verified certifications, digital badges, and technical training.
 * `date`, `credentialId`, and `verifyUrl` stay `null` until verified values exist.
 * @type {Array<{id: string, titleKey: string, issuerKey: string, issuerIcon: string, kind: 'certification'|'badge'|'training', category: string, date: string|null, credentialId: string|null, verifyUrl: string|null}>}
 */
export const CERTIFICATIONS = [
  {
    id: 'c1',
    titleKey: 'experience.certs.c1Title',
    issuerKey: 'experience.certs.c1Issuer',
    issuerIcon: 'microsoft-github',
    kind: 'certification',
    category: 'github-cloud',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
  {
    id: 'c2',
    titleKey: 'experience.certs.c2Title',
    issuerKey: 'experience.certs.c2Issuer',
    issuerIcon: 'anthropic',
    kind: 'training',
    category: 'ai-llms',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
  {
    id: 'c3',
    titleKey: 'experience.certs.c3Title',
    issuerKey: 'experience.certs.c3Issuer',
    issuerIcon: 'ibm',
    kind: 'badge',
    category: 'ai-llms',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
  {
    id: 'c4',
    titleKey: 'experience.certs.c4Title',
    issuerKey: 'experience.certs.c4Issuer',
    issuerIcon: 'cisco',
    kind: 'certification',
    category: 'data-analytics',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
  {
    id: 'c5',
    titleKey: 'experience.certs.c5Title',
    issuerKey: 'experience.certs.c5Issuer',
    issuerIcon: 'aws',
    kind: 'training',
    category: 'ai-llms',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
  {
    id: 'c6',
    titleKey: 'experience.certs.c6Title',
    issuerKey: 'experience.certs.c6Issuer',
    issuerIcon: 'daxus',
    kind: 'training',
    category: 'data-analytics',
    date: null,
    credentialId: null,
    verifyUrl: null,
  },
];

/**
 * Optional contact form topics integrated into mailto: subject and body.
 * @type {Array<{value: string, labelKey: string}>}
 */
export const CONTACT_TOPICS = [
  { value: 'web', labelKey: 'contact.topics.web' },
  { value: 'ai', labelKey: 'contact.topics.ai' },
  { value: 'security', labelKey: 'contact.topics.security' },
  { value: 'other', labelKey: 'contact.topics.other' },
];

/**
 * Community impact, workshops, and independent ventures.
 * C4A LABS is intentionally omitted here because it lives in Experience.
 * Copy is distinct from the Projects section.
 * @type {Array<{id: string, badgeKey: string, badgeTone: string, titleKey: string, descKey: string, liveUrl: string|null, repoUrl: string|null}>}
 */
export const IMPACT = [
  {
    id: 'workshops',
    badgeKey: 'ventures.v1Badge',
    badgeTone: 'status-emerald',
    titleKey: 'ventures.v1Title',
    descKey: 'ventures.v1Desc',
    tagKeys: ['ventures.v1TagModality', 'ventures.v1TagFocus'],
    ctaType: 'workshop',
    contactTopic: 'other',
    projectId: null,
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: 'fragans-venture',
    badgeKey: 'ventures.v2Badge',
    badgeTone: 'status-violet',
    titleKey: 'ventures.v2Title',
    descKey: 'ventures.v2Desc',
    tagKeys: [],
    ctaType: 'venture',
    contactTopic: null,
    projectId: 'p6',
    liveUrl: 'https://fragans-jao.vercel.app',
    repoUrl: null,
  },
];

/**
 * 6 production & technical systems.
 * Only verified public URLs are included; pending links & screenshots stay `null`.
 * @type {Array<{id: string, titleKey: string, categoryKey: string, descKey: string, statusKey: string, statusTone: string, themeAccent: string, themeAccentRgb: string, categories: string[], techStack: string[], attributeKeys: string[], repoUrl: string|null, liveUrl: string|null, image: string|null, visualType: string, defaultTopic: string}>}
 */
export const PROJECTS = [
  {
    id: 'p1',
    titleKey: 'projects.p1Title',
    categoryKey: 'projects.p1Category',
    descKey: 'projects.p1Desc',
    statusKey: 'projects.p1Status',
    statusTone: 'status-emerald',
    themeAccent: '#6366f1',
    themeAccentRgb: '99, 102, 241',
    categories: ['fullstack', 'security'],
    techStack: ['Vue 3', 'JavaScript'],
    attributeKeys: ['projects.attrs.zeroTrust', 'projects.attrs.bookingsPdf'],
    repoUrl: 'https://github.com/esmoliname/arkik_productions_web',
    liveUrl: null,
    image: null,
    visualType: 'arkik',
    defaultTopic: 'web',
  },
  {
    id: 'p2',
    titleKey: 'projects.p2Title',
    categoryKey: 'projects.p2Category',
    descKey: 'projects.p2Desc',
    statusKey: 'projects.p2Status',
    statusTone: 'status-indigo',
    themeAccent: '#8b5cf6',
    themeAccentRgb: '139, 92, 246',
    categories: ['ai', 'fullstack'],
    techStack: ['Next.js', 'TypeScript'],
    attributeKeys: ['projects.attrs.b2bMultilingual', 'projects.attrs.liquidGlass'],
    repoUrl: 'https://github.com/esmoliname/vocdata-web',
    liveUrl: null,
    image: null,
    visualType: 'vocdata',
    defaultTopic: 'ai',
  },
  {
    id: 'p3',
    titleKey: 'projects.p3Title',
    categoryKey: 'projects.p3Category',
    descKey: 'projects.p3Desc',
    statusKey: 'projects.p3Status',
    statusTone: 'status-emerald',
    themeAccent: '#38bdf8',
    themeAccentRgb: '56, 189, 248',
    categories: ['ai', 'fullstack'],
    techStack: ['FastAPI', 'Vue 3', 'Three.js', 'Python'],
    attributeKeys: ['projects.attrs.realtime3d', 'projects.attrs.trendAnalytics'],
    repoUrl: 'https://github.com/esmoliname/signal-app',
    liveUrl: null,
    image: null,
    visualType: 'signal',
    defaultTopic: 'ai',
  },
  {
    id: 'p4',
    titleKey: 'projects.p4Title',
    categoryKey: 'projects.p4Category',
    descKey: 'projects.p4Desc',
    statusKey: 'projects.p4Status',
    statusTone: 'status-violet',
    themeAccent: '#10b981',
    themeAccentRgb: '16, 185, 129',
    categories: ['ai', 'fullstack'],
    techStack: ['Next.js', 'Gemini Vision'],
    attributeKeys: ['projects.attrs.agriDiagnostics', 'projects.attrs.earlyResponse'],
    repoUrl: 'https://github.com/esmoliname/Sistema-de-Triaje-Agr-cola',
    liveUrl: null,
    image: null,
    visualType: 'agri',
    defaultTopic: 'ai',
  },
  {
    id: 'p5',
    titleKey: 'projects.p5Title',
    categoryKey: 'projects.p5Category',
    descKey: 'projects.p5Desc',
    statusKey: 'projects.p5Status',
    statusTone: 'status-indigo',
    themeAccent: '#a78bfa',
    themeAccentRgb: '167, 139, 250',
    categories: ['ai', 'security'],
    techStack: ['Python', 'Git'],
    attributeKeys: ['projects.attrs.appsecAudit', 'projects.attrs.gitRollback'],
    repoUrl: 'https://github.com/esmoliname/agente-auditor-seguridad',
    liveUrl: null,
    image: null,
    visualType: 'appsec',
    defaultTopic: 'security',
  },
  {
    id: 'p6',
    titleKey: 'projects.p6Title',
    categoryKey: 'projects.p6Category',
    descKey: 'projects.p6Desc',
    statusKey: 'projects.p6Status',
    statusTone: 'status-emerald',
    themeAccent: '#f59e0b',
    themeAccentRgb: '245, 158, 11',
    categories: ['ai', 'fullstack'],
    techStack: ['Laravel', 'Next.js'],
    attributeKeys: ['projects.attrs.ecommerce', 'projects.attrs.aiWorkflows'],
    repoUrl: null,
    liveUrl: 'https://fragans-jao.vercel.app',
    image: null,
    visualType: 'fragans',
    defaultTopic: 'web',
  },
];

export const SITE_WIDE_CONSTANTS = {
  monogram: 'EM',
  disabledShortcutsWhenOverlay: true,
};
