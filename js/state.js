/* ==========================================================================
   GARNACHA PLANETA - MOTOR DE ESTADO EN MEMORIA (js/state.js)
   Gestión reactiva, sin dependencias externas, limpia y profesional.
   ========================================================================== */

// Sistema de Iconografía Vectorial SVG (Sin Emojis)
const Icons = {
  check: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" class="ui-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  chef: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.8a4.5 4.5 0 0 1-2.6-4 4.5 4.5 0 0 1 7.2-3.6 4.5 4.5 0 0 1 6.8 0 4.5 4.5 0 0 1 7.2 3.6 4.5 4.5 0 0 1-2.6 4"/><path d="M6 17h12"/><path d="M6 21h12"/><path d="M6 14v7"/><path d="M18 14v7"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z"/></svg>`,
  pending: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg>`,
  table: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
  receipt: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>`,
  card: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
  cash: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><line x1="6" y1="12" x2="6.01" y2="12"/><line x1="18" y1="12" x2="18.01" y2="12"/></svg>`,
  transfer: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  archive: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>`,
  utensils: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2"/><path d="M15 2v10"/><path d="M15 12v10"/><path d="M6 2v20"/><path d="M9 2a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2z"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" class="ui-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" class="ui-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  switchStation: `<svg viewBox="0 0 24 24" class="ui-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>`,
  screen: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  mobile: `<svg viewBox="0 0 24 24" class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  logo: `<svg viewBox="0 0 24 24" class="ui-icon brand-svg-logo" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 4 4 6 4 9a4 4 0 0 1-8 0c0-3 2-5 4-9z"/><path d="M3 18h18"/><path d="M5 21h14"/></svg>`
};

const State = {
  currentView: 'welcome',       // 'welcome' | 'waiter' | 'order' | 'kitchen'
  waiterTab: 'map',             // 'map' | 'monitor'
  kdsFilter: 'all',             // 'all' | 'pendiente' | 'preparando' | 'listo'
  selectedTableId: 1,
  folioCounter: 102,            // Contador secuencial correlativo de comanda

  // Catálogo Profesional de Antojitos Mexicanos con Categorías Gastronómicas
  menu: [
    { id: 'tacos-asada', name: 'Tacos de Asada', category: 'Corte al Carbón', price: 35 },
    { id: 'gordita-chicharron', name: 'Gordita de Chicharrón', category: 'Maíz Tradicional', price: 40 },
    { id: 'quesadilla-birria', name: 'Quesadilla de Birria', category: 'Especialidad', price: 45 },
    { id: 'sope-tradicional', name: 'Sope Tradicional', category: 'Antojito Clásico', price: 40 },
    { id: 'agua-horchata', name: 'Agua de Horchata', category: 'Bebida Artesanal', price: 25 },
    { id: 'tacos-pastor', name: 'Tacos al Pastor', category: 'Especial Trompo', price: 32 },
    { id: 'guacamole', name: 'Guacamole Especial', category: 'Entrada Fresca', price: 45 },
    { id: 'refresco', name: 'Refresco Mexicano 600ml', category: 'Bebida Embotellada', price: 25 }
  ],

  // Mapa de 12 Mesas (Libres en gris neutro, Ocupadas en rojo Planeta)
  tables: [
    { id: 1, name: 'Mesa 01', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    {
      id: 2,
      name: 'Mesa 02',
      status: 'ocupada',
      folio: 101,
      items: [
        { id: 'tacos-asada', name: 'Tacos de Asada', category: 'Corte al Carbón', price: 35, qty: 3 },
        { id: 'agua-horchata', name: 'Agua de Horchata', category: 'Bebida Artesanal', price: 25, qty: 2 }
      ],
      notes: 'Sin cebolla, salsa verde aparte',
      startTime: Date.now() - (14 * 60 * 1000)
    },
    { id: 3, name: 'Mesa 03', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 4, name: 'Mesa 04', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    {
      id: 5,
      name: 'Mesa 05',
      status: 'ocupada',
      folio: 102,
      items: [
        { id: 'quesadilla-birria', name: 'Quesadilla de Birria', category: 'Especialidad', price: 45, qty: 2 },
        { id: 'gordita-chicharron', name: 'Gordita de Chicharrón', category: 'Maíz Tradicional', price: 40, qty: 2 }
      ],
      notes: 'Bien doradas las gorditas',
      startTime: Date.now() - (6 * 60 * 1000)
    },
    { id: 6, name: 'Mesa 06', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 7, name: 'Mesa 07', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 8, name: 'Mesa 08', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 9, name: 'Mesa 09', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 10, name: 'Mesa 10', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 11, name: 'Mesa 11', status: 'libre', folio: null, items: [], notes: '', startTime: null },
    { id: 12, name: 'Mesa 12', status: 'libre', folio: null, items: [], notes: '', startTime: null }
  ],

  // Comandas cronológicas transferidas a Cocina (KDS)
  kitchenOrders: [
    {
      folio: 101,
      tableId: 2,
      tableName: 'Mesa 02',
      items: [
        { id: 'tacos-asada', name: 'Tacos de Asada', category: 'Corte al Carbón', price: 35, qty: 3 },
        { id: 'agua-horchata', name: 'Agua de Horchata', category: 'Bebida Artesanal', price: 25, qty: 2 }
      ],
      notes: 'Sin cebolla, salsa verde aparte',
      timestamp: Date.now() - (14 * 60 * 1000),
      status: 'preparando' // 'pendiente' | 'preparando' | 'listo'
    },
    {
      folio: 102,
      tableId: 5,
      tableName: 'Mesa 05',
      items: [
        { id: 'quesadilla-birria', name: 'Quesadilla de Birria', category: 'Especialidad', price: 45, qty: 2 },
        { id: 'gordita-chicharron', name: 'Gordita de Chicharrón', category: 'Maíz Tradicional', price: 40, qty: 2 }
      ],
      notes: 'Bien doradas las gorditas',
      timestamp: Date.now() - (6 * 60 * 1000),
      status: 'pendiente'
    }
  ],

  // Estado temporal de cobro
  checkout: {
    tableId: null,
    total: 0,
    amountPaid: 0,
    method: 'cash'
  }
};

/* ==========================================================================
   FUNCIONES AUXILIARES DE CÁLCULO Y FORMATO
   ========================================================================== */
function calculateTableTotal(table) {
  if (!table || !Array.isArray(table.items)) return 0;
  return table.items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.qty || 0)), 0);
}

function formatCurrency(num) {
  return `$${Number(num || 0).toFixed(2)}`;
}

function getMinutesAgo(timestamp) {
  if (!timestamp) return '0 min';
  const mins = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  return `${mins} min`;
}

let toastTimer = null;
function showToast(message, type = 'success', iconKey = 'checkCircle') {
  const banner = document.getElementById('toast-banner');
  const textEl = document.getElementById('toast-text');
  const iconEl = document.getElementById('toast-icon');
  if (!banner || !textEl) return;

  textEl.textContent = message;
  if (iconEl) {
    iconEl.innerHTML = Icons[iconKey] || Icons.checkCircle;
  }
  banner.className = `show ${type}`;

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    banner.className = '';
  }, 2200);
}
