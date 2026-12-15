import type { Language } from '../models/language.model';

/**
 * Public curation layer for `portfolio_projects` rows (keyed by row id).
 *
 * Supabase keeps the source data editable from the admin panel; this file adds
 * what the public site needs on top of it without touching the database:
 * honest "featured" flags, verified links (a `null` hides a broken or
 * misleading button), optimized local covers, Spanish copy, case studies and
 * content warnings. Rows that are not listed here are shown as they come.
 *
 * Every link below was checked with curl/gh on 2026-10-24 (new entries on 2026-11-02). Do not add repo
 * URLs that were not verified to exist and match the project.
 */

type Localized = Record<Language, string>;
type LocalizedList = Record<Language, string[]>;

export interface CaseStudy {
  context: Localized;
  built: LocalizedList;
  decisions: LocalizedList;
  status: Localized;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface GalleryImage {
  /** Base path without width suffix, e.g. `/img/projects/gallery-arena`. */
  src: string;
  alt: Localized;
}

export interface ProjectCuration {
  slug: string;
  /** Optimized local cover base path (`-480|-800|-1200.webp`). `null` = generated cover. */
  cover: string | null;
  featured: boolean;
  /** Lower first. Featured order on home/projects. */
  rank?: number;
  /** Hidden from public listings (kept in the database). */
  hidden?: boolean;
  title?: string;
  /** `undefined` keeps the DB value, `null` hides the button. */
  githubUrl?: string | null;
  liveUrl?: string | null;
  /** Live link points to adult (18+) art content. */
  contentWarning?: boolean;
  summary: Localized;
  /** Override for generic DB copy (en) and Spanish translation (es). */
  description?: Partial<Localized>;
  caseStudy?: CaseStudy;
  related?: ProjectLink[];
  gallery?: GalleryImage[];
}

const GH = 'https://github.com/HugoFernandoColmenares';

export const PROJECT_CURATION: Record<string, ProjectCuration> = {
  // ---------------------------------------------------------------- featured
  'a1000001-0000-4000-8000-000000000007': {
    slug: 'strikesoft-hub',
    cover: '/img/projects/strikesoft-hub',
    featured: true,
    rank: 1,
    githubUrl: `${GH}/StrikeSoftHub`,
    summary: {
      en: 'Web home for a real softcombat group in Bucaramanga: where and when to train, workshop armory, cart and reservations.',
      es: 'Sitio de un grupo real de softcombat en Bucaramanga: dónde y cuándo entrenar, armería del taller, carrito y reservas.',
    },
    description: {
      es: 'Sitio web de Armagedón Softcombat, un grupo que se reúne cada domingo a las 10:00 en el Parque La Flora, Bucaramanga. Interfaz en español con cuenta regresiva al domingo, catálogo del taller, crónicas tomadas de Instagram, filtros de armería, carrito y un flujo de reserva protegido con autenticación. Usa Supabase cuando está configurado; LocalStorage mantiene el mismo catálogo y la sesión sin conexión.',
    },
    caseStudy: {
      context: {
        en: 'Armagedón Softcombat meets every Sunday at 10:00 in Parque La Flora, Bucaramanga. Newcomers needed one place that answers where and when to show up, and the group’s workshop needed a catalog for its training weapons.',
        es: 'Armagedón Softcombat se reúne cada domingo a las 10:00 en el Parque La Flora, Bucaramanga. Quienes llegan por primera vez necesitaban un lugar que respondiera dónde y cuándo ir, y el taller del grupo necesitaba un catálogo para sus armas de entrenamiento.',
      },
      built: {
        en: [
          'Home hero with the club shield and a live countdown to Sunday in Colombia time.',
          'Armory with combat-role and weapon-class filters, card/list toggle, measured specs and prices in COP.',
          'Arena page with the standing Sunday fixture plus dates transcribed from the group’s public Instagram.',
          'Cart as a side drawer and an auth-guarded reservation flow.',
          'PWA manifest and a production service worker.',
        ],
        es: [
          'Portada con el escudo del club y una cuenta regresiva al domingo en hora de Colombia.',
          'Armería con filtros por rol de combate y clase de arma, vista de tarjetas o lista, medidas y precios en COP.',
          'Página de arena con el encuentro fijo del domingo y fechas transcritas del Instagram público del grupo.',
          'Carrito en panel lateral y flujo de reserva protegido con autenticación.',
          'Manifiesto PWA y service worker en producción.',
        ],
      },
      decisions: {
        en: [
          'Supabase as the primary backend with an automatic LocalStorage fallback, so catalog, cart and session keep working when the backend is offline or unconfigured.',
          'Visitor copy lives in TypeScript modules instead of templates, so the Spanish text can change without touching components.',
          'Design tokens named by role (main, canvas, panel, trim) so the palette can change later; hover never moves elements.',
          'Honest content: prices and stock are labeled as indicative, and pieces without a photo show their class instead of a stand-in image.',
        ],
        es: [
          'Supabase como backend principal con respaldo automático en LocalStorage: catálogo, carrito y sesión siguen funcionando si el backend no está disponible.',
          'Los textos viven en módulos TypeScript y no en las plantillas, así el español se puede cambiar sin tocar componentes.',
          'Tokens de diseño nombrados por rol (main, canvas, panel, trim) para poder cambiar la paleta después; el hover nunca mueve elementos.',
          'Contenido honesto: precios y stock están marcados como indicativos, y las piezas sin foto muestran su clase en lugar de una imagen de relleno.',
        ],
      },
      status: {
        en: 'Live on Vercel. Visitor interface in Spanish.',
        es: 'Publicado en Vercel. Interfaz para visitantes en español.',
      },
    },
    gallery: [
      { src: '/img/projects/gallery-armory', alt: { en: 'Armory with role and class filters', es: 'Armería con filtros de rol y clase' } },
      { src: '/img/projects/gallery-arena', alt: { en: 'Arena page with the Sunday fixture and announced dates', es: 'Página de arena con el encuentro del domingo y fechas anunciadas' } },
    ],
  },
  'a1000001-0000-4000-8000-000000000012': {
    slug: 'inventory-ocr',
    cover: '/img/projects/inventory-ocr',
    featured: true,
    rank: 2,
    summary: {
      en: 'Reads inventory codes from photos — barcode/QR first, OCR only as a fallback — with human review and CSV/JSON export.',
      es: 'Lee códigos de inventario desde fotos —primero código de barras/QR, OCR solo como respaldo— con revisión humana y exportación CSV/JSON.',
    },
    description: {
      es: 'Aplicación web que lee códigos de inventario desde fotografías: primero decodifica códigos de barras y QR, y usa Tesseract solo como respaldo para etiquetas de texto. El operador revisa, corrige o descarta filas antes de confirmar el lote y luego exporta CSV o JSON. Python, Flask, OpenCV, Docker, Nginx/Gunicorn y SQLite para el historial de lotes.',
    },
    caseStudy: {
      context: {
        en: 'Typing inventory codes from photos by hand is slow and error-prone. The goal was a small tool where one operator uploads photos, checks what was read and exports a clean, confirmed batch.',
        es: 'Transcribir a mano códigos de inventario desde fotos es lento y propenso a errores. La meta era una herramienta pequeña donde un operador sube fotos, revisa lo leído y exporta un lote limpio y confirmado.',
      },
      built: {
        en: [
          'Multi-image upload where each file ends up accepted, unread or rejected.',
          'Barcode and QR decoding as the main reader; Tesseract only proposes labeled codes (SKU, serial, code).',
          'Review step: the operator corrects or discards each row before saving.',
          'Batch history in SQLite that survives reloads, with CSV and JSON export of confirmed rows.',
          'A health endpoint that fails when Tesseract or the decoder are missing.',
        ],
        es: [
          'Carga múltiple de imágenes: cada archivo queda como aceptado, sin lectura o rechazado.',
          'Decodificación de código de barras y QR como lector principal; Tesseract solo propone códigos con etiqueta (SKU, serie, código).',
          'Paso de revisión: el operador corrige o descarta cada fila antes de guardarla.',
          'Historial de lotes en SQLite que sobrevive a recargas, con exportación CSV y JSON de las filas confirmadas.',
          'Un endpoint de salud que falla si Tesseract o el decodificador no están disponibles.',
        ],
      },
      decisions: {
        en: [
          'A real decoder before OCR: text recognition is a fallback, not the main path.',
          'Nothing is saved without human review.',
          'In production the app refuses to start with the development secret or without an operator key.',
          'Docker Compose with Gunicorn behind Nginx, plus a smoke test for the full flow.',
        ],
        es: [
          'Un decodificador real antes que el OCR: el reconocimiento de texto es respaldo, no el camino principal.',
          'Nada se guarda sin revisión humana.',
          'En producción la app no arranca con el secreto de desarrollo ni sin clave de operador.',
          'Docker Compose con Gunicorn detrás de Nginx, más una prueba de humo del flujo completo.',
        ],
      },
      status: {
        en: 'Runs locally with docker compose up --build. Source on GitHub.',
        es: 'Corre localmente con docker compose up --build. Código en GitHub.',
      },
    },
    gallery: [
      { src: '/img/projects/gallery-ocr-frontend-graph', alt: { en: 'Front-end call graph generated with code2flow', es: 'Grafo de llamadas del front end generado con code2flow' } },
    ],
  },
  'a1000001-0000-4000-8000-000000000002': {
    slug: 'pastelery-app',
    cover: '/img/projects/pastelery-app',
    featured: true,
    rank: 3,
    title: 'PasteleryApp',
    summary: {
      en: 'Bakery storefront and back office on Angular 22 + Supabase: catalog, cart and checkout, plus inventory, ingredients and recipes.',
      es: 'Tienda y back office de pastelería en Angular 22 + Supabase: catálogo, carrito y pago, más inventario, ingredientes y recetas.',
    },
    description: {
      en: 'Bakery storefront and back office built with Angular 22 and Supabase: public catalog, news, cart and checkout, plus authenticated inventory, ingredients, recipes, storage locations and profile modules. Layered architecture, standalone components, signals, lazy routes and auth guards; Supabase Auth, PostgreSQL with Row Level Security and Storage; deployed on Vercel.',
      es: 'Tienda y back office de pastelería hechos con Angular 22 y Supabase: catálogo público, noticias, carrito y pago, más módulos autenticados de inventario, ingredientes, recetas, ubicaciones de almacenamiento y perfil. Arquitectura por capas, componentes standalone, signals, rutas lazy y guards; Supabase Auth, PostgreSQL con Row Level Security y Storage; desplegado en Vercel.',
    },
    caseStudy: {
      context: {
        en: 'A bakery needs two faces: a storefront for customers and a back office to manage what goes into each product. PasteleryApp covers both in one Angular app.',
        es: 'Una pastelería necesita dos caras: una tienda para clientes y un back office para gestionar lo que lleva cada producto. PasteleryApp cubre ambas en una sola app Angular.',
      },
      built: {
        en: [
          'Public catalog, news with article pages, recipe catalog with cart and checkout.',
          'Authenticated inventory, ingredients, recipes, storage locations and profile modules.',
          'Auth flows: login, registration, forgot and reset password.',
        ],
        es: [
          'Catálogo público, noticias con página de artículo y catálogo de recetas con carrito y pago.',
          'Módulos autenticados de inventario, ingredientes, recetas, ubicaciones de almacenamiento y perfil.',
          'Flujos de autenticación: inicio de sesión, registro, recuperación y cambio de contraseña.',
        ],
      },
      decisions: {
        en: [
          'Strict layers: core (services, models, guards), auth, public pages, authenticated features and shared UI.',
          'Supabase Auth and PostgreSQL with Row Level Security; local image fallback when Storage is unreachable.',
          'Modern Angular only: standalone components, signals, inject() and lazy routes.',
          'A warm design system with Fraunces and Inter on CSS tokens, mobile-first.',
        ],
        es: [
          'Capas estrictas: core (servicios, modelos, guards), auth, páginas públicas, features autenticadas y UI compartida.',
          'Supabase Auth y PostgreSQL con Row Level Security; imágenes locales de respaldo si Storage no responde.',
          'Solo Angular moderno: componentes standalone, signals, inject() y rutas lazy.',
          'Un sistema de diseño cálido con Fraunces e Inter sobre tokens CSS, mobile-first.',
        ],
      },
      status: {
        en: 'Live on Vercel with a public demo.',
        es: 'Publicado en Vercel con demo pública.',
      },
    },
    related: [{ label: 'pasteleriaapi (.NET 8 API)', url: `${GH}/pasteleriaapi` }],
  },
  'a1000001-0000-4000-8000-000000000018': {
    slug: 'devchronicle',
    cover: '/img/projects/devchronicle-app',
    featured: true,
    rank: 4,
    title: 'DevChronicle',
    liveUrl: 'https://devchronicle-hugo.web.app',
    summary: {
      en: 'Technical journal in Angular 22 and Firebase (Spark plan), with a notebook look, a clearly labeled offline copy and an author Studio.',
      es: 'Diario técnico en Angular 22 y Firebase (plan Spark), con diseño de libreta de apuntes, copia sin conexión señalada y un Estudio para el autor.',
    },
    description: {
      en: 'Technical journal in Angular 22 with a notebook-style design, live on Firebase Hosting (Spark plan: Firestore, Google Auth and Hosting). The home page shows the latest entry, a tag cloud and the catalog; the reader keeps a comfortable measure, highlights code and lets you copy it. If Firestore is down, a static snapshot is served and clearly marked as offline, with its date and a retry button. Estudio (visible only to the author) edits Markdown, detects save conflicts and exports a backup. The whole interface is in Spanish, with end-to-end and accessibility tests and automatic deploys on GitHub Actions.',
      es: 'Diario técnico en Angular 22 con diseño de libreta de apuntes, publicado en Firebase Hosting (plan Spark: Firestore, Auth con Google y Hosting). La portada muestra la entrada más reciente, una nube de etiquetas y el catálogo; el lector mantiene una medida cómoda de lectura, resalta el código y permite copiarlo. Si Firestore no responde, se sirve una copia estática claramente marcada como «sin conexión», con la fecha de la copia y un botón para reintentar. El Estudio (visible solo para el autor) edita en Markdown, detecta conflictos al guardar y exporta una copia de seguridad. Toda la interfaz está en español, con pruebas de punta a punta, revisión de accesibilidad y despliegue automático en GitHub Actions.',
    },
    caseStudy: {
      context: {
        en: 'A personal technical journal that had to stay honest as a static site: readable typography, a public catalog, and an author desk that stays out of the way of the reader, all on the Firebase Spark plan.',
        es: 'Un diario técnico personal que debía seguir siendo honesto como sitio estático: tipografía de lectura, un catálogo público y un escritorio de autor que no se interponga al lector, todo en el plan Spark de Firebase.',
      },
      built: {
        en: [
          'Notebook-style interface (ruled sheet, margin, tabs and sticky notes) with a dark “night notebook” mode and WCAG AA contrast.',
          'Home page with the latest entry, a collapsible tag cloud and a filterable catalog; article reader with lazy syntax highlighting and copy buttons.',
          'Estudio (author only): Markdown editor, optimistic concurrency with a conflict dialog, and one-click backup export.',
          'When Firestore is down, a build-time snapshot at /offline/journal.json is shown under a clear “you are reading offline” notice, with the snapshot date and a retry button.',
          'End-to-end Playwright tests with axe, Firestore rules tests, and CI/CD on GitHub Actions (lint, tests, Hosting deploy, optional preview channels).',
        ],
        es: [
          'Interfaz de libreta de apuntes (hoja con renglones, margen, pestañas y notas adhesivas), con modo oscuro de «libreta nocturna» y contraste WCAG AA.',
          'Portada con la entrada más reciente, una nube de etiquetas plegable y un catálogo filtrable; lector con resaltado diferido y botón para copiar el código.',
          'Estudio (solo el autor): editor en Markdown, concurrencia optimista con diálogo de conflicto y exportación de copia de seguridad en un clic.',
          'Si Firestore no responde, se muestra la copia generada en el build (/offline/journal.json) bajo el aviso «Estás leyendo sin conexión», con la fecha y un botón para reintentar.',
          'Pruebas de punta a punta con Playwright y axe, pruebas de reglas de Firestore y CI/CD en GitHub Actions (lint, tests, despliegue a Hosting y canales de vista previa).',
        ],
      },
      decisions: {
        en: [
          'Markdown is compiled in the browser with marked and sanitized with DOMPurify.',
          'The offline snapshot is never silent: it is always labelled, can be stale, and a missing slug is never filled in from the copy.',
          'Deploy-time import of the Markdown corpus is off by default, so Estudio edits are not overwritten. App Check is ready behind FIREBASE_APPCHECK_SITE_KEY.',
          'Sibling repos (a Rust/Axum API and a Compose stack) remain as earlier exercises; the live site is the Firebase journal.',
        ],
        es: [
          'El Markdown se compila en el navegador con marked y se sanea con DOMPurify.',
          'La copia sin conexión nunca es silenciosa: siempre se señala, puede estar desactualizada, y una entrada inexistente no se rellena con la copia.',
          'La importación del Markdown al desplegar está apagada por defecto, para no pisar lo editado en el Estudio. App Check queda listo detrás de FIREBASE_APPCHECK_SITE_KEY.',
          'Los repos hermanos (una API en Rust/Axum y un stack con Compose) quedan como ejercicios anteriores; el sitio en vivo es el diario en Firebase.',
        ],
      },
      status: {
        en: 'Live on Firebase Hosting at https://devchronicle-hugo.web.app. Public repository. Interface in Spanish.',
        es: 'Publicado en Firebase Hosting en https://devchronicle-hugo.web.app. Repositorio público. Interfaz en español.',
      },
    },
    related: [
      { label: 'DevChronicleApi (Rust)', url: `${GH}/DevChronicleApi` },
      { label: 'DevChronicle (Compose)', url: `${GH}/DevChronicle` },
    ],
    gallery: [
      { src: '/img/projects/gallery-article-desktop', alt: { en: 'Article reader in the notebook layout', es: 'Lector de un artículo con la libreta de apuntes' } },
      { src: '/img/projects/gallery-landing-mobile', alt: { en: 'Home page on a narrow viewport', es: 'Portada en una pantalla angosta' } },
      { src: '/img/projects/gallery-devchronicle-offline', alt: { en: 'Offline copy with the “you are reading offline” notice and retry button', es: 'Copia sin conexión, con el aviso «Estás leyendo sin conexión» y el botón para reintentar' } },
    ],
  },

  // ------------------------------------------------------------- the rest
  'a1000001-0000-4000-8000-000000000008': {
    slug: 'nexo',
    cover: '/img/projects/nexo',
    featured: false,
    githubUrl: null, // no public repository found; was pointing to the profile
    contentWarning: true,
    summary: {
      en: 'Blog-first platform for my illustration and writing: Markdown blog, gallery, shop and admin on Supabase + Stripe links.',
      es: 'Plataforma tipo blog para mi ilustración y escritura: blog en Markdown, galería, tienda y admin sobre Supabase + enlaces de Stripe.',
    },
    description: {
      es: 'Plataforma centrada en el blog que une ingeniería de software, ilustración digital y escritura técnica larga sobre una estética cyberpunk. Rutas públicas: actividad, blog en Markdown, galería de obras, tienda, acerca de y RSS. Un panel de administración gestiona posts, galería y productos contra un esquema de Supabase, con Stripe Payment Links para donaciones y compras.',
    },
  },
  'a1000001-0000-4000-8000-000000000006': {
    slug: 'blast-knights',
    cover: '/img/projects/blast-knights',
    featured: false,
    githubUrl: null, // no public repository found; was pointing to the profile
    summary: {
      en: 'Browser arcade game in Angular 22 and Canvas 2D: 25 stages, typed bombs, local high scores and a touch joystick.',
      es: 'Juego arcade en el navegador con Angular 22 y Canvas 2D: 25 niveles, bombas por tipo, récords locales y joystick táctil.',
    },
    description: {
      es: 'Port arcade del lado del cliente en Angular 22. Cinco biomas, veinticinco niveles, dificultad Normal/Difícil, bombas por tipo, una armería temática recorrible, récords locales y joystick para pulgar en teléfonos y tabletas. La simulación y el render corren en el navegador (Canvas 2D, 60 Hz fijos) sin backend de juego.',
    },
  },
  'a1000001-0000-4000-8000-000000000010': {
    slug: 'seiryuko-dojo',
    cover: '/img/projects/seiryuko-dojo',
    featured: false,
    // The public SeiryukoDojo repo is the earlier HTML/JS site, not this Angular
    // edition, so the button stays hidden instead of pointing to the wrong code.
    githubUrl: null,
    summary: {
      en: 'Angular 22 study guide for a judo dojo: belts, techniques, history and exam topics.',
      es: 'Guía de estudio en Angular 22 para un dojo de judo: cinturones, técnicas, historia y temas de examen.',
    },
    description: {
      es: 'Edición en Angular 22 de la guía de estudio del Seiryuko Dojo. Carpetas por feature, signals, tarjetas y tablas compartidas y tokens CSS. El mismo contenido público de la guía: cinturones, técnicas, historia, recursos y temas de examen, sin publicar horarios ni datos de contacto.',
    },
  },
  'a1000001-0000-4000-8000-000000000011': {
    slug: 'pastry-api',
    cover: '/img/projects/pastry-api',
    featured: false,
    summary: {
      en: 'Spring Boot 4 API for a pastry shop: stock, recipes and batches that consume inventory or return 409 with shortages.',
      es: 'API en Spring Boot 4 para una pastelería: stock, recetas y lotes que consumen inventario o devuelven 409 con faltantes.',
    },
    description: {
      es: 'API REST para una pastelería: registra stock de ingredientes, compone recetas y produce lotes que consumen inventario o devuelven 409 con la lista de faltantes. Java 25 y Spring Boot 4 con SQLite, OpenAPI/Swagger, Docker, datos de demo, pruebas automatizadas y una pequeña UI de banco para listar stock y producir.',
    },
  },
  'a1000001-0000-4000-8000-000000000001': {
    slug: 'pasteleria-api',
    cover: null, // was an Unsplash stock photo
    featured: false,
    title: 'PasteleriaApp API (.NET)',
    summary: {
      en: 'ASP.NET Core (.NET 8) REST API with Clean Architecture, Identity + JWT roles and OpenAPI docs.',
      es: 'API REST en ASP.NET Core (.NET 8) con Clean Architecture, Identity + JWT con roles y documentación OpenAPI.',
    },
    description: {
      en: 'REST API for a bakery with Clean Architecture (Data, Business, Shared and API layers), Repository Pattern, DTOs with AutoMapper, dependency injection, ASP.NET Core Identity with JWT and roles, standardized ApiResponse<T> responses and OpenAPI documentation. Docker Compose setup included.',
      es: 'API REST para una pastelería con Clean Architecture (capas Data, Business, Shared y API), patrón Repository, DTOs con AutoMapper, inyección de dependencias, ASP.NET Core Identity con JWT y roles, respuestas estandarizadas ApiResponse<T> y documentación OpenAPI. Incluye configuración con Docker Compose.',
    },
  },
  'a1000001-0000-4000-8000-000000000014': {
    slug: 'echoarts',
    cover: '/img/projects/echoarts',
    featured: false,
    githubUrl: null, // github.com/FeithNoir/EchoArtsApp returns 404 (private or removed)
    summary: {
      en: 'Browser toolkit for roleplayers and streamers: character cards, overlays, banners and comic panels with PNG export.',
      es: 'Kit en el navegador para roleros y streamers: fichas de personaje, overlays, banners y viñetas con exportación PNG.',
    },
    description: {
      es: 'Suite en Angular 22 para roleros y streamers: fichas de personaje, overlays, páginas de texto para redes, banners, globos y viñetas de cómic, promos de novela visual, calendario y progreso de arte, retos de escritura e ilustración, pósters, escalas de poder, estadísticas de batalla y mezcla de imágenes. Rutas lazy standalone, signals, interfaz bilingüe, PrimeIcons, render en Canvas y exportación PNG. Sin backend por ahora; todo queda en el navegador.',
    },
  },
  'a1000001-0000-4000-8000-000000000021': {
    slug: 'epoca-studio',
    cover: '/img/projects/epoca-studio',
    featured: false,
    githubUrl: null, // github.com/FeithNoir/epoca-studio returns 404 (private or removed)
    summary: {
      en: 'Offline Art Deco writing studio on Angular + Electron with a local SQLite vault and Markdown/HTML/PDF export.',
      es: 'Estudio de escritura Art Deco sin conexión en Angular + Electron, con bóveda local en SQLite y exportación a Markdown/HTML/PDF.',
    },
    description: {
      es: 'Estudio de escritura Art Deco sin conexión con Angular 22 y Electron. Los manuscritos viven en una bóveda SQLite local en escritorio, o en localStorage en el navegador durante el desarrollo. Biblioteca, editor, lector y vista dividida con autoguardado, modo enfoque, papelera con deshacer y exportación a Markdown, HTML o PDF. Importa .md y .txt. Sin cuentas: la app abre en la biblioteca.',
    },
  },
  'a1000001-0000-4000-8000-000000000026': {
    slug: 'pylens',
    cover: '/img/projects/pylens',
    featured: false,
    summary: {
      en: 'Desktop image library in Python/PySide6: index, tag, find duplicates and batch-optimize files offline.',
      es: 'Biblioteca de imágenes de escritorio en Python/PySide6: indexa, etiqueta, encuentra duplicados y optimiza archivos sin conexión.',
    },
    description: {
      es: 'Biblioteca de imágenes de escritorio (repo TagFlow). Indexa una carpeta en SQLite con dimensiones, peso, formato, nitidez y hashes. Permite etiquetar, filtrar, encontrar duplicados por MD5/SHA-256 o pHash y luego renombrar, mover, agrupar, comprimir u optimizar los archivos seleccionados. Hecha con Python, PySide6, Pillow y OpenCV. Se distribuye como un ejecutable único para Windows con PyInstaller.',
    },
  },
  'a1000001-0000-4000-8000-000000000013': {
    slug: 'reimage',
    cover: '/img/projects/reimage',
    featured: false,
    summary: {
      en: 'Terminal UI that batch-renames images with a preview, collision checks and one-step undo.',
      es: 'Interfaz de terminal que renombra imágenes por lotes con vista previa, control de colisiones y deshacer.',
    },
    description: {
      es: 'Interfaz de terminal que renombra las imágenes de una carpeta con un prefijo común y una secuencia numérica estable. Eliges carpeta, prefijo, orden y extensiones, revisas nombres actuales → nuevos y aplicas. Las colisiones desactivan Aplicar. Un log JSON deshace la última ejecución en esa carpeta. Incluye renombrado en dos pasos, build de consola con PyInstaller e instalador por usuario para Windows con entrada opcional en el menú contextual.',
    },
  },
  'a1000001-0000-4000-8000-000000000022': {
    slug: 'swarmart',
    cover: '/img/projects/swarmart',
    featured: false,
    summary: {
      en: 'First slice of a peer-to-peer art gallery: local-first Angular shelf that is honest about what is not built yet.',
      es: 'Primera parte de una galería de arte P2P: estante local-first en Angular que es honesto sobre lo que aún no existe.',
    },
    description: {
      es: 'Estante de arte local-first como primera parte de una galería peer-to-peer. Feed, visor, estudio, grupos y monitor de nodos en Angular 22 con signals y OnPush. Las piezas quedan en el localStorage del navegador. La interfaz reporta el daemon de pares como desconectado y no inventa pares remotos. Faltan el wrapper de escritorio, libp2p, SQLite y las firmas Ed25519.',
    },
  },
  'a1000001-0000-4000-8000-000000000015': {
    slug: 'purrapp-api',
    cover: '/img/projects/purrapp-api',
    featured: false,
    title: 'PurrApp API',
    summary: {
      en: 'Local text-to-speech service in FastAPI with hexagonal architecture: the TTS engine is just an adapter.',
      es: 'Servicio local de texto a voz en FastAPI con arquitectura hexagonal: el motor TTS es solo un adaptador.',
    },
    description: {
      es: 'Servicio local de texto a voz en FastAPI. Un caso de uso sintetiza hasta 500 caracteres mediante un puerto KittenTTS, escribe un WAV de 24 kHz y guarda los metadatos en SQLite. Voces: Bella, Jasper, Luna, Bruno, Rosie, Hugo, Kiki y Leo. La API REST está separada del modelo: POST /api/v1/speech/generate y GET /api/v1/speech/{audio_id}. Capas hexagonales de dominio, aplicación, infraestructura y presentación.',
    },
  },
  'a1000001-0000-4000-8000-000000000016': {
    slug: 'purrapp-frontend',
    cover: '/img/projects/purrapp-frontend',
    featured: false,
    summary: {
      en: 'Angular 22 studio for the PurrApp text-to-speech API: generate, play and download voices.',
      es: 'Estudio en Angular 22 para la API de texto a voz de PurrApp: generar, reproducir y descargar voces.',
    },
    description: {
      es: 'Estudio en Angular 22 para texto a voz local. Una pantalla envía hasta 500 caracteres y una voz a la API de PurrPy, muestra el estado de generación y reproduce el WAV con texto, voz, expresión, duración y descarga. Rutas lazy standalone, signals, HttpClient y un token API_BASE_URL vacío en producción para que las llamadas pasen por /api en el mismo origen.',
    },
  },
  'a1000001-0000-4000-8000-000000000017': {
    slug: 'purrapp-docker',
    cover: '/img/projects/purrapp-docker',
    featured: false,
    summary: {
      en: 'Compose stack for PurrApp: nginx-served client, API proxy and named volumes for audio and model weights.',
      es: 'Stack de Compose para PurrApp: cliente servido por nginx, proxy a la API y volúmenes para audio y pesos del modelo.',
    },
    description: {
      es: 'Orquestador con Compose para el estudio PurrApp. Compila el cliente Angular en nginx en el puerto 8080, redirige /api/ al backend PurrPy en el 8000 y guarda SQLite, archivos WAV y pesos de KittenTTS en volúmenes con nombre. docker compose up --build es el camino para correrlo; los volúmenes sobreviven a compose down salvo con -v.',
    },
  },
  'a1000001-0000-4000-8000-000000000019': {
    slug: 'devchronicle-api',
    cover: '/img/projects/devchronicle-api',
    featured: false,
    summary: {
      en: 'Rust/Axum API for DevChronicle: SQLite, Bearer-token writes and migrations embedded in the binary.',
      es: 'API en Rust/Axum para DevChronicle: SQLite, escrituras con token Bearer y migraciones embebidas en el binario.',
    },
    description: {
      es: 'API en Rust con Axum para el diario. SQLite guarda entradas publicadas y borradores. El GET público devuelve metadatos JSON y el Markdown original. Las escrituras requieren un token Bearer de autor. Los slugs se validan, las filas no publicadas quedan ocultas y las migraciones sqlx van dentro del binario. Un binario de seed carga un directorio de contenido una vez con ON CONFLICT DO NOTHING.',
    },
  },
  'a1000001-0000-4000-8000-000000000020': {
    slug: 'devchronicle-docker',
    cover: '/img/projects/devchronicle-docker',
    featured: false,
    summary: {
      en: 'Compose stack for DevChronicle: Angular on nginx, Rust API health check and a same-origin /api proxy.',
      es: 'Stack de Compose para DevChronicle: Angular en nginx, health check de la API en Rust y proxy /api en el mismo origen.',
    },
    description: {
      es: 'Orquestador con Compose para DevChronicle. Compila el cliente Angular en nginx en el puerto 8080, espera el health check de la API en Rust y redirige /api/ en el mismo origen. SQLite vive en el volumen chronicle-data. Un perfil opcional de seed monta frontend/public/content. docker compose down conserva el diario; down -v lo borra.',
    },
  },
  'a1000001-0000-4000-8000-000000000025': {
    slug: 'verbanode-app',
    cover: '/img/projects/verbanode-app',
    featured: false,
    githubUrl: `${GH}/verbaNodeApp`,
    summary: {
      en: 'Angular client that drafts commits, PRs and prompts through a local n8n + LLM workflow — no paid APIs.',
      es: 'Cliente Angular que redacta commits, PRs y prompts con un flujo local de n8n + LLM, sin APIs pagas.',
    },
    description: {
      es: 'Cliente Angular 22 para VerbaNode. Pantallas de Commit, Pull request, Prompt, Git e Historial. Los formularios envían al webhook local de n8n a través de un proxy de desarrollo; la app nunca llama al puerto del modelo. Prompt y Git son solo plantillas. Git escribe listas de comandos y no las ejecuta. La interfaz de historial está lista; falta la tabla de persistencia.',
    },
  },
  'a1000001-0000-4000-8000-000000000024': {
    slug: 'verbanode-n8n',
    cover: '/img/projects/verbanode-n8n',
    featured: false,
    githubUrl: `${GH}/VerbaNode`,
    summary: {
      en: 'n8n workflow that routes VerbaNode drafts to a local LM Studio model or to plain templates.',
      es: 'Flujo de n8n que envía los borradores de VerbaNode a un modelo local en LM Studio o a plantillas.',
    },
    description: {
      es: 'Paquete de flujos de n8n para los borradores de VerbaNode. Un webhook POST /webhook/verba/draft se ramifica por tarea (commit, pr, prompt, git). Commit y PR llaman a LM Studio liquid/lfm2.5-1.2b en el host; prompt y git llenan plantillas sin el modelo. Incluye el flujo importable verba-draft.json y el contrato JSON compartido con el cliente Angular.',
    },
  },
  'a1000001-0000-4000-8000-000000000023': {
    slug: 'verbanode-docker',
    cover: '/img/projects/verbanode-docker',
    featured: false,
    githubUrl: `${GH}/VerbaNode`,
    summary: {
      en: 'Compose setup that runs n8n locally and reaches the host LLM, with named volumes for data and history.',
      es: 'Configuración de Compose que corre n8n localmente y alcanza el LLM del host, con volúmenes para datos e historial.',
    },
    description: {
      es: 'Orquestador con Compose para VerbaNode. Corre solo el servicio n8n en 127.0.0.1:5678 con volúmenes para los datos de n8n y el historial de borradores. LM Studio y la app Angular quedan en el host. El contrato de entorno cubre la clave de cifrado, la URL del webhook y LMSTUDIO_* para que el contenedor alcance el modelo en host.docker.internal:1234.',
    },
  },

  'a1000001-0000-4000-8000-000000000027': {
    slug: 'woodheart-cafe-wiki',
    cover: '/img/projects/woodheart-wiki',
    featured: false,
    title: 'Woodheart Café Wiki',
    githubUrl: null, // private repository (FeithNoir/woodheart-cafe-wiki)
    liveUrl: 'https://woodheart-cafe-wiki.vercel.app/',
    summary: {
      en: 'Public wiki for an original game project: characters, places, timeline and gallery, built from a lore bible that only publishes what is public.',
      es: 'Wiki pública de un proyecto de juego original: personajes, lugares, cronología y galería, generada desde una biblia de lore que solo publica lo público.',
    },
    description: {
      en: 'Single-page wiki for Woodheart Café, an original game project by Feith Noir. Angular 22 with standalone components, signals, the new control flow and lazy routes, in strict TypeScript. A Node data pipeline turns the full lore bible into the app’s JSON, keeping only entries and fields marked public, rewriting disputed facts in neutral terms and adding cross-links between entries. Client-side search, per-route SEO with an OG image, responsive WebP artwork refreshed from DeviantArt via oEmbed, and a forest-café-at-night visual style with reduced-motion support. Deployed on Vercel; Spanish (Colombia) interface.',
      es: 'Wiki de una sola página para Woodheart Café, un proyecto de juego original de Feith Noir. Angular 22 con componentes standalone, signals, el nuevo control flow y rutas lazy, en TypeScript estricto. Un pipeline de datos en Node convierte la biblia completa del lore en el JSON de la app: conserva solo las entradas y campos marcados como públicos, reescribe en tono neutro los hechos en disputa y agrega enlaces cruzados entre entradas. Búsqueda en el cliente, SEO por ruta con imagen OG, ilustraciones WebP responsivas actualizadas desde DeviantArt vía oEmbed y un estilo visual de café en el bosque de noche que respeta el movimiento reducido. Desplegada en Vercel; interfaz en español (Colombia).',
    },
    caseStudy: {
      context: {
        en: 'The project’s lore bible mixes public canon with spoilers saved for the game. The wiki had to show the world and its characters without ever shipping that reserved material.',
        es: 'La biblia de lore del proyecto mezcla canon público con spoilers guardados para el juego. La wiki tenía que mostrar el mundo y sus personajes sin publicar nunca ese material reservado.',
      },
      built: {
        en: [
          'Character pages with work aliases, facts, relationships and artwork; places as a tree from kingdom to café corner; factions, timeline and glossary.',
          'Client-side search across every entry, accent- and case-insensitive.',
          'Gallery of SFW artwork credited and linked to its original posts, with an accessible lightbox; characters without public art get a themed placeholder portrait.',
          'Per-route title, description, canonical and Open Graph tags; sitemap and 404 page; SPA rewrite on Vercel so deep links reload.',
        ],
        es: [
          'Fichas de personaje con alias de trabajo, datos, relaciones e ilustraciones; lugares en árbol del reino al rincón del café; facciones, cronología y glosario.',
          'Búsqueda en el cliente sobre todas las entradas, sin importar tildes ni mayúsculas.',
          'Galería de ilustraciones SFW con crédito y enlace a su publicación original, con visor accesible; los personajes sin arte público usan un retrato de reemplazo en el estilo del sitio.',
          'Título, descripción, canónica y Open Graph por ruta; sitemap y página 404; rewrite SPA en Vercel para que los enlaces profundos recarguen.',
        ],
      },
      decisions: {
        en: [
          'Visibility is filtered at build time, not in the UI: reserved data never reaches the bundle, and the raw lore stays outside the repository.',
          'A build test scans the production output against hashed fingerprints of the reserved text, so leaks fail CI without storing the secrets themselves.',
          'An editorial layer, versioned next to the code, records which disputed facts are hidden or rephrased.',
          'Vitest unit tests, Playwright end-to-end tests with axe (no serious issues) on desktop and mobile, ESLint and GitHub Actions CI.',
        ],
        es: [
          'La visibilidad se filtra al generar los datos, no en la interfaz: lo reservado nunca llega al bundle y el lore crudo queda fuera del repositorio.',
          'Un test revisa el build de producción contra huellas (hashes) del texto reservado, así una filtración rompe el CI sin guardar los secretos.',
          'Una capa editorial, versionada junto al código, registra qué hechos en disputa se ocultan o se reformulan.',
          'Tests unitarios con Vitest, end-to-end con Playwright y axe (sin problemas graves) en escritorio y móvil, ESLint y CI en GitHub Actions.',
        ],
      },
      status: {
        en: 'Live on Vercel. Private code. Interface in Spanish.',
        es: 'Publicada en Vercel. Código privado. Interfaz en español.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000028': {
    slug: 'vengajustilolisalvz',
    cover: '/img/projects/vengajusti',
    featured: false,
    title: 'VengaJustiLolis Alv Z',
    githubUrl: 'https://github.com/HugoFernandoColmenares/VengaJustiLolisAlvZNg',
    liveUrl: 'https://hugofernandocolmenares.github.io/VengaJustiLolisAlvZNg/',
    summary: {
      en: 'Meta-fiction of a tabletop role-playing group turned WhatsApp group: annual awards with voting, posts and the lore of the Rift, in one Angular 22 app.',
      es: 'Meta-ficción de un grupo de rol de mesa convertido en grupo de WhatsApp: premios anuales con votación, posts y el lore de la Grieta en una sola app Angular 22.',
    },
    description: {
      en: 'Site for VengaJustiLolis Alv Z, the meta-fiction of a tabletop role-playing group that became a WhatsApp group. It merges two older sites (a comic-style awards page and a lore page) into one Angular 22 app with standalone components, signals and lazy routes. Annual awards voting and posts sit behind a swappable backend interface ready for Firebase (Firestore + Google Auth, one vote per person, category and year enforced by security rules); without configuration it runs in demo mode on localStorage. Results charts are accessible HTML lists, header art is pure CSS with no hotlinked images, and the site has full Open Graph tags for WhatsApp previews, reduced-motion support and no horizontal scroll from 320 px. Deployed on GitHub Pages through GitHub Actions; Spanish (Latin America) interface.',
      es: 'Sitio de VengaJustiLolis Alv Z, la meta-ficción de un grupo de rol de mesa que terminó convertido en grupo de WhatsApp. Une dos sitios anteriores (una página de premios estilo cómic y otra de lore) en una sola app Angular 22 con componentes standalone, signals y rutas lazy. La votación de los premios anuales y los posts van detrás de una interfaz de backend intercambiable lista para Firebase (Firestore + Auth con Google, un voto por persona, categoría y año validado por reglas de seguridad); sin configuración funciona en modo demo con localStorage. Los gráficos de resultados son listas HTML accesibles, el arte de las cabeceras es CSS puro sin imágenes de terceros y el sitio tiene Open Graph completo para la vista previa en WhatsApp, soporte de movimiento reducido y cero scroll horizontal desde 320 px. Publicado en GitHub Pages con GitHub Actions; interfaz en español latino.',
    },
    caseStudy: {
      context: {
        en: 'The group had two disconnected sites: a comic-style awards page with strong identity but layout and accessibility issues, and a lore page built on a generic template with placeholders. It needed one site, a way to vote each year and a place for posts.',
        es: 'El grupo tenía dos sitios desconectados: una página de premios estilo cómic con mucha identidad pero problemas de maquetación y accesibilidad, y una de lore hecha sobre una plantilla genérica con placeholders. Hacía falta un solo sitio, una forma de votar cada año y un lugar para posts.',
      },
      built: {
        en: [
          '2025 awards results with highlighted winners, accessible bar charts and the group’s comments in chat bubbles.',
          'Annual voting with one vote per person and category, posts with detail pages and an admin area to create categories.',
          'Lore of the Rift, characters and factions migrated from the old site in the same comic visual style.',
          'Responsive menu with aria-expanded and Esc to close, skip link, visible focus, per-route titles and Open Graph/Twitter tags.',
        ],
        es: [
          'Resultados de los premios 2025 con ganador destacado, gráficos de barras accesibles y los comentarios del grupo en burbujas de chat.',
          'Votación anual con un voto por persona y categoría, posts con página de detalle y un área de admin para crear categorías.',
          'Lore de la Grieta, personajes y facciones migrados del sitio anterior con el mismo estilo cómic.',
          'Menú responsivo con aria-expanded y Esc para cerrar, enlace para saltar al contenido, foco visible, títulos por ruta y etiquetas Open Graph/Twitter.',
        ],
      },
      decisions: {
        en: [
          'Components only inject a Backend token: Firebase is lazy-loaded only when configured, so demo mode ships without the SDK.',
          'The Firebase web config stays out of the repository and is injected at build time from GitHub Actions secrets.',
          'Charts in HTML instead of canvas libraries, and CSS art instead of hotlinked images with expiring URLs.',
          'Vitest unit tests, Playwright and axe checks at 320–1440 px, and a per-route index.html so GitHub Pages deep links return 200.',
        ],
        es: [
          'Los componentes solo inyectan un token Backend: Firebase se carga de forma diferida solo si hay configuración, así el modo demo no descarga el SDK.',
          'La config web de Firebase queda fuera del repositorio y se inyecta al compilar desde los secrets de GitHub Actions.',
          'Gráficos en HTML en vez de librerías de canvas, y arte en CSS en vez de imágenes enlazadas con URLs que caducan.',
          'Tests unitarios con Vitest, revisión con Playwright y axe de 320 a 1440 px, e index.html por ruta para que los enlaces profundos en GitHub Pages respondan 200.',
        ],
      },
      status: {
        en: 'Live on GitHub Pages in demo mode; Firebase connection pending. Open source. Interface in Spanish.',
        es: 'Publicado en GitHub Pages en modo demo; falta conectar Firebase. Código abierto. Interfaz en español.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000029': {
    slug: 'linkshelf',
    cover: '/img/projects/linkshelf',
    featured: false,
    title: 'LinkShelf',
    githubUrl: `${GH}/LinkShelf`,
    liveUrl: 'https://linkshelf-hugo.web.app',
    summary: {
      en: 'Personal link manager with a browser extension: saves, cleans and deduplicates TLDR articles in one cloud library instead of browser bookmarks.',
      es: 'Gestor personal de enlaces con extensión de navegador: guarda, limpia y deduplica artículos de TLDR en una biblioteca en la nube en vez de los favoritos.',
    },
    description: {
      en: 'Personal link manager for the articles that pile up from the TLDR newsletter. An Angular 22 web app searches, filters, edits and cleans the collection; a WXT browser extension (Chrome, Edge, Brave, Firefox) saves the current tab in one click or from the context menu. A shared @linkshelf/core package normalizes URLs on the client: it strips utm_*, fbclid and gclid, unwraps TLDR tracking redirects without network calls and uses the SHA-256 of the normalized URL as the Firestore document id, so exact duplicates are impossible by construction; near-duplicates are flagged by title similarity before saving. Cloud Firestore and Google Auth on the free Spark plan; pnpm monorepo with Firestore rules tested against the emulators.',
      es: 'Gestor personal de enlaces para los artículos que se acumulan del newsletter TLDR. Una web en Angular 22 busca, filtra, edita y limpia la colección; una extensión WXT (Chrome, Edge, Brave, Firefox) guarda la pestaña actual en un clic o desde el menú contextual. Un paquete compartido @linkshelf/core normaliza las URL en el cliente: quita utm_*, fbclid y gclid, desenvuelve las redirecciones de tracking de TLDR sin red y usa el SHA-256 de la URL normalizada como id del documento en Firestore, así los duplicados exactos son imposibles por construcción; los casi duplicados se avisan por similitud de títulos antes de guardar. Cloud Firestore y Auth con Google en el plan gratuito Spark; monorepo con pnpm y reglas de Firestore probadas contra los emuladores.',
    },
    caseStudy: {
      context: {
        en: 'Hundreds of TLDR bookmarks had grown out of control: the same URL with different utm_* parameters, with or without www, wrapped in newsletter redirects, and tied to a single browser.',
        es: 'Cientos de favoritos de TLDR habían crecido sin control: la misma URL con distintos utm_*, con o sin www, envuelta en redirecciones del newsletter y atada a un solo navegador.',
      },
      built: {
        en: [
          'Library with categories, secondary tags and filters by domain, tag and date.',
          'Save flow that cleans the URL, suggests a category by rules and warns about exact and near duplicates.',
          'Browser extension to save the current tab or a link from the context menu.',
        ],
        es: [
          'Biblioteca con categorías, etiquetas secundarias y filtros por dominio, etiqueta y fecha.',
          'Flujo de guardado que limpia la URL, sugiere categoría por reglas y avisa de duplicados exactos y cercanos.',
          'Extensión de navegador para guardar la pestaña actual o un enlace desde el menú contextual.',
        ],
      },
      decisions: {
        en: [
          'Document id = SHA-256 of the normalized URL, so the database itself rejects duplicates.',
          'All normalization runs on the client in a shared package used by the web app and the extension.',
          'Firebase web config stays out of the repository; local development and tests use the demo-linkshelf emulators.',
        ],
        es: [
          'Id del documento = SHA-256 de la URL normalizada, así la propia base rechaza duplicados.',
          'Toda la normalización corre en el cliente en un paquete compartido por la web y la extensión.',
          'La config web de Firebase queda fuera del repo; el desarrollo local y los tests usan los emuladores demo-linkshelf.',
        ],
      },
      status: {
        en: 'MVP live on Firebase Hosting (https://linkshelf-hugo.web.app) with demo mode in the browser and personal mode behind an allowlist. Open source. Interface in Spanish.',
        es: 'MVP en Firebase Hosting (https://linkshelf-hugo.web.app), con modo demo en el navegador y modo personal con lista de acceso. Código abierto. Interfaz en español.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000030': {
    slug: 'periodico-ia',
    cover: '/img/projects/periodico-ia',
    featured: false,
    title: 'El Periódico de la IA',
    githubUrl: `${GH}/periodico-ia`,
    liveUrl: null, // runs locally; not deployed
    summary: {
      en: 'Full-stack AI newspaper: Fastify aggregates 15 sources and an Angular 22 front page ranks news on on-device AI and small models.',
      es: 'Periódico de IA full-stack: Fastify reúne 15 fuentes y una portada en Angular 22 ordena las noticias de IA en el dispositivo y modelos pequeños.',
    },
    description: {
      en: 'Digital newspaper that gathers the most important artificial intelligence news, focused on on-device AI and small models, plus a “what to learn” section aimed at the job market. A Node/Fastify API refreshes around 15 public sources (arXiv, Hacker News and others) on a schedule, scores each article and explains why it was picked; an Angular 22 client renders a classic broadsheet front page with sections for on-device AI, models, research, industry and tools, plus search and a manual refresh.',
      es: 'Periódico digital que reúne las noticias más importantes de inteligencia artificial, con foco en IA en el dispositivo y modelos pequeños, y una sección de qué aprender para el mercado laboral. Una API en Node/Fastify actualiza unas 15 fuentes públicas (arXiv, Hacker News y otras) de forma programada, puntúa cada artículo y explica por qué se eligió; un cliente en Angular 22 muestra una portada de periódico clásico con secciones de IA en el dispositivo, modelos, investigación, industria y herramientas, además de búsqueda y actualización manual.',
    },
    caseStudy: {
      context: {
        en: 'AI news moves too fast to follow source by source; the goal was one daily front page about the part that matters for local, small models, with a clear reason for each pick.',
        es: 'Las noticias de IA van demasiado rápido para seguirlas fuente por fuente; la idea era una portada diaria sobre lo que importa para modelos pequeños y locales, con una razón clara para cada elección.',
      },
      built: {
        en: [
          'Fastify API that aggregates and scores articles from public feeds on a schedule.',
          'Broadsheet-style front page with sections, search and “why is this here?” explanations.',
          'Curated learning roadmap stored as versioned JSON content.',
        ],
        es: [
          'API en Fastify que reúne y puntúa artículos de feeds públicos de forma programada.',
          'Portada estilo periódico con secciones, búsqueda y explicaciones de “¿por qué está aquí?”.',
          'Ruta de aprendizaje curada guardada como contenido JSON versionado.',
        ],
      },
      decisions: {
        en: [
          'Transparent ranking: every article shows the score and the reason it was selected.',
          'Content and learning roadmap live in the repository, so they are reviewed like code.',
        ],
        es: [
          'Ranking transparente: cada artículo muestra su puntaje y la razón por la que se eligió.',
          'El contenido y la ruta de aprendizaje viven en el repositorio y se revisan como código.',
        ],
      },
      status: {
        en: 'Runs locally (API + web); no public demo yet. Open source. Interface in Spanish.',
        es: 'Corre en local (API + web); todavía sin demo pública. Código abierto. Interfaz en español.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000031': {
    slug: 'da-metricas',
    cover: '/img/projects/da-metricas',
    featured: false,
    title: 'DA Métricas',
    githubUrl: 'https://github.com/FeithNoir/da-metricas',
    liveUrl: null, // runs locally; not deployed
    summary: {
      en: 'Public DeviantArt metrics without the official API: gallery sync, SQLite history and statistics explained in plain Spanish.',
      es: 'Métricas públicas de DeviantArt sin la API oficial: sincroniza la galería, guarda historial en SQLite y explica las estadísticas en español sencillo.',
    },
    description: {
      en: 'Full-stack app that measures the public performance of a DeviantArt artist’s works without the official API. It syncs the gallery from the public RSS feed and oEmbed, keeps a metrics history in SQLite and presents a statistical analysis explained in plain Spanish: descriptives, engagement, outliers, correlations, tags, dates, age and growth, also by franchise and character. A Trends section measures the most recent and most popular works on the platform and contrasts them with the gallery, with rule-based tips that show their figures and confidence. Angular 22 + Node 24 + Fastify; polite requests with retries, cache and concurrency limits.',
      es: 'Aplicación full-stack que mide el rendimiento público de las obras de un artista de DeviantArt sin la API oficial. Sincroniza la galería desde el feed RSS público y oEmbed, guarda un historial de métricas en SQLite y presenta un análisis estadístico explicado en español sencillo: descriptivos, interacción, atípicos, correlaciones, etiquetas, fechas, antigüedad y crecimiento, también por franquicia y personaje. La sección Tendencias mide las obras más recientes y más populares de la plataforma y las contrasta con la galería, con consejos basados en reglas que muestran sus cifras y su confianza. Angular 22 + Node 24 + Fastify; peticiones respetuosas con reintentos, caché y límites de concurrencia.',
    },
    caseStudy: {
      context: {
        en: 'DeviantArt shows per-work numbers but no history or analysis, and its official API needs app credentials. The goal was honest insight from public data only.',
        es: 'DeviantArt muestra cifras por obra pero no historial ni análisis, y su API oficial pide credenciales de app. La meta era sacar conclusiones honestas solo con datos públicos.',
      },
      built: {
        en: [
          'Gallery sync from the public feed and oEmbed, with the work page as a fallback.',
          'Statistics dashboard with plain-language explanations and a glossary.',
          'Trends benchmark against recent and popular works, with rule-based advice.',
          'Scheduled automatic sync, at most every 6 hours.',
        ],
        es: [
          'Sincronización de la galería desde el feed público y oEmbed, con la página de la obra como respaldo.',
          'Panel de estadísticas con explicaciones en lenguaje sencillo y un diccionario.',
          'Comparativa de Tendencias contra obras recientes y populares, con consejos por reglas.',
          'Sincronización automática programada, como mucho cada 6 horas.',
        ],
      },
      decisions: {
        en: [
          'No official API and no accounts: only public endpoints, with pauses, retries and caching.',
          'Every tip shows the numbers and confidence behind it instead of opaque scores.',
          'Server tests run against trimmed real response fixtures and a simulated DeviantArt.',
        ],
        es: [
          'Sin API oficial ni cuentas: solo endpoints públicos, con pausas, reintentos y caché.',
          'Cada consejo muestra las cifras y la confianza que lo respaldan en vez de puntajes opacos.',
          'Los tests del servidor usan fixtures reales recortadas y un DeviantArt simulado.',
        ],
      },
      status: {
        en: 'Runs locally; no public demo. Open source. Interface in Spanish.',
        es: 'Corre en local; sin demo pública. Código abierto. Interfaz en español.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000032': {
    slug: 'liquidharness',
    cover: '/img/projects/liquidharness',
    featured: false,
    title: 'LiquidHarness',
    githubUrl: `${GH}/LiquidHarness`,
    liveUrl: null, // CLI, nothing to host
    summary: {
      en: 'Local-first agent runtime in Go for Liquid AI LFM2.5: file tools behind a policy engine, explicit approvals, a workspace jail and an audit log.',
      es: 'Runtime de agentes local en Go para Liquid AI LFM2.5: herramientas de archivos tras un motor de políticas, aprobaciones explícitas, jaula de workspace y auditoría.',
    },
    description: {
      en: 'Single-binary agent harness that runs Liquid AI LFM2.5 on your own computer. It reads, searches, summarizes and edits the files you point it at, with explicit approvals, a workspace jail and a full audit trail; no cloud account and no data leaves the machine unless asked. ask and run --print talk to an OpenAI-compatible LFM2.5 backend with SSE streaming, budget and loop detection, context trimming and parallel read-only tools; write tools are confined to the workspace and every decision is appended to a JSONL audit log. The model manager downloads, resumes and verifies GGUF weights, and doctor checks config, paths, permissions and model connectivity.',
      es: 'Harness de agentes en un solo binario que ejecuta Liquid AI LFM2.5 en tu propio equipo. Lee, busca, resume y edita los archivos que le indiques, con aprobaciones explícitas, una jaula de workspace y auditoría completa; sin cuenta en la nube y sin que ningún dato salga del equipo salvo que lo pidas. ask y run --print hablan con un backend LFM2.5 compatible con OpenAI con streaming SSE, presupuesto y detección de bucles, recorte de contexto y herramientas de solo lectura en paralelo; las de escritura quedan confinadas al workspace y cada decisión se agrega a un log de auditoría JSONL. El gestor de modelos descarga, reanuda y verifica pesos GGUF, y doctor revisa configuración, rutas, permisos y conexión con el modelo.',
    },
    caseStudy: {
      context: {
        en: 'Small local models are good enough for file chores, but most agent tools assume a cloud account and broad machine access. LiquidHarness keeps the model and the data local and makes every risky action explicit.',
        es: 'Los modelos pequeños locales alcanzan para tareas con archivos, pero la mayoría de agentes asumen una cuenta en la nube y acceso amplio al equipo. LiquidHarness mantiene modelo y datos en local y vuelve explícita cada acción riesgosa.',
      },
      built: {
        en: [
          'CLI with version, config, doctor, policy, models, ask and run commands.',
          'Agent turn with streaming, budgets, loop detection and extractive compaction.',
          'Policy engine with risk levels (R0–R2) and ask/allow modes for each tool.',
        ],
        es: [
          'CLI con los comandos version, config, doctor, policy, models, ask y run.',
          'Turno de agente con streaming, presupuestos, detección de bucles y compactación extractiva.',
          'Motor de políticas con niveles de riesgo (R0–R2) y modos ask/allow por herramienta.',
        ],
      },
      decisions: {
        en: [
          'Every path is resolved through the workspace jail in code, not by convention.',
          'Shell and network tools are disabled by default; writes require approval.',
          'One Go binary with no runtime dependencies; CI on every push.',
        ],
        es: [
          'Cada ruta se resuelve a través de la jaula del workspace en código, no por convención.',
          'Las herramientas de shell y red vienen desactivadas; las escrituras piden aprobación.',
          'Un solo binario en Go sin dependencias en tiempo de ejecución; CI en cada push.',
        ],
      },
      status: {
        en: 'In development (safe-execution phase complete); storage, TUI and installers pending. Open source (Apache-2.0).',
        es: 'En desarrollo (fase de ejecución segura completa); faltan almacenamiento, TUI e instaladores. Código abierto (Apache-2.0).',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000033': {
    slug: 'duelists-forge',
    cover: '/img/projects/duelists-forge',
    featured: false,
    title: "Duelist's Forge",
    githubUrl: 'https://github.com/FeithNoir/DuelistsForge',
    liveUrl: 'https://feithnoir.github.io/DuelistsForge/',
    summary: {
      en: 'Custom Yu-Gi-Oh!-style card maker with live preview, 3D flip and PNG download, bilingual and keyboard accessible.',
      es: 'Creador de cartas estilo Yu-Gi-Oh! con vista previa en vivo, giro 3D y descarga en PNG, bilingüe y accesible con teclado.',
    },
    description: {
      en: 'Interactive web app to create, preview and download custom Yu-Gi-Oh!-style cards. An editor groups core info, monster specs and visuals and text, while the card updates live with an immersive 3D flip effect; the finished card downloads as an image. Spanish/English interface, keyboard support (Tab focuses and flips the card) and no backend. Published on GitHub Pages; an Angular 22 rebuild with a migration tutorial is in review.',
      es: 'Aplicación web interactiva para crear, previsualizar y descargar cartas personalizadas estilo Yu-Gi-Oh!. Un editor agrupa información básica, datos de monstruo y visuales y texto, mientras la carta se actualiza en vivo con un efecto de giro 3D; la carta terminada se descarga como imagen. Interfaz en español e inglés, soporte de teclado (Tab enfoca y gira la carta) y sin backend. Publicada en GitHub Pages; una reconstrucción en Angular 22 con tutorial de migración está en revisión.',
    },
  },

  'a1000001-0000-4000-8000-000000000037': {
    slug: 'onirifix',
    cover: '/img/projects/onirifix',
    featured: false,
    title: 'OniriFix',
    githubUrl: 'https://github.com/FeithNoir/OniriFix',
    liveUrl: null,
    summary: {
      en: 'Offline deterministic editorial corrector for Spanish fiction: L1/L2/L3 rules, desktop GUI and CLI, PDF in and out.',
      es: 'Corrector editorial offline y determinista para ficción en español: reglas L1/L2/L3, GUI de escritorio y CLI, PDF de entrada y salida.',
    },
    description: {
      en: 'Desktop and CLI tool that reads Spanish fiction manuscripts (PDF or Markdown) and applies deterministic L1/L2/L3 rules for accents, dialogue dashes, punctuation and repeated paragraphs, while leaving creative choices to the author. Built with Python 3.11, PySide6 (TagFlow-like UI), Click/Rich and SQLite. Exports corrected manuscripts and reports as PDF. Fire-tested on a ~223,000-word novel: analysis in about 4 seconds.',
      es: 'Corrector editorial offline para ficción en español. Lee manuscritos en PDF o Markdown, aplica reglas deterministas L1/L2/L3 (tildes, diálogos con raya, puntuación, repeticiones) y deja las decisiones creativas al autor. Interfaz de escritorio con PySide6 al estilo TagFlow, CLI con Click/Rich y exportación a PDF. Probado con una novela de unas 223.000 palabras: analiza en unos 4 segundos.',
    },
    caseStudy: {
      context: {
        en: 'Spanish fiction editing piles up mechanical work (accents, dialogue dashes, punctuation) that a writer should not have to hunt by hand before the creative pass.',
        es: 'La edición de ficción en español acumula trabajo mecánico (tildes, rayas de diálogo, puntuación) que el autor no debería cazar a mano antes del pase creativo.',
      },
      built: {
        en: [
          'Rule engine with L1 (auto), L2 (assisted) and L3 (report-only) levels and per-finding accept/reject.',
          'PySide6 desktop UI with progress, cancel, chapter jump and "safe L2" batch apply; Click/Rich CLI.',
          'PDF/Markdown input and PDF report + corrected manuscript export; SQLite register for glossaries.',
        ],
        es: [
          'Motor de reglas con niveles L1 (auto), L2 (asistido) y L3 (solo aviso) y aceptar/rechazar por hallazgo.',
          'Interfaz de escritorio PySide6 con progreso, cancelar, salto a capítulo y lote «L2 seguras»; CLI Click/Rich.',
          'Entrada PDF/Markdown y exportación de informe + manuscrito corregido en PDF; registro SQLite para glosarios.',
        ],
      },
      decisions: {
        en: [
          'Deterministic rules only: no generative AI rewrites the prose.',
          'Creative continuity, POV and sense-dependent tú/tu or por qué/porque stay with the author.',
          'Manuscripts and editorial reports stay out of the public repo (.gitignore).',
        ],
        es: [
          'Solo reglas deterministas: ninguna IA generativa reescribe la prosa.',
          'La continuidad creativa, el punto de vista y tú/tu o por qué/porque según el sentido quedan en el autor.',
          'Los manuscritos y los informes editoriales quedan fuera del repo público (.gitignore).',
        ],
      },
      status: {
        en: 'Completed MVP with desktop GUI, CLI and PDF export. Open source (MIT). No live web demo (desktop app).',
        es: 'MVP completo con GUI de escritorio, CLI y exportación PDF. Código abierto (MIT). Sin demo web (app de escritorio).',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000038': {
    slug: 'bookpublisher',
    cover: '/img/projects/bookpublisher',
    featured: false,
    title: 'BookPublisher',
    githubUrl: 'https://github.com/FeithNoir/BookPublisher',
    liveUrl: null,
    summary: {
      en: 'Local studio that turns PDF into Word or Markdown and exports long books to PDF with four typographic themes, chapter-parallel cache, progress and cancel.',
      es: 'Estudio local de maquetación que convierte PDF a Word o Markdown y exporta libros largos a PDF con cuatro temas tipográficos, caché por capítulo, progreso y cancelación.',
    },
    description: {
      en: 'Local layout studio for books, novels, guides and manuals. Imports a PDF and converts it to Markdown or Word, and exports Markdown, plain text or Word to print-quality PDF with the Códice, Novela clásica, Manual técnico and Sencillo themes. Angular 22 studio and a FastAPI + Typst + PyMuPDF engine. Export runs per chapter in parallel, with a cache, progress and cancel: a 683-page novel completes in about 1.9 s.',
      es: 'Estudio local de maquetación de libros, novelas, guías y manuales. Importa un PDF y lo convierte a Markdown o Word, y exporta Markdown, texto plano o Word a PDF con los temas Códice, Novela clásica, Manual técnico y Sencillo. Interfaz en Angular 22 y motor FastAPI + Typst + PyMuPDF. La exportación corre por capítulos en paralelo, con caché, progreso y cancelación: una novela de 683 páginas sale en unos 1,9 s.',
    },
    caseStudy: {
      context: {
        en: 'Laying out a long novel, guide or manual as a print-quality PDF, or recovering an existing PDF as Markdown or Word, gets frustrating when export is slow and cannot be canceled.',
        es: 'Maquetar una novela, guía o manual largo como PDF de imprenta, o recuperar un PDF existente como Markdown o Word, se vuelve frustrante si la exportación es lenta y no se puede cancelar.',
      },
      built: {
        en: [
          'PDF import to Markdown and Word that keeps titles, paragraphs, italics, bold, small caps, lists, tables, notes and images, and strips headers, footers, page numbers and broken hyphenation.',
          'Four typographic themes (Códice, Novela clásica, Manual técnico, Sencillo) composed with Typst; also export to Word or Markdown.',
          'Angular 22 studio and FastAPI engine; chapter-parallel export with cache, progress, remaining time and immediate cancel.',
        ],
        es: [
          'Importación de PDF a Markdown y Word que conserva títulos, párrafos, cursivas, negritas, versalitas, listas, tablas, notas e imágenes, y quita cabeceras, pies, números de página y palabras partidas.',
          'Cuatro temas tipográficos (Códice, Novela clásica, Manual técnico, Sencillo) compuestos con Typst; también exporta a Word o Markdown.',
          'Estudio en Angular 22 y motor FastAPI; exportación por capítulos en paralelo, con caché, progreso, tiempo restante y cancelación inmediata.',
        ],
      },
      decisions: {
        en: [
          'Everything is processed on the computer you run it on; nothing is uploaded to a server.',
          'A per-chapter cache so a 683-page novel exports in about 1.9 s and a repeat takes about 0.2 s.',
          'Public samples are public-domain or written for the project (Don Quijote); private manuscripts stay out of the repo.',
        ],
        es: [
          'Todo se procesa en el equipo del usuario; nada se sube a un servidor.',
          'Caché por capítulo: una novela de 683 páginas se exporta en unos 1,9 s y repetir tarda unos 0,2 s.',
          'Las muestras públicas son de dominio público o escritas para el proyecto (Don Quijote); los manuscritos privados quedan fuera del repo.',
        ],
      },
      status: {
        en: 'Completed local studio with PDF import and PDF/Word/Markdown export. Open source (MIT). No live web demo (runs locally).',
        es: 'Estudio local completo, con importación de PDF y exportación a PDF, Word o Markdown. Código abierto (MIT). Sin demo web (corre en local).',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000039': {
    slug: 'epibio',
    cover: '/img/projects/epibio',
    featured: false,
    title: 'EpiBio',
    githubUrl: `${GH}/EpiBio`,
    liveUrl: null,
    summary: {
      en: 'Reproducible Python pipeline that compares 16S microbial communities on corroded seafloor steel and surrounding sediment, using public MGnify and ENA data.',
      es: 'Pipeline reproducible en Python que compara comunidades microbianas 16S del acero corroído en el fondo marino y del sedimento, con datos públicos de MGnify y la ENA.',
    },
    description: {
      en: 'Python pipeline that downloads the MGnify SSU table and the ENA amplicon metadata without an API key, groups reads by genus, computes relative abundances and applies rarefaction, alpha and beta diversity (Bray-Curtis), PCoA and PERMANOVA with scikit-bio. It writes interactive plotly HTML charts and a console summary. Based on Rajala et al. (Microbiome, 2022) on sulfate-dependent corrosion of mild steel in the deep sea. Fixed seed and 8 pytest tests.',
      es: 'Pipeline en Python que descarga sin clave la tabla SSU de MGnify y los metadatos de amplicón de la ENA, agrupa por género, calcula abundancias relativas y aplica rarefacción, diversidad alfa y beta (Bray-Curtis), PCoA y PERMANOVA con scikit-bio. Genera gráficas HTML interactivas con plotly y un resumen en consola. Parte del estudio de Rajala et al. (Microbiome, 2022) sobre la corrosión del acero en el mar profundo. Semilla fija y 8 pruebas con pytest.',
    },
    caseStudy: {
      context: {
        en: 'Comparing the microbiome of corroded steel chains with the sediment around them usually means a pile of one-off notebooks. The goal was a pipeline anyone can rerun from public data and check against the published report.',
        es: 'Comparar el microbioma de cadenas de acero corroídas con el sedimento que las rodea suele terminar en una pila de notebooks sueltos. La meta fue un pipeline que cualquiera pueda repetir con datos públicos y contrastar con el informe publicado.',
      },
      built: {
        en: [
          'Download of the MGnify SSU table and ENA metadata with httpx, no account or key required.',
          'Lineage parsing, genus grouping and relative abundances with pandas.',
          'Rarefaction, alpha diversity, Bray-Curtis, PCoA and PERMANOVA with scikit-bio; interactive plotly charts and a console summary.',
        ],
        es: [
          'Descarga de la tabla SSU de MGnify y de los metadatos de la ENA con httpx, sin cuenta ni clave.',
          'Partición del linaje taxonómico, agrupación por género y abundancias relativas con pandas.',
          'Rarefacción, diversidad alfa, Bray-Curtis, PCoA y PERMANOVA con scikit-bio; gráficas interactivas con plotly y resumen en consola.',
        ],
      },
      decisions: {
        en: [
          'One module per responsibility (download, taxonomy, diversity, charts, report) and pure functions, so each step can be tested on its own.',
          'Fixed seed (SEMILLA = 42) and a DESCARGAS.txt log so a run can be reproduced.',
          'The data belongs to EMBL-EBI and the study authors: the repo cites it and keeps the downloaded files out of git.',
        ],
        es: [
          'Un módulo por responsabilidad (descarga, taxonomía, diversidad, gráficas, reporte) y funciones puras, para probar cada paso por separado.',
          'Semilla fija (SEMILLA = 42) y bitácora DESCARGAS.txt para poder repetir una corrida.',
          'Los datos son de EMBL-EBI y de los autores del estudio: el repo los cita y deja los archivos descargados fuera de git.',
        ],
      },
      status: {
        en: 'Completed first version (0.1.0) with a verified end-to-end run: Desulfovibrio dominates the chains and PC1 (about 64.7 %) separates sediment from chain samples. Open source (MIT). No live web demo (runs locally).',
        es: 'Primera versión (0.1.0) completa, con una corrida de punta a punta verificada: Desulfovibrio domina en las cadenas y PC1 (cerca del 64,7 %) separa el sedimento de las cadenas. Código abierto (MIT). Sin demo web (corre en local).',
      },
    },
    related: [
      {
        label: 'DevChronicle: comparar comunidades microbianas con pandas y scikit-bio',
        url: 'https://devchronicle-hugo.web.app/post/comparar-comunidades-microbianas-acero-corroido-sedimento-pandas-scikit-bio',
      },
    ],
  },

  'a1000001-0000-4000-8000-000000000040': {
    slug: 'atelier-criollo',
    cover: '/img/projects/atelier-criollo',
    featured: false,
    title: 'Atelier Criollo',
    githubUrl: null, // private repository (FeithNoir/Atelier-Criollo): demo only
    liveUrl: 'https://ateliercriollo.vercel.app/',
    summary: {
      en: 'Local-first 3D floor planner and interior editor with a Colombian Criollo Art Deco look: 2D blueprint plus cel-shaded 3D view, themed interiors and multi-room floors.',
      es: 'Planificador de planos e interiores 3D local-first con estética Art Déco criolla colombiana: plano 2D y vista 3D cel-shaded, interiores temáticos y pisos con varias habitaciones.',
    },
    description: {
      en: 'Browser floor planner and interior editor that keeps everything on your device. Walls, furniture, glass, plants, décor and lights are edited in a 2D blueprint and in a WebGL 3D view with stylized cel-shaded rendering. It has themed interior templates (Café, Salón, Botanical, Atelier), multi-room floors with stairs, procedural materials, day and night lighting, and local drafts and named projects in IndexedDB with JSON import and export. An MCP surface over HTTP and stdio lets external clients inspect and change the scene. React, Three.js and Zustand, with an Express server.',
      es: 'Planificador de planos e interiores en el navegador que guarda todo en el equipo. Muros, muebles, vidrios, plantas, decoración y luces se editan en un plano 2D y en una vista 3D con WebGL y render cel-shaded estilizado. Incluye plantillas de interiores temáticas (Café, Salón, Botánico, Atelier), pisos con varias habitaciones y escaleras, materiales procedurales, luz de día y de noche, y borradores y proyectos con nombre en IndexedDB con importación y exportación JSON. Una interfaz MCP por HTTP y stdio permite que clientes externos inspeccionen y modifiquen la escena. React, Three.js y Zustand, con un servidor Express.',
    },
    caseStudy: {
      context: {
        en: 'Laying out rooms in a floor-plan tool usually means a flat drawing that says little about how the space will feel. The idea was an editor where the same plan is also a lit 3D scene with its own visual identity.',
        es: 'Distribuir habitaciones en una herramienta de planos suele dar un dibujo plano que dice poco de cómo se sentirá el espacio. La idea fue un editor donde el mismo plano también sea una escena 3D iluminada y con identidad visual propia.',
      },
      built: {
        en: [
          'Dual 2D blueprint and 3D WebGL editing of walls, furniture, glass, plants, décor and lights, with themed interiors and multi-room floors.',
          'Procedural materials, day and night toon ramps and lighting moods in Three.js.',
          'Local persistence in IndexedDB (drafts, named projects, JSON import and export) and an MCP HTTP and stdio surface for external clients.',
        ],
        es: [
          'Edición dual: plano 2D y vista 3D con WebGL de muros, muebles, vidrios, plantas, decoración y luces, con interiores temáticos y pisos de varias habitaciones.',
          'Materiales procedurales, rampas toon de día y de noche y ambientes de luz en Three.js.',
          'Persistencia local en IndexedDB (borradores, proyectos con nombre, importación y exportación JSON) y una interfaz MCP por HTTP y stdio para clientes externos.',
        ],
      },
      decisions: {
        en: [
          'Local-first: drafts and projects live in the browser, with no account and no upload.',
          'Collision rules keep a 12 cm clearance between objects and stop furniture from overlapping walls.',
          'The repository is private, so the portfolio links only the live demo.',
        ],
        es: [
          'Local-first: los borradores y proyectos viven en el navegador, sin cuenta y sin subir nada.',
          'Reglas de colisión que mantienen 12 cm de separación entre objetos e impiden que los muebles se monten sobre los muros.',
          'El repositorio es privado, así que el portafolio enlaza solo la demo en vivo.',
        ],
      },
      status: {
        en: 'In progress: editor, interiors, floors, local storage and MCP work; polish items remain. Live demo on Vercel. Code is private.',
        es: 'En desarrollo: el editor, los interiores, los pisos, el guardado local y el MCP funcionan; quedan detalles de pulido. Demo en vivo en Vercel. El código es privado.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000041': {
    slug: 'shapecraft',
    cover: '/img/projects/shapecraft',
    featured: false,
    title: 'ShapeCraft',
    githubUrl: null, // private repository (FeithNoir/ShapeCraft)
    liveUrl: null,
    summary: {
      en: 'Modular 3D designer-toy customizer: pick hair, ears, tail, clothes and accessories, morph the body, pose the figure and export PNG, 360° GIF or GLB.',
      es: 'Personalizador 3D modular de figuras de diseño: elige peinado, orejas, cola, ropa y accesorios, ajusta el cuerpo, posa la figura y exporta en PNG, GIF 360° o GLB.',
    },
    description: {
      en: 'Figurine studio in the browser built with React, TypeScript, Zustand and Three.js. A dock lets you switch hair, ears, tail, tops, bottoms, shoes and accessories with colors and material finishes (metallic, matte, glossy, satin), adjust the body with morph parameters, apply character presets and play a library of seven poses. The view offers four camera angles and four backdrops, accepts your own GLB models, and exports a PNG snapshot (optionally transparent), a 360° turntable GIF or a 3D GLB/GLTF file. Catalog and preset consistency are covered by tests.',
      es: 'Estudio de figuras en el navegador hecho con React, TypeScript, Zustand y Three.js. Un panel permite cambiar peinado, orejas, cola, tops, bottoms, zapatos y accesorios con colores y acabados de material (metálico, mate, brillante, satinado), ajustar el cuerpo con parámetros de morfología, aplicar presets de personaje y reproducir una biblioteca de siete poses. La vista ofrece cuatro ángulos de cámara y cuatro fondos, acepta modelos GLB propios y exporta una captura PNG (con fondo transparente opcional), un GIF giratorio de 360° o un archivo 3D GLB/GLTF. Pruebas de consistencia para el catálogo y los presets.',
    },
    caseStudy: {
      context: {
        en: 'Dressing a stylized figure normally means going back to a 3D tool for every outfit change. The goal was a studio where parts are modular and a look can be built, posed and exported in a few clicks.',
        es: 'Vestir una figura estilizada suele obligar a volver a una herramienta 3D por cada cambio de ropa. La meta fue un estudio donde las piezas sean modulares y un look se arme, se ponga en pose y se exporte en pocos clics.',
      },
      built: {
        en: [
          'Part catalog by category (hair, ears, tail, tops, bottoms, shoes, accessories) with colors and four material finishes, plus body morph parameters.',
          'Pose library with seven poses, camera and backdrop presets, character presets and GLB import.',
          'Export to PNG, 360° GIF and GLB/GLTF with Three.js exporters.',
        ],
        es: [
          'Catálogo de piezas por categoría (peinados, orejas, cola, tops, bottoms, zapatos, accesorios) con colores y cuatro acabados de material, más parámetros de morfología del cuerpo.',
          'Biblioteca de siete poses, ajustes de cámara y fondo, presets de personaje e importación de GLB.',
          'Exportación a PNG, GIF de 360° y GLB/GLTF con los exportadores de Three.js.',
        ],
      },
      decisions: {
        en: [
          'Parts are built procedurally by factories per category, so adding an item is adding an entry to the catalog.',
          'One Zustand store holds the look; presets are data checked by tests.',
          'The repository is private and the project has no public demo yet, so the portfolio shows no links.',
        ],
        es: [
          'Las piezas se construyen de forma procedural con fábricas por categoría, así que agregar un ítem es agregar una entrada al catálogo.',
          'Un solo store de Zustand guarda el look; los presets son datos revisados por pruebas.',
          'El repositorio es privado y el proyecto aún no tiene demo pública, así que el portafolio no muestra enlaces.',
        ],
      },
      status: {
        en: 'In progress: customizer, poses and export work. Private repository and no public demo.',
        es: 'En desarrollo: el personalizador, las poses y la exportación funcionan. Repositorio privado y sin demo pública.',
      },
    },
  },

  'a1000001-0000-4000-8000-000000000042': {
    slug: 'character-custom-creator',
    cover: '/img/projects/character-custom-creator',
    featured: false,
    title: 'Character Custom Creator',
    githubUrl: null, // private repository (FeithNoir/CharacterCustomCreatorApp)
    liveUrl: null,
    summary: {
      en: 'Paperdoll character editor for the browser: dress a character from PNG assets, a local folder or a MediBang Pro .mdp project, with the art staying on your device.',
      es: 'Editor de personajes tipo paperdoll para el navegador: viste a un personaje con PNG, una carpeta local o un proyecto .mdp de MediBang Pro, sin que el arte salga del equipo.',
    },
    description: {
      en: 'Paperdoll editor built with Angular 22 (standalone components, signals, zoneless). It takes art from the built-in demo mannequin, a local folder of images or a MediBang Pro .mdp project, decoded in a Web Worker with fflate: offsets, visibility, opacity, clipping masks, "through" folders and the common blend modes are kept so stacking matches the drawing. Folders the importer does not recognize can be re-mapped to a category. It exports a transparent or paper-colored PNG at full size, 2400 px or 1200 px. Nothing is uploaded. Unit tests with Vitest, end-to-end checks with Playwright and an accessible, responsive Ukiyo-e style interface.',
      es: 'Editor paperdoll hecho con Angular 22 (componentes standalone, signals, zoneless). Toma el arte del maniquí de demostración, de una carpeta local de imágenes o de un proyecto .mdp de MediBang Pro, decodificado en un Web Worker con fflate: se respetan desplazamientos, visibilidad, opacidad, máscaras de recorte, carpetas «through» y los modos de mezcla más comunes, para que el orden de capas coincida con el dibujo. Las carpetas que el importador no reconoce se pueden reasignar a una categoría. Exporta un PNG transparente o con color de papel a tamaño completo, 2400 px o 1200 px. Nada se sube a un servidor. Pruebas unitarias con Vitest, pruebas de punta a punta con Playwright y una interfaz accesible, adaptable y de estilo ukiyo-e.',
    },
    caseStudy: {
      context: {
        en: 'Illustrators keep their wardrobe pieces as layers inside a drawing app. Dressing a character from those layers should not require uploading the art anywhere or redrawing it.',
        es: 'Quienes ilustran guardan las prendas de un personaje como capas dentro de una app de dibujo. Vestir al personaje con esas capas no debería exigir subir el arte a ningún lado ni redibujarlo.',
      },
      built: {
        en: [
          'Three art sources: demo mannequin, local folder (File System Access API or classic upload) and MediBang Pro .mdp files.',
          '.mdp decoding in a Web Worker with fflate, flattening every garment folder into one selectable item.',
          'Wardrobe with category mapping, suit-versus-pieces rules, saved looks and PNG export.',
        ],
        es: [
          'Tres fuentes de arte: maniquí de demostración, carpeta local (File System Access API o subida clásica) y archivos .mdp de MediBang Pro.',
          'Decodificación del .mdp en un Web Worker con fflate, aplanando cada carpeta de prenda en un ítem seleccionable.',
          'Guardarropa con mapeo de categorías, reglas de traje contra piezas, looks guardados y exportación a PNG.',
        ],
      },
      decisions: {
        en: [
          'Private by design: files are read in the browser and never uploaded; .mdp projects, extracted layers and local art are git-ignored.',
          'The import runs off the main thread so the interface stays responsive on big projects.',
          'The only art in the repository is a generated demo mannequin; the repository is private and the portfolio shows no links.',
        ],
        es: [
          'Privado por diseño: los archivos se leen en el navegador y nunca se suben; los proyectos .mdp, las capas extraídas y el arte local están en .gitignore.',
          'La importación corre fuera del hilo principal para que la interfaz siga fluida con proyectos grandes.',
          'El único arte del repositorio es un maniquí de demostración generado; el repositorio es privado y el portafolio no muestra enlaces.',
        ],
      },
      status: {
        en: 'In progress: three art sources, .mdp import and PNG export work; improvements follow a phased plan. Private repository and no public demo.',
        es: 'En desarrollo: las tres fuentes de arte, la importación de .mdp y la exportación a PNG funcionan; las mejoras siguen un plan por fases. Repositorio privado y sin demo pública.',
      },
    },
    related: [
      {
        label: 'DevChronicle: leer archivos .mdp en el navegador con fflate y un Web Worker',
        url: 'https://devchronicle-hugo.web.app/post/leer-archivos-mdp-medibang-navegador-typescript-fflate-web-worker-angular-22',
      },
    ],
  },

  // Readable slugs for rows that already ship on the public index.
  // Empty summary keeps the database description. Links stay on the row.
  'a1000001-0000-4000-8000-000000000034': {
    slug: 'dojo-control',
    cover: null,
    featured: false,
    summary: { en: '', es: '' },
  },
  'a1000001-0000-4000-8000-000000000035': {
    slug: 'monsterpedia-app',
    cover: '/img/projects/monsterpedia',
    featured: false,
    summary: { en: '', es: '' },
  },
  'a1000001-0000-4000-8000-000000000036': {
    slug: 'magazine-publisher',
    cover: '/img/projects/magazinepublisher',
    featured: false,
    summary: { en: '', es: '' },
  },

  // ------------------------------------------------------ hidden from public
  // Generic copy + Unsplash stock photo; the linked ReImage repo is a C# CLI
  // renamer, not the WPF/DDD app described. Kept in the DB, hidden here.
  'a1000001-0000-4000-8000-000000000003': { slug: 'desktop-image-organizer', cover: null, featured: false, hidden: true, summary: { en: '', es: '' } },
  // "Planned", stock photo, and linked to an unrelated repo (guitarraLA).
  'a1000001-0000-4000-8000-000000000005': { slug: 'ngo-landing', cover: null, featured: false, hidden: true, summary: { en: '', es: '' } },
  // "In progress" with no links and a stock photo.
  'a1000001-0000-4000-8000-000000000004': { slug: 'client-portal', cover: null, featured: false, hidden: true, summary: { en: '', es: '' } },
};
