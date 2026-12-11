// Kits cuyo «Qué trae» son productos de la tienda (las Box navideñas). Por kit: cada renglón, escrito igual que
// en el panel (/admin → el kit → «Promoción» → «Qué trae»; no importan mayúsculas ni espacios), → el producto y,
// si hace falta, la variante. En la ficha del kit esos renglones son links al producto y, si TODOS los renglones
// son productos visibles con precio, dice «Valor por separado $ X» (la suma de los precios de hoy: si Mar cambia
// un precio, cambia solo). Si Mar cambia o agrega un renglón en el panel, ese renglón queda como texto y el
// valor no se muestra: nunca una suma incompleta. Ver lib/kits.js.
export const CONTENIDO_KITS = {
  'box-inicial': {
    'Crema Skala Expert Divino Potinho 2 en 1 (1 kg)': { id: 'cremas-skala', variante: 'Divino Potinho' },
    'Shampoo HAN Action Plex': { id: 'shampoo-low-poo-han', variante: 'Action Plex' },
    'Cepillo definidor blanco': { id: 'cepillo-viral', variante: 'Blanco' },
    'Gel Supreme Fixer en pote': { id: 'gel-bekim-250' },
    'Scrunchie de satén': { id: 'scrunchies-saten', variante: '1 unidad' },
  },
  'box-mantenimiento': {
    'Shampoo Rulos Perfectos Kleno': { id: 'low-poo-kleno' },
    'Crema de peinar Definition Kleno': { id: 'crema-peinar-kleno' },
    'Mousse Rulos Definidos Kleno': { id: 'mousse-kleno' },
    'Activador de rulos Kleno': { id: 'activador-kleno' },
    'Scrunchie de satén': { id: 'scrunchies-saten', variante: '1 unidad' },
  },
  'box-bye-frizz': {
    'Turbante de microfibra': { id: 'turbante-microfibra' },
    'Vanilla Cream óleo capilar': { id: 'vanilla-cream-oleo' },
    'Funda de almohada de satén': { id: 'funda-saten' },
    'Cofia de satén': { id: 'cofia-saten' },
    'Cepillo flexible': { id: 'cepillo-flexible-perfumado' },
    'Scrunchie de satén': { id: 'scrunchies-saten', variante: '1 unidad' },
  },
};
