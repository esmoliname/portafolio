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
