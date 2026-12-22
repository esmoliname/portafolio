/**
 * src/data/portfolio.js — Fuente única de verdad (Single Source of Truth)
 * Archivo ES nativo, sin dependencias, JSDoc breve.
 * Regla estricta: NO inventes URLs de demos, números de WhatsApp,
 * años de graduación, niveles de inglés, IDs ni enlaces de certificados.
 * Todo dato ausente queda en `null` y el renderizador omite limpiamente
 * botones/enlaces vacíos (en particular, la tarjeta #6 Fragans Jão NO
 * apunta a ?tab=repositories como si fuera su repo propio).
 */

/**
 * SITE_CONFIG — Metadatos del sitio / canonical URL.
 * Usa monograma 'EM' y la carrera exacta del repositorio.
 */
export const SITE_CONFIG = {
  name: 'Esteban Molina Meza',
  monogram: 'EM',
  // Carrera exacta tal como aparece en el repo (honestidad total):
  career: 'Ingeniería en Tecnologías de Información',
  // URL canonical — SIN cambios de framework ni rutas inventadas:
  canonicalUrl: 'https://esmoliname.github.io/portafolio/',
};

/**
 * CONTACT_CONFIG — Configuración de contacto.
 * whatsappNumber: null — SIN número de WhatsApp inventado.
 * formEndpoint: null — SIN endpoint de formulario inventado.
 * Usa timezone y ubicación del repositorio.
 */
export const CONTACT_CONFIG = {
  email: 'esteban.molina.meza@example.com',
  whatsappNumber: null,
  formEndpoint: null,
  timezone: 'CST · UTC-6',
  location: 'Ciudad Quesada, San Carlos, Costa Rica',
  // Enlaces reales ya presentes en el repo — SIN añadir nuevos:
  github: 'https://github.com/esmoliname',
  linkedin: 'https://linkedin.com/in/esmoliname',
  instagram: 'https://instagram.com/esmoliname',
};

/**
 * SPECIALTIES — 8 especialidades tipadas con JSDoc.
 * Cada entrada: key human-readable, descripción breve.
 */
export const SPECIALTIES = [
  { key: 'AI', label: 'Inteligencia Artificial & Agentes' },
  { key: 'ML', label: 'Machine Learning & Visión Artificial' },
  { key: 'GenAI', label: 'IA Generativa & Prompt Engineering' },
  { key: 'FS', label: 'Desarrollo Web Full-Stack' },
  { key: 'API', label: 'Arquitectura de APIs & Backend' },
  { key: 'CS', label: 'Ciencia y Visualización de Datos' },
  { key: 'Sec', label: 'Seguridad Web (Zero-Trust & AppSec)' },
  { key: 'Cloud', label: 'Cloud, Docker & Infraestructura' },
];

/**
 * EXPERIENCE — Registro cronológico de experiencia profesional.
 * Campos opcionales: title, company, date, description, kind: 'job' | 'internship'.
 */
export const EXPERIENCE = [
  {
    title: 'Co-Founder & AI Architect',
    company: 'C4A LABS',
    date: '2026',
    description:
      'Laboratorio tecnológico enfocado en soluciones de IA, automatizaciones, desarrollo de software y capacitación práctica.',
    kind: 'venture',
  },
  {
    title: 'Independent Web & Software Developer',
    company: 'Costa Rica · Remote & On-site',
    date: '2025 – Presente',
    description:
      'Diseño, desarrollo, auditoría de seguridad y despliegue de aplicaciones web full-stack y plataformas de reservas para clientes en Costa Rica.',
    kind: 'freelance',
  },
  {
    title: 'B.S. in Information Technology Engineering',
    company: 'National Technical University (UTN), San Carlos Campus',
    date: '2025 – Presente',
    description:
      'Formación en redes empresariales, cloud computing, desarrollo web full-stack, bases de datos y virtualización.',
    kind: 'education',
  },
];

/**
 * EDUCATION — Formación académica estructurada.
 * Campos opcionales: title, degree, date, credentialId, verifyUrl, kind: 'degree' | 'certification'.
 */
export const EDUCATION = [
  {
    title: 'B.S. in Information Technology Engineering',
    degree: 'Bachelor of Science',
    date: '2025 – Presente',
    institution: 'Universidad Técnica Nacional de Costa Rica (UTN)',
    credentialId: null,
    verifyUrl: null,
    kind: 'degree',
  },
  {
    title: 'Technical Degree in Executive Administration',
    degree: 'Technical Degree',
    date: 'Graduated',
    institution: 'Colegio Técnico Profesional (CTP) Guatuso',
    credentialId: null,
    verifyUrl: null,
    kind: 'certification',
  },
];

/**
 * CERTIFICATIONS — Credenciales con campos opcionales kind, date, credentialId, verifyUrl.
 * Regla estricta: ningun credentialId ni verifyUrl inventados.
 */
export const CERTIFICATIONS = [
  {
    title: 'GH-900: GitHub Foundations',
    issuer: 'Microsoft / Entrenamiento Certero',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'certification',
  },
  {
    title: 'Claude Code Training',
    issuer: 'Anthropic',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'training',
  },
  {
    title: 'AI Campus Connect & IT Fundamentals',
    issuer: 'IBM SkillsBuild / Credly',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'certification',
  },
  {
    title: 'Data Analytics Essentials',
    issuer: 'Cisco NetAcad / MICITT',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'certification',
  },
  {
    title: 'ML Terminology & Process',
    issuer: 'AWS Skill Builder',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'training',
  },
  {
    title: 'Power BI + IA Career Accelerator',
    issuer: 'Daxus Latam',
    date: '2025',
    credentialId: null,
    verifyUrl: null,
    kind: 'certification',
  },
];

/**
 * IMPACT — Iniciativas de mentoría y productos digitales propios.
 * NO repite C4A LABS ni el texto literal de la sección Proyectos.
 * Cada entrada: title, badge, description, links opcionales.
 * NOTA: C4A LABS aparece una sola vez en v1, no duplicado.
 */
export const IMPACT = [
  {
    badge: 'CO-FOUNDER · AI & AUTOMATION',
    title: 'C4A LABS',
    description:
      'Desarrollo de ecosistemas de IA aplicada, automatizaciones empresariales y software a medida junto a Byron Bolaños y Adrián Jiménez.',
    liveUrl: null,
    repoUrl: null,
    themeAccent: null,
    category: 'venture',
  },
  {
    badge: 'SPEAKER & MENTOR',
    title: 'AI & Game Creation Workshops',
    description:
      'Capacitaciones prácticas en la Zona Norte de Costa Rica para emprendedores y estudiantes sobre herramientas generativas y desarrollo interactivo.',
    liveUrl: null,
    repoUrl: null,
    themeAccent: null,
    category: 'workshop',
  },
  {
    badge: 'E-COMMERCE · FOUNDER',
    title: 'Fragans Jão',
    description:
      'Plataforma digital y tienda online de fragancias y relojería desplegada en Vercel con experiencia de catálogo moderna.',
    liveUrl: 'https://fragans-jao.vercel.app',
    repoUrl: null,
    themeAccent: null,
    category: 'ecommerce',
  },
];

/**
 * PROJECTS — Los 6 proyectos con campos separados para renderizado flexible.
 * Cada proyecto usa statusKey (referencia a i18n.p1Status–p6Status),
 * techStack[] y attributes[] para evitar duplicar información en el HTML.
 * repoUrl y liveUrl son opcionales: NULL = omite enlace (renderizador limpio).
 * image es opcional: NULL = muestra visual abstracto en CSS/SVG (Paso 3).
 * category agrupa por filtro: 'todos', 'ai', 'fullstack', 'security'.
 */
export const PROJECTS = [
  {
    id: 'p1',
    statusKey: 'p1Status',
    category: 'fullstack',
    techStack: ['Next.js', 'Gemini Vision'],
    attributes: ['Reservaciones', 'Cotización PDF', 'Zero-Trust'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Sistema de Triaje Agrícola',
    description:
      'Plataforma web oficial con reservaciones, cotización dinámica, exportación PDF y seguridad Zero-Trust.',
  },
  {
    id: 'p2',
    statusKey: 'p2Status',
    category: 'ai',
    techStack: ['Liquid Glass', 'IA multilingüe'],
    attributes: ['B2B', 'Análisis de datos'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Agente Auditor de Seguridad',
    description:
      'Plataforma B2B multilingüe de datos e inteligencia artificial con diseño Liquid Glass.',
  },
  {
    id: 'p3',
    statusKey: 'p3Status',
    category: 'fullstack',
    techStack: ['Full-stack', 'Tendencias en tiempo real', 'Visualización 3D'],
    attributes: ['Análisis', 'SQL optimizado', 'Power BI'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Sistema de Visualización de Tendencias',
    description:
      'Plataforma full-stack de agregación y análisis de tendencias en tiempo real con visualización 3D interactiva.',
  },
  {
    id: 'p4',
    statusKey: 'p4Status',
    category: 'ai',
    techStack: ['Computer Vision', 'Visión artificial'],
    attributes: ['Diagnóstico fitopatológico', 'Banano y piña'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Agente Auditoría Agrícola',
    description:
      'Diagnóstico fitopatológico asistido por visión artificial para cultivos de banano y piña.',
  },
  {
    id: 'p5',
    statusKey: 'p5Status',
    category: 'security',
    techStack: ['AppSec', 'Git rollback', 'OWASP'],
    attributes: ['Auditoría automatizada', 'Hardening'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Agente Auditor de Seguridad',
    description:
      'Framework autónomo de auditoría y remediación de vulnerabilidades web con rollback en Git.',
  },
  {
    id: 'p6',
    statusKey: 'p6Status',
    category: 'ecommerce',
    techStack: ['Laravel', 'Autónomos con IA', 'Fragans Jão'],
    attributes: ['Tienda online', 'Catálogo de fragancias', 'Workshops emprendedores'],
    repoUrl: null,
    liveUrl: null,
    image: null,
    themeAccent: null,
    title: 'Fragans Jão',
    description:
      'Tienda online de fragancias (Fragans Jão), sistemas Laravel y flujos autónomos con IA + talleres prácticos para emprendedores.',
  },
];

/**
 * SITE_WIDE_CONSTANTS — Tokens y configuraciones globales.
 * Usados por los módulos UI para consistencia visual y de comportamiento.
 */
export const SITE_WIDE_CONSTANTS = {
  // Monograma y shortcuts de teclado
  monogram: 'EM',
  // Atajos deshabilitados cuando abierto un overlay
  disabledShortcutsWhenOverlay: true,
  // Audio 3D
  audio: {
    enabled: true,
    context: null, // Inicializado en src/keyboard3d.js
  },
  // Motion respect
  respectsReducedMotion: false, // Se lee de prefers-reduced-motion en main.js
};