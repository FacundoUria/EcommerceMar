// URL canónica (para Google) y og:url de la página actual, siempre en el dominio de Mar (NEGOCIO.url) y sin
// query: aunque se entre por el subdominio de Netlify o con ?v=, ?cat=, ?q=, ?promo=… cuenta como una sola página.
// Lo llama App en cada cambio de ruta (también después de una redirección del cliente, p. ej. un id renombrado).
// /admin no pasa por acá (tiene su propia app con noindex).
import { NEGOCIO } from '../config/negocio.js';

export function marcarCanonical(path) {
  const url = NEGOCIO.url + (path === '/' ? '/' : path.replace(/\/+$/, ''));
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
  document.head.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
}
