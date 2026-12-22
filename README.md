# Portafolio — Esteban Molina Meza

Portafolio personal interactivo construido con Vite, Vanilla JS (ES Modules) y Three.js. Presenta trayectoria, certificaciones, proyectos de software e IA y un teclado mecánico 3D interactivo con soporte bilingüe (ES/EN).

- **Sitio en producción:** https://esmoliname.github.io/portafolio/

## Stack

- **Bundler:** Vite
- **Lenguaje:** Vanilla JavaScript (ES Modules)
- **3D:** Three.js
- **Audio:** Web Audio API (sintetizador mecánico con singleton `AudioContext`)
- **Estilos:** CSS puro con variables, diseño translúcido oscuro y soporte `prefers-reduced-motion`

## Características principales

- **Teclado mecánico 3D interactivo:** 20 teclas con texturas en Canvas, resaltado sincronizado con tarjetas de especialidades, soporte de teclado físico en escritorio, `touch-action: pan-y` en móvil y control de audio.
- **Paleta de comandos (`⌘K` / `Ctrl+K`):** búsqueda en vivo, navegación por secciones, cambio de idioma, audio 3D on/off, copiar correo y consulta rápida de proyectos.
- **i18n `ES/EN`:** diccionario único de traducciones con selector deslizante (*segmented control*) y validación de paridad (`validateI18nParity()`).
- **Accesibilidad y responsive:** contraste verificado WCAG 2.1, foco visible, modal ARIA reutilizable, toast de notificaciones `aria-live="polite"` y adaptación cuidada para escritorio y móvil.

## Desarrollo local

```bash
npm install
npm run dev
```

La aplicación se sirve en `http://localhost:5173/portafolio/` debido a `base: '/portafolio/'` en `vite.config.js`.

Para generar el build de producción y previsualizarlo localmente:

```bash
npm run build
npm run preview
```

## Despliegue

El despliegue se realiza en **GitHub Pages** usando `base: '/portafolio/'` mediante el workflow en `.github/workflows/deploy.yml` al hacer push a `main`.

---

## Contexto de desarrollo y pendientes (2026-12-21)

### Estado actual del repositorio
- **Rama principal desplegada:** `main` (GitHub Pages automático desde `.github/workflows/deploy.yml`, `base: '/portafolio/'` en `vite.config.js`).
- **Ramas relevantes:**
  - `refactor/portfolio-audit` — rescate y pulir incremental sin migración de framework (CSS ~2.045 líneas, i18n ES/EN, Three.js keyboard, cursor spotlight, navbar flotante, segmented controls, commercial-banner).
  - `feat/certs-redesign` — redesign de certificados, card UTN, topic de contacto y framing de avatar (merged a `main` en este sesión; commit `b2ebf25`).
  - `backup/react-macropad` — rama anterior no fusionada; mantener archivada.
  - `feature/antigravity-3d-portfolio` — rama anterior eliminada/archivada.
- **Últimos commits:**
  ```
  8974b12 Merge branch 'feat/certs-redesign' # Please enter a commit message...
  b2ebf25 feat: redesign credentials showcase, UTN card, contact topic, and avatar framing
  2f93364 merge: refactor/portfolio-audit into main
  17ec22d chore: final QA polish and add README
  3fe9618 fix: resolve dev stylesheet loading and complete Apple Dark Pro polish
  ```

### Arquitectura rápida (dónde editar cada cosa)
- **`index.html`** — estructura HTML, metadatos SEO/OpenGraph y `<link rel="stylesheet" href="./src/style.css" />` (clave para evitar FOUC y errores de dev).
- **`src/data/portfolio.js`** — fuente única de verdad: configuración, contacto (`CONTACT_META`), métricas (`HERO_METRICS`), idiomas (`LANGUAGES`), experiencia (`EXPERIENCE`), educación (`EDUCATION`), certificaciones (`CERTIFICATIONS`), impacto (`IMPACT`) y 6 proyectos (`PROJECTS`).
- **`src/i18n.js`** — diccionario plano `ES`/`EN` con validación `validateI18nParity()` (dev-only); keys `hero.metrics` (`'6 Sistemas desarrollados · 6 Certificaciones y cursos · Full-Stack · IA · UTN'`) y `commercial.*` añadidas en esta sesión.
- **`src/main.js`** — lógica principal: renderizado dinámico, scroll-spy IntersectionObserver, `.is-scrolled` en navbar al `scrollY > 16`, segmented controls con indicador deslizante `.segmented-indicator`, filtros de proyectos/certificaciones, prefill de contacto (`mailto:`) y cursor spotlight `pointermove` (condicional: `hover: hover` + `pointer: fine` + `!prefers-reduced-motion`).
- **`src/keyboard3d.js`** — escena Three.js, audio Web Audio API (`AudioContext` singleton), atajos físicos (`1-5, Q-T, A-G, Z-B`) y guardia `shouldIgnoreShortcut` contra inputs/overlay.
- **`src/ui/`** — `command-palette.js` (`⌘K` / `Ctrl+K`), `modal.js` (lightbox ARIA) y `toast.js`.
- **`src/style.css`** — sistema Apple Dark Pro (WCAG 2.1 verificado: `--fg-base`, `--muted`, `--accent-text`, `--placeholder`, `--border-input`); `:focus-visible`, `@media (prefers-reduced-motion: reduce)` completo; responsive en `960px` y `640px`.

### Checklist de pendientes para continuar mañana (campos `null` y ajustes manuales)
1. **Credenciales en `src/data/portfolio.js` (`c1`–`c6`)**: completar `date`, `credentialId` y `verifyUrl` reales desde LinkedIn/Credly. Revisar manualmente el `kind` real de `c1` (`GH-900: GitHub Foundations` — confirmar si fue curso de preparación → `training` o examen aprobado → `certification`) y `c4` (`Data Analytics Essentials` — `certification` vs `badge`).
2. **Educación (`EDUCATION` → `utn`)**: agregar `logoSrc` real en `public/` si se quiere reemplazar el fallback tipográfico SVG `UTN`.
3. **Foto de perfil (`public/avatar-esteban.jpg`)**: reemplazar por retrato cuadrado/vertical (~`600×600` o `800×800` px) de hombros arriba con luz frontal y fondo neutro/oscuro (el CSS ya usa `object-fit: cover; object-position: center 20%;`).
4. **Proyectos (`PROJECTS`)**: subir capturas reales en `public/projects/` (campo `image`) y completar `liveUrl` de los proyectos 1–5 (actualmente solo `Fragans Jão` tiene `https://fragans-jao.vercel.app` con `repoUrl: null`; los otros 5 conservan sus `repoUrl` reales en GitHub).
5. **Contacto**: definir `whatsappNumber` y `formEndpoint` (Formspree/Web3Forms si se quiere reemplazar `mailto:`) en `CONTACT_CONFIG`.
6. **Pendientes menores de datos/assets**: `cefrLevel` de inglés (sin inventar nivel), año de graduación en CTP Guatuso, enlaces de cofundadores en C4A LABS, `public/og-image.png` (`1200×630`) y `public/apple-touch-icon.png` (`180×180`).
7. **QA visual / verificación**: confirmar que la URL de LinkedIn en `command-palette.js` es `https://www.linkedin.com/in/esteban-molina-meza-63b6072b6/` y que el ID de la sección de contacto es `#contact`.

### Notas técnicas útiles para la próxima sesión
- Recordar que en `vite dev` los `return` top-level en ES Modules bloquean el arranque antes de inyectar CSS.
- Evitar que Git abra Vim en Windows usando `git merge --no-ff --no-edit <rama>` (o configurando `git config --global core.editor notepad`).
- El workflow de GitHub Pages despliega automáticamente al hacer push a `main` con `base: '/portafolio/'`; verificar que `vite preview` sirva correctamente el `dist/` antes de push.
