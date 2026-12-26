import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { NEGOCIO } from './src/config/negocio.js';
import { DECORACION_NAVIDAD } from './src/config/navidad.js';

// Rutas con chunk propio (code-splitting) → archivo de la página en src/pages
const RUTAS = {
  '/tienda': 'Tienda',
  '/producto/': 'Producto',
  '/rutina': 'Rutina',
  '/servicios': 'Servicios',
  '/carrito': 'Carrito',
};

/**
 * Si alguien entra directo a una ruta (ej. un link a /tienda), empieza a bajar el chunk
 * de esa página en paralelo con el JS principal, en vez de esperar a que este lo descubra.
 */
function precargarRutaInicial() {
  return {
    name: 'precargar-ruta-inicial',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const chunks = Object.values(ctx.bundle).filter((c) => c.type === 'chunk');
        const mapa = {};
        for (const c of chunks) {
          const m = c.facadeModuleId?.match(/[\\/]pages[\\/](\w+)\.jsx$/);
          if (m) mapa[m[1]] = [c.fileName, ...c.imports].map((f) => `/${f}`);
        }
        // Cliente de Supabase (chunk aparte, src/lib/supabase.js). En la primera visita (sin copia del catálogo
        // en localStorage) la página espera a Supabase: el chunk se pide junto con el JS principal en vez de
        // esperar a que este lo descubra. Con copia no hace falta: el catálogo se muestra desde la copia.
        const supa = chunks.find((c) => /[\\/]lib[\\/]supabase\.js$/.test(c.facadeModuleId ?? ''));
        const supaArchivos = supa ? [supa.fileName, ...supa.imports].map((f) => `/${f}`) : [];
        // Panel de Mar (/admin, src/admin/AdminApp.jsx): su chunk y supabase-js completo
        const admin = chunks.find((c) => /[\\/]admin[\\/]AdminApp\.jsx$/.test(c.facadeModuleId ?? ''));
        const adminArchivos = admin ? [admin.fileName, ...admin.imports].map((f) => `/${f}`) : [];
        // En el inicio: las secciones de abajo del pliegue (HomeResto.jsx, chunk aparte) se piden junto con el
        // JS principal, así están listas apenas se pinta el hero (con 3G llegaban ~2 s después del load).
        const script = `(function(){var p=location.pathname,r=${JSON.stringify(RUTAS)},m=${JSON.stringify(mapa)},pre=function(l){l.forEach(function(f){var e=document.createElement('link');e.rel='modulepreload';e.href=f;document.head.appendChild(e)})};if(/^\\/admin(\\/|$)/.test(p)){pre(${JSON.stringify(adminArchivos)});return}try{if(!localStorage.getItem('dreamhair:catalogo:v1'))pre(${JSON.stringify(supaArchivos)})}catch(e){}if(p==='/'&&m.HomeResto)pre(m.HomeResto);else for(var k in r){if(p.indexOf(k)===0&&m[r[k]]){pre(m[r[k]]);break}}})();`;
        // Playfair (normal + cursiva) de los títulos: se pide con el HTML en vez de esperar al CSS.
        // (Manrope no: probado, no bajaba el CLS de /carrito y retrasaba el FCP del home 0.9 → 1.9 s)
        const fuentes = Object.values(ctx.bundle)
          .filter((a) => a.type === 'asset' && /playfair-display-latin-500-(normal|italic)/.test(a.fileName))
          .map((a) => `  <link rel="preload" as="font" type="font/woff2" href="/${a.fileName}" crossorigin />`)
          .join('\n');
        return html.replace('</head>', `${fuentes}\n  <script>${script}</script>\n  </head>`);
      },
    },
  };
}

/**
 * Imágenes de index.html (preload del hero, logo del shell, favicon) con las versiones reales de
 * src/data/imagenes.json: el srcset del preload queda igual al del <img> del hero sin copiarlo a mano.
 */
const HERO = '/img/mar/inicio'; // = HERO_FOTO de Home.jsx
// Logo del shell: en diciembre (DECORACION_NAVIDAD, según el día del build; el rebuild diario de las 6:00 lo cambia
// solo), el del gorro, el mismo que pone el header: no cambia de logo al montarse la app
const logoDelShell = (t = Date.now()) =>
  t >= Date.parse(DECORACION_NAVIDAD.desde) && t <= Date.parse(DECORACION_NAVIDAD.hasta) ? DECORACION_NAVIDAD.logo.replace(/\.webp$/, '') : '/img/marca/LOGO';
function imagenesDelHtml() {
  return {
    name: 'imagenes-del-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const manifiesto = JSON.parse(readFileSync(new URL('./src/data/imagenes.json', import.meta.url), 'utf8'));
        const srcset = (k) => manifiesto[k].w.map((w) => `${k}-${w}.webp ${w}w`).join(', ');
        const logo = logoDelShell();
        const cerca = (k, px) => `${k}-${manifiesto[k].w.find((w) => w >= px) ?? manifiesto[k].w.at(-1)}.webp`;
        return html
          .replaceAll('%HERO_SRC%', cerca(HERO, 640)) // = src de respaldo de SmartImg
          .replaceAll('%HERO_SRCSET%', srcset(HERO))
          .replaceAll('%LOGO_SRC%', cerca(logo, 96))
          .replaceAll('%LOGO_SRCSET%', srcset(logo))
          .replaceAll('%FAVICON%', cerca('/img/marca/logocito', 192))
          .replaceAll('%SITIO%', NEGOCIO.url); // og:url por defecto
      },
    },
  };
}

/**
 * sitemap.xml (en dist/) con el dominio de Mar: las páginas de la tienda y cada producto visible del respaldo del
 * catálogo (src/data/respaldo-catalogo.json, que `prebuild` baja de Supabase antes de cada build y el rebuild
 * diario mantiene al día). Solo lo activo; un kit "solo en promo" fuera de sus fechas no va (la tienda lo oculta).
 * Sin /carrito ni /admin.
 */
const PAGINAS_SITEMAP = ['/', '/tienda', '/servicios', '/rutina'];
function sitemap() {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const { productos } = JSON.parse(readFileSync(new URL('./src/data/respaldo-catalogo.json', import.meta.url), 'utf8'));
      const ahora = Date.now();
      const visible = (p) => !p.solo_en_promo || (Date.parse(p.promo_desde) <= ahora && ahora <= Date.parse(p.promo_hasta));
      const rutas = [...PAGINAS_SITEMAP, ...productos.filter(visible).map((p) => `/producto/${encodeURIComponent(p.id)}`)];
      const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const urls = rutas.map((r) => `  <url><loc>${xml(NEGOCIO.url + r)}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), imagenesDelHtml(), precargarRutaInicial(), sitemap()],
  build: {
    rolldownOptions: {
      output: {
        // Lo que comparten 2+ chunks (React, motion, componentes y helpers comunes) va en UN chunk común.
        // Sin esto, Rolldown saca un chunk chico por cada combinación de módulos compartidos y el home
        // pedía 14 archivos de JS en vez de 8 (peor LCP con red lenta). Las miniaturas (lqip) quedan aparte:
        // se cargan después del load. supabase-js también (~50 KB gzip): va solo en su chunk, aunque en la
        // etapa 2 lo use además /admin, para que nunca caiga en `comun` (lo baja el home).
        // Lo que comparten los vouchers y los Descuentos de verano (card y flyer), igual: solo se baja en esas promos.
        codeSplitting: {
          groups: [{ name: 'comun', minShareCount: 2, test: (id) => !/[\/]lqip/.test(id) && !/[\/]@supabase[\/]/.test(id) && !/[\/]promo[\/](CardCodigo|Flyer)\.jsx/.test(id) }],
        },
      },
    },
  },
});
