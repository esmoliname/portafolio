/**
 * src/i18n.js — Internationalization (ES / EN) single source of truth.
 * Every leaf value inside TRANSLATIONS.es and TRANSLATIONS.en is a plain non-empty string.
 * Validated with validateI18nParity().
 */

export const STORAGE_KEY = 'em_portfolio_lang';

export const TRANSLATIONS = {
  es: {
    metaTitle: 'Esteban Molina Meza — Arquitecto Full-Stack y Agentes de IA',
    nav: {
      ariaLabel: 'Navegación principal',
      about: 'Sobre mí',
      skills: 'Habilidades',
      experience: 'Trayectoria',
      ventures: 'Impacto',
      projects: 'Proyectos',
      contact: 'Contacto',
      githubAria: 'Perfil de GitHub de Esteban Molina',
      cmdAria: 'Abrir paleta de comandos rápida',
      soundOnAria: 'Silenciar efectos de sonido',
      soundOffAria: 'Activar efectos de sonido',
      soundOnTitle: 'Sonido activo',
      soundOffTitle: 'Sonido silenciado',
      railAria: 'Navegación lateral por secciones',
      langAria: 'Cambiar idioma',
    },
    hero: {
      status: 'Disponible para proyectos · Ciudad Quesada, Costa Rica · Remoto',
      bio: 'Diseño y construyo software Full-Stack, agentes de IA y automatizaciones de extremo a extremo para pymes, startups y equipos técnicos. Estudiante de Ingeniería en Tecnologías de Información en la UTN.',
      ctaProjects: 'Ver proyectos',
      ctaContact: 'Contactar',
      ctaMoreAbout: 'Más sobre mí',
      aboutModalTitle: 'Sobre Esteban Molina Meza',
      institution: 'Universidad Técnica Nacional de Costa Rica (UTN)',
      metrics: {
        m1Value: '6',
        m1Label: 'Sistemas desarrollados',
        m2Value: '6',
        m2Label: 'Certificaciones y cursos',
        m3Value: 'Full-Stack · IA',
        m3Label: 'Arquitectura y AppSec',
        m4Value: 'UTN',
        m4Label: 'San Carlos · Remoto',
      },
      letterP1:
        '¡Hola! Soy Esteban, estudiante de ingeniería y desarrollador enfocado en construir software confiable con impacto tangible. Desde muy joven me apasiona resolver problemas complejos de forma creativa y aplicar el código para mejorar procesos reales.',
      letterP2:
        'Trabajo en la intersección entre desarrollo Full-Stack, Inteligencia Artificial aplicada y seguridad web. Mi enfoque combina arquitectura limpia, automatización responsable y entregas iterativas que generen valor medible.',
      servicesLabel: 'Servicios · Qué ofrezco',
      services: {
        fullstack: 'Desarrollo Web Full-Stack',
        ai: 'Agentes de IA y Automatizaciones',
        security: 'Auditoría de Seguridad Zero-Trust',
        webxr: 'Experiencias 3D y WebXR',
      },
      connectLabel: 'Conecta conmigo',
      emailBtn: 'Copiar correo',
      emailCopied: 'Correo copiado',
      avatarAria: 'Ampliar fotografía de Esteban Molina Meza',
    },
    modal: {
      closeAria: 'Cerrar ventana',
      role: 'ARQUITECTO FULL-STACK Y AGENTES DE IA',
      location: 'CIUDAD QUESADA, COSTA RICA · UTN',
      zoomHint: 'Haz clic en la imagen para ampliar',
      objectiveLabel: 'Objetivo y enfoque',
      stackLabel: 'Stack técnico',
      attributesLabel: 'Arquitectura y capacidades',
      controlsHint: '× Acción · ○ Cerrar · △ Idioma · □ Audio',
    },
    skills: {
      eyebrow: 'STACK INTERACTIVO 3D',
      title: 'Habilidades Técnicas',
      desktopHint: 'Explora con el cursor, haz clic, usa las flechas o tu teclado físico (1-5, Q-T, A-G, Z-B)',
      touchHint: 'Toca cualquier tecla 3D para explorar el stack técnico',
      stageAria: 'Teclado mecánico 3D interactivo de habilidades técnicas',
      hudDefaultBadge: 'JS',
      hudDefaultName: 'JavaScript',
      hudDefaultDesc: 'Lógica interactiva y aplicaciones web modernas.',
      soundOnAria: 'Silenciar sonido del teclado mecánico',
      soundOffAria: 'Activar sonido del teclado mecánico',
      soundOnLabel: 'Audio activo',
      soundOffLabel: 'Silenciado',
      hotkeyPrefix: 'Tecla',
      keyLabels: {
        AI: 'IA',
      },
      keyDescriptions: {
        JS: 'Lógica interactiva y aplicaciones web modernas.',
        TS: 'Tipado estático escalable para interfaces robustas.',
        HTML: 'Arquitectura semántica, accesible y optimizada para buscadores.',
        CSS: 'Sistemas visuales translúcidos, diseño adaptable y animaciones fluidas.',
        VUE: 'Interfaces reactivas y visualización de datos en tiempo real.',
        REACT: 'Arquitectura modular y aplicaciones web de alto rendimiento.',
        NEXT: 'Aplicaciones Full-Stack, renderizado en servidor y despliegue moderno.',
        TW: 'Estilizado utilitario rápido y consistente.',
        '3JS': 'Escenas 3D interactivas y recorridos virtuales en navegador.',
        LVL: 'Comercio electrónico y servicios backend estructurados en PHP 8.3.',
        PY: 'Automatización, visión artificial y servicios backend.',
        FAPI: 'APIs REST asíncronas de baja latencia y validación estricta.',
        AI: 'Integración con Gemini API, agentes autónomos y modelos locales.',
        SQL: 'Modelado relacional con PostgreSQL, MySQL y SQLite.',
        SUPA: 'Autenticación, bases de datos en la nube y almacenamiento.',
        GIT: 'Control de versiones, auditoría de cambios y flujos limpios.',
        GH: 'Integración continua, GitHub Actions y despliegue automatizado.',
        DCK: 'Contenedores aislados y entornos reproducibles.',
        LNX: 'Administración de servidores, redes y automatización en consola.',
        VCL: 'Despliegue en producción en Vercel, Render y Hostinger.',
      },
      specialties: {
        s1Title: 'Inteligencia Artificial y Agentes',
        s1Short: 'Multiagente · MCP · RAG',
        s1Desc: 'Orquestación multiagente, servidores MCP, RAG y flujos autónomos con modelos de lenguaje.',
        s2Title: 'Aprendizaje Automático y Visión Artificial',
        s2Short: 'Gemini Vision · Python · ML',
        s2Desc: 'Diagnóstico visual con Gemini Vision, flujos en Python y modelos aplicados.',
        s3Title: 'IA Generativa e Ingeniería de Prompts',
        s3Short: 'Prompts · JSON tipado · LLMs',
        s3Desc: 'Instrucciones estructuradas, salidas JSON tipadas y sistemas generativos en producción.',
        s4Title: 'Desarrollo Web Full-Stack',
        s4Short: 'Next.js · React · Vue 3 · Laravel',
        s4Desc: 'Interfaces y aplicaciones escalables con Next.js, React, Vue 3, TypeScript y Laravel.',
        s5Title: 'Arquitectura de APIs y Backend',
        s5Short: 'FastAPI · Node.js · PostgreSQL',
        s5Desc: 'Servicios REST asíncronos con FastAPI, Node.js, PostgreSQL y Supabase.',
        s6Title: 'Ciencia y Visualización de Datos',
        s6Short: 'SQL · Power BI · Analítica IA',
        s6Desc: 'Modelado analítico, consultas SQL optimizadas y tableros en Power BI con IA.',
        s7Title: 'Seguridad Web (Zero-Trust y AppSec)',
        s7Short: 'OWASP · Zero-Trust · AppSec',
        s7Desc: 'Auditoría automatizada, endurecimiento OWASP, control de acceso y reversión segura.',
        s8Title: 'Nube, Docker e Infraestructura',
        s8Short: 'Docker · Podman · Linux · CI/CD',
        s8Desc: 'Contenedores Docker y Podman, Linux, integración continua con GitHub Actions y despliegue en la nube.',
      },
    },
    experience: {
      eyebrow: 'TRAYECTORIA',
      heading: 'Trayectoria, Educación y Certificaciones',
      subheading: 'Formación universitaria en ingeniería, experiencia práctica en producción y credenciales técnicas.',
      experienceColumn: 'Experiencia',
      educationColumn: 'Educación',
      legend: {
        ariaLabel: 'Leyenda de la línea de tiempo',
        currentRole: 'Rol actual',
        independent: 'Independiente',
        university: 'Universidad',
        technical: 'Formación técnica',
      },
      certsTitle: 'Certificaciones y formación técnica',
      certsSummary: '6 credenciales verificables en LinkedIn',
      certsLinkedinCta: 'Ver en LinkedIn ↗',
      certsFiltersAria: 'Filtrar credenciales por tipo',
      certFilters: {
        all: 'Todas',
        certification: 'Certificaciones',
        badge: 'Insignias',
        training: 'Capacitaciones',
      },
      certGroups: {
        aiTitle: 'IA y LLMs',
        aiSubtitle: 'Modelos generativos, agentes de código y fundamentos de IA aplicada',
        githubTitle: 'GitHub y Cloud',
        githubSubtitle: 'Control de versiones, flujos colaborativos y automatización en la nube',
        dataTitle: 'Datos y Analítica',
        dataSubtitle: 'Análisis exploratorio, inteligencia de negocios y visualización',
      },
      certKindCertification: 'Certificación',
      certKindBadge: 'Insignia',
      certKindTraining: 'Capacitación',
      certIdLabel: 'ID de credencial',
      certVerifyLabel: 'Verificar ↗',
      languagesTitle: 'Idiomas',
      languages: {
        spanishName: 'Español',
        spanishLevel: 'Nativo',
        englishName: 'Inglés',
        englishLevel: 'En formación continua · UTN / EduTech',
      },
      items: {
        c4aDate: '2026',
        c4aOrg: 'C4A LABS',
        c4aTitle: 'Co-fundador y Arquitecto de IA',
        c4aDesc:
          'Laboratorio tecnológico enfocado en ecosistemas de inteligencia artificial aplicada, automatización empresarial, software a medida y capacitación práctica.',
        freelanceDate: '2025 – Presente',
        freelanceOrg: 'Costa Rica · Remoto y Presencial',
        freelanceTitle: 'Desarrollador Web y Software Independiente',
        freelanceDesc:
          'Diseño, desarrollo, auditoría de seguridad y despliegue de aplicaciones web Full-Stack y plataformas de reservas para clientes en Costa Rica.',
        utnDate: '2025 – Presente',
        utnOrg: 'Universidad Técnica Nacional (UTN), Sede San Carlos',
        utnTitle: 'Ingeniería en Tecnologías de Información',
        utnDesc:
          'Formación en redes empresariales, computación en la nube, desarrollo web Full-Stack, bases de datos y virtualización.',
        utnFocus: 'Enfoque en arquitectura web, agentes de IA, bases de datos y seguridad aplicada.',
        utnLogoAlt: 'Emblema de la Universidad Técnica Nacional (UTN)',
        ctpDate: 'Graduado',
        ctpOrg: 'Colegio Técnico Profesional (CTP) Guatuso',
        ctpTitle: 'Técnico Medio en Secretariado Ejecutivo',
        ctpDesc: 'Gestión administrativa, comunicación ejecutiva y organización corporativa.',
      },
      certs: {
        c1Title: 'GH-900: GitHub Foundations',
        c1Issuer: 'Microsoft · Entrenamiento Certero',
        c2Title: 'Claude Code Training',
        c2Issuer: 'Anthropic',
        c3Title: 'AI Campus Connect & IT Fundamentals',
        c3Issuer: 'IBM SkillsBuild · Credly',
        c4Title: 'Data Analytics Essentials',
        c4Issuer: 'Cisco NetAcad · MICITT',
        c5Title: 'ML Terminology & Process',
        c5Issuer: 'AWS Skill Builder',
        c6Title: 'Power BI + IA Career Accelerator',
        c6Issuer: 'Daxus Latam',
      },
    },
    ventures: {
      eyebrow: 'COMUNIDAD Y EMPRENDIMIENTO',
      heading: 'Impacto, Talleres y Emprendimiento',
      subheading: 'Formación técnica en comunidad e iniciativas digitales independientes.',
      v1Badge: 'PONENTE Y MENTOR',
      v1Title: 'Talleres de IA y Creación de Videojuegos',
      v1Desc:
        'Sesiones presenciales y prácticas en la Zona Norte de Costa Rica donde acompaño a emprendedores y estudiantes a adoptar herramientas de IA generativa y prototipado interactivo.',
      v1TagModality: 'Presencial · Zona Norte',
      v1TagFocus: 'Enfoque práctico',
      v1Cta: 'Coordinar taller o charla →',
      v1InquireTemplate:
        'Hola Esteban, me interesa coordinar un taller práctico o charla sobre IA generativa o creación interactiva para nuestro equipo o institución.',
      v1InquireToastTitle: 'Consulta de taller lista',
      v1InquireToastSubtitle: 'Mensaje prellenado para coordinar taller o charla',
      v2Badge: 'COMERCIO ELECTRÓNICO · FUNDADOR',
      v2Title: 'Fragans Jão',
      v2Desc:
        'Emprendimiento propio enfocado en identidad de marca, posicionamiento digital y experiencia comercial en Costa Rica.',
      visitSite: 'Visitar tienda ↗',
      viewCase: 'Ver ficha técnica ↓',
    },
    projects: {
      eyebrow: 'TRABAJO SELECCIONADO',
      heading: 'Proyectos y Sistemas en Producción',
      subheading: 'Plataformas reales, agentes autónomos y productos digitales diseñados de extremo a extremo.',
      filtersAria: 'Filtros de proyectos',
      viewSwitcherAria: 'Cambiar vista de proyectos',
      viewShowcase: 'Vitrina',
      viewGrid: 'Cuadrícula',
      showcaseAria: 'Vitrina destacada de proyectos',
      showcasePrevAria: 'Proyecto anterior',
      showcaseNextAria: 'Proyecto siguiente',
      showcaseStripAria: 'Selector de proyectos en vitrina',
      viewCaseBtn: 'Ver caso',
      filters: {
        all: 'Todos',
        ai: 'IA y Agentes',
        fullstack: 'Full-Stack y 3D',
        security: 'Seguridad',
      },
      p1Title: 'Arkik Productions',
      p1Category: 'Plataforma web',
      p1Status: 'En producción',
      p1Desc:
        'Plataforma web oficial con reservas en línea, cotizador dinámico, exportación de presupuestos en PDF y controles Zero-Trust.',
      p2Title: 'Vocdata.ai',
      p2Category: 'Plataforma de IA',
      p2Status: 'Activo',
      p2Desc:
        'Plataforma B2B multilingüe de datos e inteligencia artificial diseñada con estética de vidrio líquido y foco en claridad ejecutiva.',
      p3Title: 'Signal Intelligence',
      p3Category: 'Analítica 3D',
      p3Status: 'Desplegado',
      p3Desc:
        'Sistema Full-Stack de agregación y análisis de tendencias en tiempo real acompañado de visualización 3D interactiva.',
      p4Title: 'Sistema de Triaje Agrícola',
      p4Category: 'Visión artificial',
      p4Status: 'Activo',
      p4Desc:
        'Diagnóstico fitopatológico asistido por visión por computadora para cultivos de banano y piña orientado a respuesta temprana.',
      p5Title: 'Agente Auditor de Seguridad',
      p5Category: 'AppSec',
      p5Status: 'Activo',
      p5Desc:
        'Marco autónomo de auditoría y remediación de vulnerabilidades web con validación controlada y reversión segura en Git.',
      p6Title: 'Fragans Jão',
      p6Category: 'Tienda en línea',
      p6Status: 'En producción',
      p6Desc:
        'Tienda en línea de fragancias y relojería construida con backend en Laravel, interfaz en Next.js y flujos operativos asistidos por IA.',
      attrs: {
        zeroTrust: 'Zero-Trust',
        bookingsPdf: 'Reservas y PDF',
        b2bMultilingual: 'B2B multilingüe',
        liquidGlass: 'Interfaz cristalina',
        realtime3d: 'Tiempo real 3D',
        trendAnalytics: 'Analítica de señales',
        agriDiagnostics: 'Triaje agrícola',
        earlyResponse: 'Respuesta temprana',
        appsecAudit: 'Auditoría OWASP',
        gitRollback: 'Reversión en Git',
        ecommerce: 'Comercio electrónico',
        aiWorkflows: 'Flujos con IA',
      },
      githubLink: 'GitHub ↗',
      liveLink: 'Ver sitio ↗',
      inquireBtn: 'Consultar similar →',
      exploreGithub: 'Explorar repositorios en GitHub ↗',
      inquireTemplate:
        'Hola Esteban, vi el proyecto "{project}" en tu portafolio y me interesa conversar sobre una solución similar para mi equipo o negocio.',
      inquireToastTitle: 'Consulta lista',
      inquireToastSubtitle: 'Mensaje prellenado sobre {project}',
      previewAlt: 'Vista previa del proyecto {project}',
    },
    contact: {
      eyebrow: 'CONTACTO DIRECTO',
      title: 'Trabajemos Juntos',
      subheading: 'Cuéntame el objetivo técnico o comercial de tu proyecto y coordinamos el siguiente paso.',
      infoTitle: 'Disponibilidad y Contacto Directo',
      locationLabel: 'Ubicación',
      locationValue: 'Ciudad Quesada, San Carlos, Costa Rica',
      timezoneLabel: 'Zona horaria',
      responseLabel: 'Tiempo de respuesta',
      responseValue: 'Respuesta habitual < 24 h',
      directEmailLabel: 'Correo directo',
      copyDirectEmail: 'Copiar',
      copiedDirectEmail: 'Copiado',
      profilesLabel: 'Perfiles verificados',
      nameLabel: 'Nombre o empresa',
      namePlaceholder: 'Tu nombre o empresa',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'nombre@empresa.com',
      topicLabel: '¿Sobre qué te gustaría conversar?',
      topicPlaceholder: 'Seleccionar un tema (opcional)',
      topics: {
        web: 'Desarrollo web o sistema',
        ai: 'Agente de IA o automatización',
        security: 'Auditoría de seguridad',
        other: 'Colaboración u otra consulta',
      },
      mailtoTopicPrefix: 'Tema',
      mailtoSubjectWithTopic: '[{topic}] Consulta de portafolio — {name}',
      messageLabel: 'Tu mensaje',
      messagePlaceholder: 'Cuéntame sobre tu proyecto, arquitectura o necesidad...',
      submitBtn: 'Enviar mensaje →',
      sendingBtn: 'Preparando correo...',
      sentBtn: 'Mensaje listo ✓',
      validationError: 'Completa los campos marcados e ingresa un correo electrónico válido.',
      statusMailto: 'Gracias, {name}. Se abrió tu cliente de correo con el mensaje listo para enviar.',
      statusSent: 'Gracias, {name}. Tu mensaje fue enviado correctamente.',
      statusError: 'No se pudo enviar en este momento. Puedes escribir directamente al correo indicado.',
      mailtoSubject: 'Consulta de portafolio — {name}',
      toastMailtoTitle: 'Cliente de correo abierto',
      toastMailtoSubtitle: 'Si no se abrió automáticamente, copia el correo directo.',
      toastSentTitle: 'Mensaje enviado',
      toastSentSubtitle: 'Te responderé en menos de 24 horas.',
    },
    footer: {
      copyright:
        '© 2026 Esteban Molina Meza · CST · UTC-6 · Estudiante de Ingeniería en TI · Especialista en IA',
      backToTop: 'Volver arriba ↑',
    },
    palette: {
      ariaLabel: 'Paleta de comandos rápida',
      placeholder: 'Escribe un comando, sección o proyecto...',
      empty: 'No se encontraron acciones para tu búsqueda.',
      escHint: '○ Cerrar · △ Idioma · □ Audio',
      navHint: '↑↓ Navegar · × Seleccionar',
      groupSections: 'Navegación',
      groupActions: 'Acciones rápidas',
      groupProjects: 'Consultar un proyecto',
      gotoAbout: 'Ir a Sobre mí',
      gotoSkills: 'Ir a Habilidades y Teclado 3D',
      gotoExperience: 'Ir a Trayectoria y Certificaciones',
      gotoVentures: 'Ir a Impacto y Talleres',
      gotoProjects: 'Ir a Proyectos',
      gotoContact: 'Ir a Contacto',
      openAboutStory: 'Más sobre mí',
      switchToEn: 'Cambiar idioma a Inglés (EN)',
      switchToEs: 'Cambiar idioma a Español (ES)',
      toggleAudioOn: 'Activar sonido del teclado 3D',
      toggleAudioOff: 'Silenciar sonido del teclado 3D',
      copyEmail: 'Copiar correo electrónico',
      openGithub: 'Abrir perfil de GitHub',
      openLinkedin: 'Abrir perfil de LinkedIn',
      inquirePrefix: 'Consultar:',
    },
    toast: {
      emailCopiedTitle: 'Correo copiado',
      emailCopiedSubtitle: 'estebanmeza30259365@gmail.com',
      audioEnabledTitle: 'Sonido global activado',
      audioMutedTitle: 'Sonido global silenciado',
      langChangedTitle: 'Idioma actualizado',
      langChangedSubtitle: 'Interfaz cambiada a Español',
      gamepadConnectedTitle: 'Mando conectado',
      gamepadConnectedSubtitle: 'Usa D-pad o stick para navegar · × confirmar · ○ cerrar',
      gamepadDisconnectedTitle: 'Mando desconectado',
      gamepadDisconnectedSubtitle: 'Navegación táctil, ratón y teclado activa',
    },
  },

  en: {
    metaTitle: 'Esteban Molina Meza — Full-Stack & AI Agent Architect',
    nav: {
      ariaLabel: 'Main navigation',
      about: 'About',
      skills: 'Skills',
      experience: 'Experience',
      ventures: 'Impact',
      projects: 'Projects',
      contact: 'Contact',
      githubAria: 'Esteban Molina GitHub profile',
      cmdAria: 'Open quick command palette',
      soundOnAria: 'Mute interface sound effects',
      soundOffAria: 'Enable interface sound effects',
      soundOnTitle: 'Audio on',
      soundOffTitle: 'Audio muted',
      railAria: 'Side section navigation',
      langAria: 'Switch language',
    },
    hero: {
      status: 'Available for projects · Ciudad Quesada, Costa Rica · Remote',
      bio: 'I design and ship Full-Stack software, AI agents, and end-to-end automations for SMBs, startups, and engineering teams. Information Technology Engineering student at UTN.',
      ctaProjects: 'View projects',
      ctaContact: 'Contact',
      ctaMoreAbout: 'More about me',
      aboutModalTitle: 'About Esteban Molina Meza',
      institution: 'National Technical University of Costa Rica (UTN)',
      metrics: {
        m1Value: '6',
        m1Label: 'Systems built',
        m2Value: '6',
        m2Label: 'Certifications & courses',
        m3Value: 'Full-Stack · AI',
        m3Label: 'Architecture & AppSec',
        m4Value: 'UTN',
        m4Label: 'San Carlos · Remote',
      },
      letterP1:
        'Hi! I am Esteban, an engineering student and developer focused on building reliable software with measurable impact. Creative problem-solving has driven me from an early age, and today I apply engineering rigor to improve real workflows.',
      letterP2:
        'I work at the intersection of Full-Stack engineering, applied Artificial Intelligence, and web security. My approach combines clean architecture, responsible automation, and iterative delivery built for production.',
      servicesLabel: 'Services · What I Offer',
      services: {
        fullstack: 'Full-Stack Web Development',
        ai: 'AI Agents & Automations',
        security: 'Zero-Trust Security Audits',
        webxr: '3D & WebXR Experiences',
      },
      connectLabel: 'Connect with me',
      emailBtn: 'Copy email',
      emailCopied: 'Email copied',
      avatarAria: 'Enlarge photo of Esteban Molina Meza',
    },
    modal: {
      closeAria: 'Close dialog',
      role: 'FULL-STACK & AI AGENT ARCHITECT',
      location: 'CIUDAD QUESADA, COSTA RICA · UTN',
      zoomHint: 'Click image to toggle zoom',
      objectiveLabel: 'Objective & approach',
      stackLabel: 'Tech stack',
      attributesLabel: 'Architecture & capabilities',
      controlsHint: '× Action · ○ Close · △ Language · □ Audio',
    },
    skills: {
      eyebrow: 'INTERACTIVE 3D STACK',
      title: 'Technical Skills',
      desktopHint: 'Explore with your cursor, click keys, use arrow keys, or press physical keys (1-5, Q-T, A-G, Z-B)',
      touchHint: 'Tap any 3D keycap to inspect the technical stack',
      stageAria: 'Interactive 3D mechanical keyboard showcasing technical skills',
      hudDefaultBadge: 'JS',
      hudDefaultName: 'JavaScript',
      hudDefaultDesc: 'Interactive logic and modern web applications.',
      soundOnAria: 'Mute mechanical keyboard sound',
      soundOffAria: 'Enable mechanical keyboard sound',
      soundOnLabel: 'Audio on',
      soundOffLabel: 'Muted',
      hotkeyPrefix: 'Key',
      keyLabels: {
        AI: 'AI',
      },
      keyDescriptions: {
        JS: 'Interactive logic and modern web applications.',
        TS: 'Scalable static typing for resilient interfaces.',
        HTML: 'Semantic, accessible, and search-optimized architecture.',
        CSS: 'Translucent design systems, responsive layouts, and fluid motion.',
        VUE: 'Reactive interfaces and real-time data visualization.',
        REACT: 'Modular architecture and high-performance web applications.',
        NEXT: 'Full-Stack applications, server rendering, and modern deployments.',
        TW: 'Fast, consistent utility-first styling.',
        '3JS': 'Interactive 3D scenes and browser-based virtual experiences.',
        LVL: 'E-commerce platforms and structured PHP 8.3 backends.',
        PY: 'Automation, computer vision, and backend services.',
        FAPI: 'Low-latency async REST APIs with strict schema validation.',
        AI: 'Gemini API integration, autonomous agents, and local LLMs.',
        SQL: 'Relational modeling with PostgreSQL, MySQL, and SQLite.',
        SUPA: 'Authentication, cloud databases, and object storage.',
        GIT: 'Version control, change auditing, and clean delivery workflows.',
        GH: 'Continuous integration, GitHub Actions, and automated releases.',
        DCK: 'Isolated containers and reproducible runtime environments.',
        LNX: 'Server administration, networking, and shell automation.',
        VCL: 'Production deployments on Vercel, Render, and Hostinger.',
      },
      specialties: {
        s1Title: 'Artificial Intelligence & Agents',
        s1Short: 'Multi-agent · MCP · RAG',
        s1Desc: 'Multi-agent orchestration, MCP servers, RAG, and autonomous LLM workflows.',
        s2Title: 'Machine Learning & Computer Vision',
        s2Short: 'Gemini Vision · Python · ML',
        s2Desc: 'Visual diagnostics with Gemini Vision, Python pipelines, and applied ML models.',
        s3Title: 'Generative AI & Prompt Engineering',
        s3Short: 'Prompts · Typed JSON · LLMs',
        s3Desc: 'Structured prompts, typed JSON outputs, and production generative systems.',
        s4Title: 'Full-Stack Web Development',
        s4Short: 'Next.js · React · Vue 3 · Laravel',
        s4Desc: 'Scalable interfaces and applications with Next.js, React, Vue 3, TypeScript, and Laravel.',
        s5Title: 'API & Backend Architecture',
        s5Short: 'FastAPI · Node.js · PostgreSQL',
        s5Desc: 'Low-latency async REST services with FastAPI, Node.js, PostgreSQL, and Supabase.',
        s6Title: 'Data Science & Visualization',
        s6Short: 'SQL · Power BI · AI Analytics',
        s6Desc: 'Analytical modeling, tuned SQL queries, and Power BI + AI executive dashboards.',
        s7Title: 'Web Security (Zero-Trust & AppSec)',
        s7Short: 'OWASP · Zero-Trust · AppSec',
        s7Desc: 'Automated vulnerability audits, OWASP hardening, access control, and safe rollbacks.',
        s8Title: 'Cloud, Docker & Infrastructure',
        s8Short: 'Docker · Podman · Linux · CI/CD',
        s8Desc: 'Reproducible Docker & Podman containers, Linux, GitHub Actions CI/CD, and cloud deployments.',
      },
    },
    experience: {
      eyebrow: 'BACKGROUND',
      heading: 'Experience, Education & Certifications',
      subheading: 'University engineering track, hands-on production delivery, and verified technical credentials.',
      experienceColumn: 'Experience',
      educationColumn: 'Education',
      legend: {
        ariaLabel: 'Timeline color legend',
        currentRole: 'Current role',
        independent: 'Independent',
        university: 'University',
        technical: 'Technical education',
      },
      certsTitle: 'Certifications & technical training',
      certsSummary: '6 verifiable credentials on LinkedIn',
      certsLinkedinCta: 'View on LinkedIn ↗',
      certsFiltersAria: 'Filter credentials by type',
      certFilters: {
        all: 'All',
        certification: 'Certifications',
        badge: 'Badges',
        training: 'Training',
      },
      certGroups: {
        aiTitle: 'AI & LLMs',
        aiSubtitle: 'Generative models, coding agents, and applied AI foundations',
        githubTitle: 'GitHub & Cloud',
        githubSubtitle: 'Version control, collaborative workflows, and cloud automation',
        dataTitle: 'Data & Analytics',
        dataSubtitle: 'Exploratory analysis, business intelligence, and visualization',
      },
      certKindCertification: 'Certification',
      certKindBadge: 'Badge',
      certKindTraining: 'Training',
      certIdLabel: 'Credential ID',
      certVerifyLabel: 'Verify ↗',
      languagesTitle: 'Languages',
      languages: {
        spanishName: 'Spanish',
        spanishLevel: 'Native',
        englishName: 'English',
        englishLevel: 'Ongoing technical training · UTN / EduTech',
      },
      items: {
        c4aDate: '2026',
        c4aOrg: 'C4A LABS',
        c4aTitle: 'Co-Founder & AI Architect',
        c4aDesc:
          'Technology lab focused on applied artificial intelligence ecosystems, business automation, custom software delivery, and practical training.',
        freelanceDate: '2025 – Present',
        freelanceOrg: 'Costa Rica · Remote & On-site',
        freelanceTitle: 'Independent Web & Software Developer',
        freelanceDesc:
          'Design, development, security auditing, and deployment of Full-Stack web apps and booking platforms for clients in Costa Rica.',
        utnDate: '2025 – Present',
        utnOrg: 'National Technical University (UTN), San Carlos Campus',
        utnTitle: 'Information Technology Engineering',
        utnDesc:
          'Coursework spanning enterprise networking, cloud computing, Full-Stack web engineering, databases, and virtualization.',
        utnFocus: 'Focus on web architecture, AI agents, databases, and applied security.',
        utnLogoAlt: 'National Technical University (UTN) emblem',
        ctpDate: 'Graduated',
        ctpOrg: 'Colegio Técnico Profesional (CTP) Guatuso',
        ctpTitle: 'Technical Degree in Executive Administration',
        ctpDesc: 'Administrative operations, executive communication, and corporate organization.',
      },
      certs: {
        c1Title: 'GH-900: GitHub Foundations',
        c1Issuer: 'Microsoft · Entrenamiento Certero',
        c2Title: 'Claude Code Training',
        c2Issuer: 'Anthropic',
        c3Title: 'AI Campus Connect & IT Fundamentals',
        c3Issuer: 'IBM SkillsBuild · Credly',
        c4Title: 'Data Analytics Essentials',
        c4Issuer: 'Cisco NetAcad · MICITT',
        c5Title: 'ML Terminology & Process',
        c5Issuer: 'AWS Skill Builder',
        c6Title: 'Power BI + AI Career Accelerator',
        c6Issuer: 'Daxus Latam',
      },
    },
    ventures: {
      eyebrow: 'COMMUNITY & VENTURES',
      heading: 'Impact, Workshops & Ventures',
      subheading: 'Hands-on community education and independent digital products.',
      v1Badge: 'SPEAKER & MENTOR',
      v1Title: 'AI & Game Creation Workshops',
      v1Desc:
        'In-person hands-on workshops across Northern Costa Rica guiding entrepreneurs and students through generative AI workflows and interactive prototyping.',
      v1TagModality: 'In-person · Northern Zone',
      v1TagFocus: 'Hands-on format',
      v1Cta: 'Coordinate workshop or talk →',
      v1InquireTemplate:
        'Hi Esteban, I would like to coordinate a hands-on workshop or talk on generative AI or interactive creation for our team or institution.',
      v1InquireToastTitle: 'Workshop inquiry ready',
      v1InquireToastSubtitle: 'Message prefilled for workshop or talk coordination',
      v2Badge: 'E-COMMERCE · FOUNDER',
      v2Title: 'Fragans Jão',
      v2Desc:
        'Founder-led venture focused on brand identity, digital positioning, and commercial customer experience in Costa Rica.',
      visitSite: 'Visit storefront ↗',
      viewCase: 'View technical details ↓',
    },
    projects: {
      eyebrow: 'SELECTED WORK',
      heading: 'Projects & Production Systems',
      subheading: 'Real-world platforms, autonomous agents, and digital products engineered end to end.',
      filtersAria: 'Project filters',
      viewSwitcherAria: 'Switch project view mode',
      viewShowcase: 'Showcase',
      viewGrid: 'Grid',
      showcaseAria: 'Featured project showcase',
      showcasePrevAria: 'Previous project',
      showcaseNextAria: 'Next project',
      showcaseStripAria: 'Showcase project selector',
      viewCaseBtn: 'View case',
      filters: {
        all: 'All',
        ai: 'AI & Agents',
        fullstack: 'Full-Stack & 3D',
        security: 'Security',
      },
      p1Title: 'Arkik Productions',
      p1Category: 'Web platform',
      p1Status: 'In production',
      p1Desc:
        'Official web platform featuring online bookings, dynamic quoting, PDF proposal exports, and Zero-Trust security controls.',
      p2Title: 'Vocdata.ai',
      p2Category: 'AI platform',
      p2Status: 'Active',
      p2Desc:
        'Multilingual B2B data and artificial intelligence platform crafted with Liquid Glass aesthetics and executive clarity.',
      p3Title: 'Signal Intelligence',
      p3Category: '3D analytics',
      p3Status: 'Deployed',
      p3Desc:
        'Full-Stack real-time trend aggregation and analytics platform paired with interactive 3D visualization.',
      p4Title: 'Agricultural Triage System',
      p4Category: 'Computer vision',
      p4Status: 'Active',
      p4Desc:
        'Computer-vision phytopathological diagnostics for banana and pineapple crops supporting rapid field triage.',
      p5Title: 'Security Auditor Agent',
      p5Category: 'AppSec',
      p5Status: 'Active',
      p5Desc:
        'Autonomous web vulnerability auditing and remediation framework with controlled checks and safe Git rollback.',
      p6Title: 'Fragans Jão',
      p6Category: 'Online store',
      p6Status: 'In production',
      p6Desc:
        'Online fragrance and watch storefront built with a Laravel backend, Next.js frontend, and AI-assisted operational workflows.',
      attrs: {
        zeroTrust: 'Zero-Trust',
        bookingsPdf: 'Bookings & PDF',
        b2bMultilingual: 'Multilingual B2B',
        liquidGlass: 'Liquid Glass UI',
        realtime3d: 'Real-time 3D',
        trendAnalytics: 'Signal analytics',
        agriDiagnostics: 'Crop triage',
        earlyResponse: 'Early response',
        appsecAudit: 'OWASP auditing',
        gitRollback: 'Git rollback',
        ecommerce: 'E-commerce',
        aiWorkflows: 'AI workflows',
      },
      githubLink: 'GitHub ↗',
      liveLink: 'Visit site ↗',
      inquireBtn: 'Inquire similar →',
      exploreGithub: 'Explore repositories on GitHub ↗',
      inquireTemplate:
        'Hi Esteban, I saw "{project}" in your portfolio and would like to discuss building a similar solution for my team or business.',
      inquireToastTitle: 'Inquiry ready',
      inquireToastSubtitle: 'Message prefilled for {project}',
      previewAlt: 'Preview of {project}',
    },
    contact: {
      eyebrow: 'DIRECT CONTACT',
      title: "Let's Work Together",
      subheading: 'Share your technical or business goal and we will align on the right next step.',
      infoTitle: 'Availability & Direct Contact',
      locationLabel: 'Location',
      locationValue: 'Ciudad Quesada, San Carlos, Costa Rica',
      timezoneLabel: 'Time zone',
      responseLabel: 'Response time',
      responseValue: 'Typical response < 24 h',
      directEmailLabel: 'Direct email',
      copyDirectEmail: 'Copy',
      copiedDirectEmail: 'Copied',
      profilesLabel: 'Verified profiles',
      nameLabel: 'Name or company',
      namePlaceholder: 'Your name or company',
      emailLabel: 'Email address',
      emailPlaceholder: 'name@company.com',
      topicLabel: 'What would you like to discuss?',
      topicPlaceholder: 'Select a topic (optional)',
      topics: {
        web: 'Web or software system',
        ai: 'AI agent or automation',
        security: 'Security audit',
        other: 'Collaboration or other inquiry',
      },
      mailtoTopicPrefix: 'Topic',
      mailtoSubjectWithTopic: '[{topic}] Portfolio inquiry — {name}',
      messageLabel: 'Your message',
      messagePlaceholder: 'Tell me about your project, architecture, or goal...',
      submitBtn: 'Send message →',
      sendingBtn: 'Preparing email...',
      sentBtn: 'Message ready ✓',
      validationError: 'Please complete the highlighted fields with a valid email address.',
      statusMailto: 'Thank you, {name}. Your email client opened with the message ready to send.',
      statusSent: 'Thank you, {name}. Your message has been sent successfully.',
      statusError: 'Could not send right now. You can reach out directly via the listed email.',
      mailtoSubject: 'Portfolio inquiry — {name}',
      toastMailtoTitle: 'Email client opened',
      toastMailtoSubtitle: 'If it did not open automatically, copy the direct email.',
      toastSentTitle: 'Message sent',
      toastSentSubtitle: 'I will reply within 24 hours.',
    },
    footer: {
      copyright:
        '© 2026 Esteban Molina Meza · CST · UTC-6 · IT Engineering Student · AI Specialist',
      backToTop: 'Back to top ↑',
    },
    palette: {
      ariaLabel: 'Quick command palette',
      placeholder: 'Type a command, section, or project...',
      empty: 'No actions matched your search.',
      escHint: '○ Close · △ Language · □ Audio',
      navHint: '↑↓ Navigate · × Select',
      groupSections: 'Navigation',
      groupActions: 'Quick actions',
      groupProjects: 'Inquire about a project',
      gotoAbout: 'Go to About',
      gotoSkills: 'Go to Skills & 3D Keyboard',
      gotoExperience: 'Go to Experience & Certifications',
      gotoVentures: 'Go to Impact & Workshops',
      gotoProjects: 'Go to Projects',
      gotoContact: 'Go to Contact',
      openAboutStory: 'More about me',
      switchToEn: 'Switch language to English (EN)',
      switchToEs: 'Switch language to Spanish (ES)',
      toggleAudioOn: 'Enable 3D keyboard audio',
      toggleAudioOff: 'Mute 3D keyboard audio',
      copyEmail: 'Copy email address',
      openGithub: 'Open GitHub profile',
      openLinkedin: 'Open LinkedIn profile',
      inquirePrefix: 'Inquire:',
    },
    toast: {
      emailCopiedTitle: 'Email copied',
      emailCopiedSubtitle: 'estebanmeza30259365@gmail.com',
      audioEnabledTitle: 'Global audio enabled',
      audioMutedTitle: 'Global audio muted',
      langChangedTitle: 'Language updated',
      langChangedSubtitle: 'Interface switched to English',
      gamepadConnectedTitle: 'Controller connected',
      gamepadConnectedSubtitle: 'Use D-pad or stick to navigate · × confirm · ○ close',
      gamepadDisconnectedTitle: 'Controller disconnected',
      gamepadDisconnectedSubtitle: 'Mouse, touch, and keyboard navigation active',
    },
  },
};

/**
 * Retrieve persisted language preference safely.
 * @returns {'es'|'en'}
 */
export function getStoredLanguage() {
  try {
    if (typeof window === 'undefined') return 'es';
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    return 'es';
  }
  return 'es';
}

/**
 * Persist selected language preference safely.
 * @param {'es'|'en'} lang
 */
export function saveLanguage(lang) {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    return;
  }
}

/**
 * Resolve dot-delimited translation key from dictionary.
 * @param {Record<string, unknown>} obj
 * @param {string} path
 * @returns {string|undefined}
 */
export function resolveKey(obj, path) {
  const value = path
    .split('.')
    .reduce((acc, part) => (acc && typeof acc === 'object' && part in acc ? acc[part] : undefined), obj);
  return typeof value === 'string' ? value : undefined;
}

/**
 * Interpolate `{placeholder}` tokens into a plain translation string.
 * @param {string} template
 * @param {Record<string, string>} vars
 * @returns {string}
 */
export function formatTemplate(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (key in vars ? vars[key] : ''));
}

/**
 * Validates strict ES/EN i18n parity:
 * 1) Exact key tree match at every nesting level.
 * 2) Every leaf is a non-empty plain string (no nested {es, en} or non-string leaves).
 * @returns {boolean}
 */
export function validateI18nParity() {
  const { es, en } = TRANSLATIONS;
  const errors = [];

  function walk(a, b, prefix = '') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    const setA = new Set(keysA);
    const setB = new Set(keysB);

    for (const k of keysA) {
      if (!setB.has(k)) errors.push(`Missing in en: ${prefix ? `${prefix}.${k}` : k}`);
    }
    for (const k of keysB) {
      if (!setA.has(k)) errors.push(`Missing in es: ${prefix ? `${prefix}.${k}` : k}`);
    }

    for (const k of keysA) {
      if (!setB.has(k)) continue;
      const fullKey = prefix ? `${prefix}.${k}` : k;
      const valA = a[k];
      const valB = b[k];
      const isObjA = typeof valA === 'object' && valA !== null && !Array.isArray(valA);
      const isObjB = typeof valB === 'object' && valB !== null && !Array.isArray(valB);

      if (isObjA && isObjB) {
        if ('es' in valA && 'en' in valA) {
          errors.push(`Nested {es, en} object forbidden at ${fullKey}`);
        }
        walk(valA, valB, fullKey);
      } else if (typeof valA === 'string' && typeof valB === 'string') {
        if (valA.trim() === '') errors.push(`Empty string in es at ${fullKey}`);
        if (valB.trim() === '') errors.push(`Empty string in en at ${fullKey}`);
      } else {
        errors.push(`Non-string or mismatched leaf at ${fullKey}: es=${typeof valA}, en=${typeof valB}`);
      }
    }
  }

  walk(es, en);

  if (errors.length > 0) {
    console.error('[i18n parity failed]', errors);
    return false;
  }
  return true;
}
