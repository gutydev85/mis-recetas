/* Mi Recetario v7.9.0 — nube con sesión recordada y guardado
   automático. Antes: papelera, compras por pasillo, plan que se
   repite y nube opcional en Google Drive. Antes: tarjetas corregidas, historial, borrador
   persistente y compras que se suman. Antes: rework completo (dashboard, plan semanal, compras
   global, conversor, estadísticas y modo cocinar inmersivo).
   El formato de respaldo sigue siendo 5.4 y los datos guardados por las
   versiones anteriores (localStorage mr_* / IndexedDB mi-recetario-db /
   carpeta del dispositivo) se conservan y migran sin pérdida.
   Sin frameworks y local por defecto: la nube es opcional y solo vive
   en Ajustes; sin activarla, todo sigue en este dispositivo. */
'use strict';

/* ================= Configuración ================= */
const CONFIG = {
  VERSION: 5.4, // versión del formato de respaldo (compatibilidad)
  APP_VERSION: '7.15.0',
  STORAGE_KEYS: {
    categories: 'mr_categories', recipes: 'mr_recipes', timer: 'mr_timer_state',
    sound: 'mr_sound_enabled', useFileStorage: 'mr_use_fs', attempts: 'mr_attempts',
    notes: 'mr_notes', sort: 'mr_sort', shopping: 'mr_shopping',
    lastExport: 'mr_last_export', installDismissed: 'mr_install_dismissed',
    autoRead: 'mr_cook_autoread', notifications: 'mr_notifications',
    portions: 'mr_portions', extras: 'mr_extras', theme: 'mr_theme',
    fontScale: 'mr_font_scale', activeTimers: 'mr_active_timers',
    editorDraft: 'mr_editor_draft', voiceEnabled: 'mr_voice_enabled',
    voiceMode: 'mr_voice_mode', backupSnooze: 'mr_backup_snooze_until',
    cloudClientId: 'mr_cloud_client_id', cloudLastSync: 'mr_cloud_last_sync',
    cloudRemember: 'mr_cloud_remember', cloudHint: 'mr_cloud_hint',
    cloudAuto: 'mr_cloud_auto'
  },
  MAX_PHOTO_MB: 8, MAX_VIDEO_MB: 20,
  PHOTO_MAX_WIDTH: 1024, PHOTO_MAX_HEIGHT: 1024, PHOTO_QUALITY: 0.72
};
const AI_CREDIT = '✦ Hecho con IA · Muse';
/* Client ID público integrado: solo identifica a la app ante Google.
   Cada persona inicia sesión con SU cuenta y el respaldo vive en SU
   Drive; quien quiera puede usar su propio Client ID en Ajustes. */
const DEFAULT_CLOUD_CLIENT_ID =
  '386539458898-orbeg52m1dprsckun7fbad8pb6ervmh9.apps.googleusercontent.com';
const DAYS = [
  ['lunes', 'Lunes'], ['martes', 'Martes'], ['miercoles', 'Miércoles'],
  ['jueves', 'Jueves'], ['viernes', 'Viernes'], ['sabado', 'Sábado'], ['domingo', 'Domingo']
];

/* ================= Iconos SVG ================= */
const I = (paths, fill) =>
  '<svg viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
const Icons = {
  home: I('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'),
  book: I('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  cart: I('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),
  calendar: I('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  grad: I('<path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 9v5"/>'),
  journal: I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  heart: I('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
  clock: I('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  users: I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  chef: I('<path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><path d="M6 17h12"/>'),
  utensils: I('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'),
  search: I('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  trash: I('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  edit: I('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/>'),
  copy: I('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  share: I('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>'),
  print: I('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
  play: I('<polygon points="6 3 20 12 6 21 6 3"/>', true),
  pause: I('<rect x="5" y="4" width="4.5" height="16" rx="1"/><rect x="14.5" y="4" width="4.5" height="16" rx="1"/>', true),
  back: I('<path d="m15 18-6-6 6-6"/>'),
  fwd: I('<path d="m9 18 6-6-6-6"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  shuffle: I('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
  grid: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'),
  list: I('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  camera: I('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  alarm: I('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
  sound: I('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>'),
  mute: I('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="m23 9-6 6M17 9l6 6"/>'),
  mic: I('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>'),
  save: I('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>'),
  download: I('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
  upload: I('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
  chart: I('<path d="M3 3v18h18"/><rect x="7" y="12" width="3.5" height="6"/><rect x="12.5" y="8" width="3.5" height="10"/><rect x="18" y="5" width="3" height="13"/>'),
  scale: I('<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>'),
  tag: I('<path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.42 0l8.58-8.58a1 1 0 0 0 0-1.42Z"/><circle cx="7" cy="7" r="1.4"/>'),
  flame: I('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
  warn: I('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>'),
  folder: I('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'),
  sparkle: I('<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>')
};

/* ================= Utilidades ================= */
const $ = (sel, ctx) => (ctx || document).querySelector(sel);
const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
const byId = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const normalizeText = v => String(v == null ? '' : v).toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const parseLines = v => String(v == null ? '' : v).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
function generateId(prefix) {
  const rand = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
    : Math.random().toString(36).slice(2, 10);
  return prefix + Date.now().toString(36) + rand;
}
function formatTime(totalSeconds) {
  const v = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(v / 3600);
  const m = String(Math.floor((v % 3600) / 60)).padStart(2, '0');
  const s = String(v % 60).padStart(2, '0');
  return h > 0 ? h + ':' + m + ':' + s : m + ':' + s;
}
function fmtDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
}
function fmtDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return fmtDate(iso) + ', ' + hh + ':' + mm;
}
function fmtClock(date) {
  const d = date instanceof Date ? date : new Date(date);
  return String(d.getHours()).padStart(2, '0') + ':' +
    String(d.getMinutes()).padStart(2, '0');
}
/* Solo medios seguros como src (bloquea javascript: y rupturas de atributo). */
function safeMediaSrc(src) {
  if (typeof src !== 'string' || !src) return '';
  if (/^data:(image|video)\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i.test(src)) return src;
  if (/^fs:[^"'<>]+$/.test(src)) return src;
  if (/^https:\/\/[^\s"'<>]+$/i.test(src)) return src;
  return '';
}

/* ---- Escalado de cantidades (lógica probada de la v6) ---- */
const VULGAR = { '½': 1/2, '⅓': 1/3, '⅔': 2/3, '¼': 1/4, '¾': 3/4, '⅕': 1/5, '⅖': 2/5, '⅗': 3/5, '⅘': 4/5, '⅙': 1/6, '⅚': 5/6, '⅛': 1/8, '⅜': 3/8, '⅝': 5/8, '⅞': 7/8 };
function parseQuantity(str) {
  str = String(str).trim().replace(/,/g, '.');
  if (VULGAR[str] != null) return VULGAR[str];
  let m = str.match(/^(\d+)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if (m) return parseInt(m[1], 10) + VULGAR[m[2]];
  m = str.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return parseInt(m[1], 10) + parseInt(m[2], 10) / parseInt(m[3], 10);
  m = str.match(/^(\d+)\/(\d+)$/);
  if (m) return parseInt(m[1], 10) / parseInt(m[2], 10);
  const n = parseFloat(str);
  return isNaN(n) ? null : n;
}
function formatQty(n) {
  if (n == null || !isFinite(n)) return '';
  if (Math.abs(n - Math.round(n)) < 0.005) return String(Math.round(n));
  if (Math.abs(n) < 20) {
    const whole = Math.floor(n), frac = n - whole;
    const fracs = [[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[1,8],[3,8],[5,8],[7,8]];
    for (const [a, b] of fracs) {
      if (Math.abs(frac - a / b) < 0.02) return (whole > 0 ? whole + ' ' : '') + a + '/' + b;
    }
  }
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r).replace('.', ',');
}
function scaleIngredientsText(text, factor) {
  if (!text || !factor || factor === 1) return text;
  const QTY = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+\\s*[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|\\d+(?:[.,]\\d+)?)';
  const rangeRe = new RegExp('^([^\\d½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]*?)(' + QTY + ')\\s*[-–]\\s*(' + QTY + ')');
  const singleRe = new RegExp('^([^\\d½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]*?)(' + QTY + ')');
  return String(text).split(/\r?\n/).map(line => {
    const t = line.trim();
    if (!t || !/[\d½⅓⅔¼¾]/.test(t) || /:\s*$/.test(t)) return line;
    let m = t.match(rangeRe);
    if (m) {
      const a = parseQuantity(m[2]), b = parseQuantity(m[3]);
      if (a != null && b != null)
        return m[1] + formatQty(a * factor) + '-' + formatQty(b * factor) + t.slice(m[0].length);
    }
    m = t.match(singleRe);
    if (m) {
      const q = parseQuantity(m[2]);
      if (q != null) return m[1] + formatQty(q * factor) + t.slice(m[0].length);
    }
    return line;
  }).join('\n');
}
/* Detecta tiempos en un paso: "30 minutos", "10 a 12 minutos", "1 hora",
   "1 hora y media", "45 segundos", "2 h", "20 min". Devuelve segundos. */
function detectStepTimers(text) {
  const out = [];
  let s = ' ' + normalizeText(text) + ' ';
  const push = secs => {
    secs = Math.round(secs);
    if (secs > 0 && secs <= 12 * 3600 && !out.some(t => t.seconds === secs))
      out.push({ label: formatTime(secs), seconds: secs });
  };
  const num = v => parseFloat(String(v).replace(',', '.'));
  const blank = match => { s = s.replace(match, ' '.repeat(match.length)); };
  let m;
  // Compuestos primero: «1 hora y 30 minutos» es un solo temporizador.
  const compound = /(\d+(?:[.,]\d+)?)\s*(?:horas?|hrs?|h)\b\s*(?:y\s+)?(\d+(?:[.,]\d+)?)\s*(?:minutos?|mins?)\b/g;
  while ((m = compound.exec(s))) { push(num(m[1]) * 3600 + num(m[2]) * 60); blank(m[0]); }
  if (/\b(?:una\s+)?hora y media\b/.test(s)) { push(5400); s = s.replace(/\b(?:una\s+)?hora y media\b/g, ' '); }
  if (/\bmedia hora\b/.test(s)) { push(1800); s = s.replace(/\bmedia hora\b/g, ' '); }
  const range = /(\d+(?:[.,]\d+)?)\s*(?:a|-|–)\s*(\d+(?:[.,]\d+)?)\s*(horas?|hrs?|h|minutos?|mins?|segundos?|segs?)\b/g;
  while ((m = range.exec(s))) {
    const unit = m[3].startsWith('h') ? 3600 : m[3].startsWith('s') ? 1 : 60;
    push(num(m[2]) * unit); blank(m[0]);
  }
  const single = /(\d+(?:[.,]\d+)?)\s*(horas?|hrs?|h|minutos?|mins?|segundos?|segs?)\b/g;
  while ((m = single.exec(s))) {
    const unit = m[2].startsWith('h') ? 3600 : m[2].startsWith('s') ? 1 : 60;
    push(num(m[1]) * unit);
  }
  if (/\buna hora\b/.test(s)) push(3600);
  return out.slice(0, 3);
}


/* ================= Utilidades v7.4 (lógica pura, probada) ================= */
const DAY_MS = 86400000;
function backupReminderDue(recipeCount, lastExportIso, snoozeUntil, now) {
  now = now || Date.now();
  if (!recipeCount) return false;
  if (snoozeUntil && Number(snoozeUntil) > now) return false;
  const last = lastExportIso ? Date.parse(lastExportIso) : NaN;
  return isNaN(last) || now - last >= 30 * DAY_MS;
}
function purgeTrash(trash, now) {
  now = now || Date.now();
  return (Array.isArray(trash) ? trash : []).filter(e =>
    e && e.recipe && typeof e.recipe === 'object' &&
    Number.isFinite(Date.parse(e.deletedAt)) &&
    now - Date.parse(e.deletedAt) <= 30 * DAY_MS);
}
function restoreTrashEntry(trash, recipeId, existingIds) {
  const list = Array.isArray(trash) ? trash : [];
  const idx = list.findIndex(e => e && e.recipe && e.recipe.id === recipeId);
  if (idx < 0) return null;
  const recipe = clone(list[idx].recipe);
  if ((existingIds || []).includes(recipe.id)) recipe.id = recipe.id + '-restaurada';
  return { recipe, trash: list.filter((_, i) => i !== idx) };
}
function parsePantryInput(text) {
  const seen = new Set();
  return String(text || '').split(',').map(t => normalizeText(t).trim())
    .filter(t => t && !seen.has(t) && seen.add(t));
}
function pantryMatchCount(recipe, terms) {
  const hay = normalizeText(recipe && recipe.ingredientes);
  return (terms || []).filter(t => t && hay.includes(t)).length;
}
function rankByPantry(recipes, input) {
  const terms = Array.isArray(input) ? input : parsePantryInput(input);
  if (!terms.length) return (recipes || []).map(recipe => ({ recipe, matches: 0 }));
  return (recipes || []).map(recipe => ({ recipe, matches: pantryMatchCount(recipe, terms) }))
    .filter(x => x.matches > 0)
    .sort((a, b) => b.matches - a.matches);
}
const AISLES = [
  ['Congelados', ['congelad', 'helado', 'hielo', 'paleta']],
  ['Carnes y pescados', ['pollo', 'res', 'cerdo', 'puerco', 'carne', 'pescado', 'camaron',
    'atun', 'salmon', 'chorizo', 'jamon', 'tocino', 'salchicha', 'molida', 'bistec',
    'chuleta', 'costilla', 'pavo', 'marisco', 'pulpo', 'calamar', 'sardina']],
  ['Lácteos y huevos', ['leche', 'queso', 'huevo', 'mantequilla', 'crema', 'yogur',
    'yogurt', 'nata', 'requeson', 'jocoque', 'margarina']],
  ['Panadería', ['pan', 'bolillo', 'baguette', 'tortilla', 'croissant', 'concha',
    'muffin', 'bagel', 'telera', 'pita']],
  ['Frutas y verduras', ['jitomate', 'tomate', 'cebolla', 'ajo', 'papa', 'zanahoria',
    'limon', 'aguacate', 'lechuga', 'pepino', 'chile', 'pimiento', 'calabaza',
    'platano', 'manzana', 'naranja', 'fresa', 'mango', 'pina', 'pera', 'uva',
    'cilantro', 'perejil', 'apio', 'brocoli', 'coliflor', 'espinaca', 'elote',
    'champinon', 'hongo', 'jengibre', 'cebollin', 'rabano', 'betabel', 'camote',
    'durazno', 'sandia', 'melon', 'papaya', 'guayaba', 'nopal', 'verdura', 'fruta']],
  ['Despensa', ['harina', 'azucar', 'arroz', 'aceite', 'sal', 'pasta', 'frijol',
    'lenteja', 'garbanzo', 'cafe', 'cacao', 'chocolate', 'vinagre', 'salsa',
    'mayonesa', 'mostaza', 'miel', 'avena', 'cereal', 'galleta', 'especia',
    'comino', 'oregano', 'canela', 'pimienta', 'vainilla', 'levadura', 'maizena',
    'fecula', 'nuez', 'almendra', 'cacahuate', 'semilla', 'quinoa', 'cuscus',
    'caldo', 'consome', 'pure de tomate', 'lata']]
];
const AISLE_ORDER = ['Frutas y verduras', 'Carnes y pescados', 'Lácteos y huevos',
  'Panadería', 'Despensa', 'Congelados', 'Otros'];
function aisleFor(text) {
  const hay = ' ' + normalizeText(text).replace(/[^a-z0-9 ]+/g, ' ') + ' ';
  for (const [aisle, words] of AISLES) {
    if (words.some(w => hay.includes(w))) return aisle;
  }
  return 'Otros';
}
function groupShoppingByAisle(items) {
  const groups = new Map(AISLE_ORDER.map(a => [a, []]));
  (items || []).forEach(item => groups.get(aisleFor(item && item.texto)).push(item));
  return AISLE_ORDER.filter(a => groups.get(a).length)
    .map(aisle => ({ aisle, items: groups.get(aisle) }));
}
function isoWeekKey(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d - yearStart) / DAY_MS) + 1) / 7);
  return d.getUTCFullYear() + '-W' + String(week).padStart(2, '0');
}
function planHasEntries(plan) {
  return !!plan && DAYS.some(([d]) => Array.isArray(plan[d]) && plan[d].length);
}
function previousWeekPlan(planHistory, now) {
  if (!planHistory || typeof planHistory !== 'object') return null;
  const prev = new Date(now || Date.now());
  prev.setDate(prev.getDate() - 7);
  const plan = planHistory[isoWeekKey(prev)];
  return planHasEntries(plan) ? clone(plan) : null;
}
function recordPlanSnapshot() {
  if (!isPlainObject(State.extras.planHistory)) State.extras.planHistory = {};
  State.extras.planHistory[isoWeekKey(new Date())] = clone(State.extras.plan);
  const keys = Object.keys(State.extras.planHistory).sort();
  while (keys.length > 12) delete State.extras.planHistory[keys.shift()];
}

/* ================= Estado ================= */
function defaultExtras() {
  return {
    plan: {}, shopping: [], recent: [], checkedIngredients: {},
    cookSession: null, viewMode: 'grid', theme: null, fontScale: 1, userName: '',
    palette: 'durazno', uiStyle: 'redondeada', customColor: '',
    fontStyle: 'redondeada', bgStyle: 'degradado', animations: true, cardSize: 'normal',
    homeSections: { hero: true, stats: true, recent: true, favs: true, fast: true, tools: true },
    tutorialsDone: {},
    showTutorialsNav: false,
    mascot: true,
    startView: 'home', cookText: 'normal', photoShape: 'ancha', shadows: true,
    trash: [], planHistory: {}
  };
}
const isPlainObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
function cleanUserName(v) {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
}
function greetingText() {
  const hour = new Date().getHours();
  const name = cleanUserName(State.extras && State.extras.userName);
  const who = name ? ', ' + name : '';
  if (hour < 7) return '¿Cocinando de madrugada' + who + '? ¿Qué cocinamos hoy?';
  const greet = hour < 13 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';
  return greet + who + ', ¿qué cocinamos hoy?';
}
const State = {
  categories: [], recipes: [], attempts: [], notes: [],
  extras: defaultExtras(),
  view: 'home', currentRecipeId: null,
  search: '', pantry: '', tutSearch: '', tutTrack: 'all', tutFilter: 'all', filterCat: 'all', filterFav: false, filterFast: false,
  filterPhoto: false, filterTag: '', sortMode: 'original',
  portionsMap: {}, editingRecipeId: null, editingCategoryId: null,
  editingNoteId: null, deferredPrompt: null, backend: 'local',
  get recipe() { return this.recipes.find(r => r.id === this.currentRecipeId) || null; }
};
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };

/* ================= Sonido ================= */
const AudioEngine = {
  ctx: null,
  get enabled() { return lsGet(CONFIG.STORAGE_KEYS.sound) !== 'false'; },
  set enabled(v) { lsSet(CONFIG.STORAGE_KEYS.sound, String(!!v)); },
  _ac() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  tone(freq, at, dur, vol) {
    const ctx = this._ac(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, ctx.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur + 0.05);
  },
  success() { if (this.enabled) { this.tone(660, 0, .18); this.tone(880, .12, .22); } },
  error() { if (this.enabled) this.tone(220, 0, .3, .12); },
  timerDone() {
    if (!this.enabled) return;
    [0, .35, .7, 1.05].forEach((at, i) => this.tone(i % 2 ? 1175 : 880, at, .32, .2));
  }
};
function notifyTimerDone(title) {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
  AudioEngine.timerDone();
  Toast.show(title, Icons.alarm);
  try {
    if (lsGet(CONFIG.STORAGE_KEYS.notifications) === 'true' &&
        'Notification' in window && Notification.permission === 'granted' && document.hidden) {
      const opts = { body: 'Toca para volver a tu receta', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'mr-timer' };
      if (navigator.serviceWorker && navigator.serviceWorker.ready)
        navigator.serviceWorker.ready.then(reg => reg.showNotification(title, opts)).catch(() => {});
      else new Notification(title, opts);
    }
  } catch (e) {}
}

/* ================= IndexedDB (mismo nombre/almacén que la v6) ================= */
const DataDB = {
  _p: null,
  open() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('sin IndexedDB'));
    if (!this._p) {
      this._p = new Promise((resolve, reject) => {
        const req = indexedDB.open('mi-recetario-db', 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('kv'))
            req.result.createObjectStore('kv');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(new Error('IndexedDB bloqueado'));
      });
      this._p.catch(() => { this._p = null; });
    }
    return this._p;
  },
  async getMany(keys) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const out = {};
      const tx = db.transaction('kv', 'readonly');
      const store = tx.objectStore('kv');
      keys.forEach(k => {
        const req = store.get(k);
        req.onsuccess = () => { out[k] = req.result; };
      });
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
    });
  },
  async setMany(obj) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      const store = tx.objectStore('kv');
      Object.entries(obj).forEach(([k, v]) => store.put(v, k));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('transacción abortada'));
    });
  }
};

/* ============ Carpeta del dispositivo (mismo formato que v5.4/v6) ============ */
const FileStorage = (() => {
  let active = false, dirHandle = null, permissionState = null;
  const DB_NAME = 'mr_fs_db', STORE_NAME = 'handles', KEY = 'dirHandle';
  const isMobile = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isSupported = () => 'showDirectoryPicker' in window && window.isSecureContext && !isMobile();
  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = e => {
        if (!e.target.result.objectStoreNames.contains(STORE_NAME))
          e.target.result.createObjectStore(STORE_NAME);
      };
      req.onsuccess = e => resolve(e.target.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idb(mode, fn) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const req = fn(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(req && req.result);
      tx.onerror = () => reject(tx.error);
    });
  }
  const saveHandle = h => idb('readwrite', s => s.put(h, KEY));
  const getHandle = () => idb('readonly', s => s.get(KEY));
  const removeHandle = () => idb('readwrite', s => s.delete(KEY)).catch(() => {});
  async function writeFile(name, data) {
    const fh = await dirHandle.getFileHandle(name, { create: true });
    const w = await fh.createWritable();
    await w.write(JSON.stringify(data, null, 2));
    await w.close();
  }
  async function readFile(name) {
    try {
      const fh = await dirHandle.getFileHandle(name);
      return JSON.parse(await (await fh.getFile()).text());
    } catch (e) { return null; }
  }
  async function init() {
    try {
      if (lsGet(CONFIG.STORAGE_KEYS.useFileStorage) !== 'true') return;
      const handle = await getHandle();
      if (!handle) { lsDel(CONFIG.STORAGE_KEYS.useFileStorage); return; }
      const perm = await handle.queryPermission({ mode: 'readwrite' });
      permissionState = perm;
      if (perm === 'granted') { dirHandle = handle; active = true; await load(); }
      else if (perm === 'prompt') { dirHandle = handle; }
      else {
        permissionState = 'denied';
        lsDel(CONFIG.STORAGE_KEYS.useFileStorage);
        await removeHandle();
      }
    } catch (e) { active = false; dirHandle = null; }
  }
  async function load() {
    if (!active || !dirHandle) return;
    const cats = await readFile('categories.json');
    const recs = await readFile('recipes.json');
    const atts = await readFile('attempts.json');
    const notes = await readFile('notes.json');
    const settings = await readFile('settings.json');
    if (Array.isArray(cats)) State.categories = cats;
    if (Array.isArray(recs)) State.recipes = recs;
    if (Array.isArray(atts)) State.attempts = atts;
    if (Array.isArray(notes)) State.notes = notes;
    if (settings) {
      if (settings.sound !== undefined) AudioEngine.enabled = settings.sound !== false && settings.sound !== 'false';
      if (settings.timer) lsSet(CONFIG.STORAGE_KEYS.timer, settings.timer);
      if (isPlainObject(settings.extras))
        State.extras = Object.assign(defaultExtras(), settings.extras);
    }
  }
  async function save() {
    if (!active || !dirHandle) return true;
    try {
      await writeFile('categories.json', State.categories);
      await writeFile('recipes.json', State.recipes);
      await writeFile('attempts.json', State.attempts);
      await writeFile('notes.json', State.notes);
      await writeFile('settings.json', {
        sound: AudioEngine.enabled,
        timer: lsGet(CONFIG.STORAGE_KEYS.timer),
        extras: State.extras
      });
      return true;
    } catch (e) {
      active = false; permissionState = null;
      Storage.saveLocalFallback();
      Toast.show('Error guardando en carpeta. Guardado en el navegador.', Icons.warn);
      return false;
    }
  }
  async function activate() {
    if (!isSupported()) {
      Toast.show(isMobile() ? 'Solo disponible en computadoras de escritorio'
        : 'Requiere HTTPS o localhost para funcionar', Icons.warn);
      return false;
    }
    try {
      const handle = await window.showDirectoryPicker();
      dirHandle = handle;
      const existing = await readFile('recipes.json');
      if (Array.isArray(existing) && existing.length > 0) {
        const useFolder = await Modal.confirm('La carpeta ya tiene un recetario',
          'Esa carpeta ya guarda ' + existing.length + ' recetas. ¿Usar las de la carpeta? Si cancelas no se toca nada.',
          'Usar la carpeta');
        if (!useFolder) { dirHandle = null; return false; }
        await saveHandle(handle);
        lsSet(CONFIG.STORAGE_KEYS.useFileStorage, 'true');
        active = true; permissionState = 'granted';
        await load(); Storage.normalizeAll(); render();
        return true;
      }
      active = true; permissionState = 'granted';
      await save();
      await saveHandle(handle);
      lsSet(CONFIG.STORAGE_KEYS.useFileStorage, 'true');
      return true;
    } catch (e) {
      dirHandle = null; active = false;
      if (e.name !== 'AbortError') Toast.show('Error al acceder a la carpeta', Icons.warn);
      return false;
    }
  }
  async function reauthorize() {
    if (!dirHandle) return false;
    try {
      const perm = await dirHandle.requestPermission({ mode: 'readwrite' });
      permissionState = perm;
      if (perm === 'granted') {
        active = true; await load(); Storage.normalizeAll(); render();
        Toast.show('Acceso a carpeta restaurado', Icons.check);
        return true;
      }
      Toast.show('Permiso denegado para la carpeta', Icons.warn);
      return false;
    } catch (e) { return false; }
  }
  async function deactivate() {
    if (active && dirHandle) await load();
    Storage.saveLocalFallback();
    await removeHandle();
    lsDel(CONFIG.STORAGE_KEYS.useFileStorage);
    dirHandle = null; active = false; permissionState = null;
    await Storage.save();
    return true;
  }
  async function readMedia(name) {
    if (!dirHandle) return null;
    try {
      const fh = await dirHandle.getFileHandle(name);
      return URL.createObjectURL(await fh.getFile());
    } catch (e) { return null; }
  }
  return {
    get active() { return active; },
    get dirName() { return dirHandle ? dirHandle.name : ''; },
    get needsReauth() { return !!dirHandle && !active && permissionState === 'prompt'; },
    isSupported, init, activate, deactivate, reauthorize, save, load, readMedia
  };
})();

/* ================= Almacenamiento principal ================= */
let onDataSaved = null; // la nube opcional se engancha aquí
const Storage = {
  _queue: Promise.resolve(), _quotaWarned: false,
  snapshot() {
    return {
      categories: State.categories, recipes: State.recipes,
      attempts: State.attempts, notes: State.notes, extras: State.extras
    };
  },
  readLocal() {
    const read = key => {
      try { const raw = lsGet(key); return raw ? JSON.parse(raw) : undefined; }
      catch (e) { return undefined; }
    };
    return {
      categories: read(CONFIG.STORAGE_KEYS.categories),
      recipes: read(CONFIG.STORAGE_KEYS.recipes),
      attempts: read(CONFIG.STORAGE_KEYS.attempts),
      notes: read(CONFIG.STORAGE_KEYS.notes),
      extras: read(CONFIG.STORAGE_KEYS.extras)
    };
  },
  apply(data) {
    if (Array.isArray(data.categories)) State.categories = data.categories;
    if (Array.isArray(data.recipes)) State.recipes = data.recipes;
    if (Array.isArray(data.attempts)) State.attempts = data.attempts;
    if (Array.isArray(data.notes)) State.notes = data.notes;
    if (isPlainObject(data.extras))
      State.extras = Object.assign(defaultExtras(), data.extras);
  },
  async load() {
    if (FileStorage.active) {
      State.backend = 'folder';
      this.normalizeAll();
      return;
    }
    let loaded = false;
    try {
      const fromDb = await DataDB.getMany(['categories', 'recipes', 'attempts', 'notes', 'extras']);
      if (['categories', 'recipes', 'attempts', 'notes'].some(k => fromDb[k] !== undefined)) {
        this.apply(fromDb);
        State.backend = 'idb';
        loaded = true;
        // Extras que solo vivan en localStorage (p. ej. tras usar la v7 y volver)
        if (fromDb.extras === undefined) {
          const localExtras = this.readLocal().extras;
          if (localExtras) this.apply({ extras: localExtras });
        }
      } else if (isPlainObject(fromDb.extras)) {
        // Solo extras en IndexedDB (p. ej. nombre/plan): no perderlos al
        // migrar o al crear las categorías base de la primera instalación.
        this.apply({ extras: fromDb.extras });
      }
    } catch (e) { console.warn('IndexedDB no disponible, usando localStorage'); }
    if (!loaded) {
      const local = this.readLocal();
      const hadLocal = ['categories', 'recipes', 'attempts', 'notes']
        .some(k => local[k] !== undefined);
      this.apply(local);
      if (hadLocal) {
        // Migración v5.4 (localStorage) -> IndexedDB, verificada antes de limpiar.
        try {
          await DataDB.setMany(this.snapshot());
          const check = await DataDB.getMany(['recipes']);
          if (Array.isArray(check.recipes) && check.recipes.length === State.recipes.length) {
            State.backend = 'idb';
            ['categories', 'recipes', 'attempts', 'notes'].forEach(k =>
              lsDel(CONFIG.STORAGE_KEYS[k]));
          }
        } catch (e) { State.backend = 'local'; }
      } else {
        // Primera instalación: solo categorías base, sin recetas de ejemplo.
        State.categories = [
          { id: 'c1', nombre: 'Desayunos' },
          { id: 'c2', nombre: 'Comidas' },
          { id: 'c3', nombre: 'Postres' }
        ];
        State.recipes = []; State.attempts = []; State.notes = [];
        try { await DataDB.setMany(this.snapshot()); State.backend = 'idb'; }
        catch (e) { State.backend = 'local'; }
        await this.save();
      }
    }
    this.normalizeAll();
  },
  saveLocalFallback() {
    const snap = this.snapshot();
    try {
      lsSet(CONFIG.STORAGE_KEYS.categories, JSON.stringify(snap.categories));
      lsSet(CONFIG.STORAGE_KEYS.recipes, JSON.stringify(snap.recipes));
      lsSet(CONFIG.STORAGE_KEYS.attempts, JSON.stringify(snap.attempts));
      lsSet(CONFIG.STORAGE_KEYS.notes, JSON.stringify(snap.notes));
      lsSet(CONFIG.STORAGE_KEYS.extras, JSON.stringify(snap.extras));
      if (onDataSaved) onDataSaved();
      return true;
    } catch (e) { return false; }
  },
  save() {
    if (FileStorage.active) {
      State.backend = 'folder';
      const done = FileStorage.save();
      if (onDataSaved) onDataSaved();
      return done;
    }
    const snap = clone(this.snapshot());
    this._queue = this._queue.then(async () => {
      if (State.backend === 'idb') {
        try {
          await DataDB.setMany(snap);
          this._quotaWarned = false;
          return true;
        } catch (e) { console.error('Error guardando en IndexedDB', e); }
      }
      const ok = (() => {
        try {
          lsSet(CONFIG.STORAGE_KEYS.categories, JSON.stringify(snap.categories));
          lsSet(CONFIG.STORAGE_KEYS.recipes, JSON.stringify(snap.recipes));
          lsSet(CONFIG.STORAGE_KEYS.attempts, JSON.stringify(snap.attempts));
          lsSet(CONFIG.STORAGE_KEYS.notes, JSON.stringify(snap.notes));
          lsSet(CONFIG.STORAGE_KEYS.extras, JSON.stringify(snap.extras));
          // lsSet traga errores: verificar que de verdad se guardó
          return lsGet(CONFIG.STORAGE_KEYS.recipes) === JSON.stringify(snap.recipes);
        } catch (e) { return false; }
      })();
      if (!ok && !this._quotaWarned) {
        this._quotaWarned = true;
        Toast.show('No se pudo guardar: espacio lleno. Exporta un respaldo.', Icons.warn);
      }
      return ok;
    });
    if (onDataSaved) onDataSaved();
    return this._queue;
  },
  saveDebounced: null, // se asigna tras definir debounce de guardado
  normalizeRecipe(r) {
    if (!r || typeof r !== 'object') return;
    if (typeof r.id !== 'string' || !r.id) r.id = generateId('r');
    if (typeof r.categoriaId !== 'string') r.categoriaId = '';
    if (typeof r.nombre !== 'string' || !r.nombre.trim()) r.nombre = 'Sin nombre';
    if (typeof r.ingredientes !== 'string') r.ingredientes = '';
    if (typeof r.pasos !== 'string') r.pasos = '';
    if (typeof r.notaFinal !== 'string') r.notaFinal = '';
    if (typeof r.fotoPath !== 'string') r.fotoPath = '';
    r.fotoPath = safeMediaSrc(r.fotoPath);
    r.favorito = !!r.favorito;
    r.tiempoMinutos = Math.max(0, parseInt(r.tiempoMinutos, 10) || 0);
    if (r.mediaType !== 'image' && r.mediaType !== 'video') delete r.mediaType;
    if (!Array.isArray(r.stepDone)) r.stepDone = [];
    if (!Array.isArray(r.timers)) r.timers = [];
    if (!Array.isArray(r.stepPhotos)) r.stepPhotos = [];
    r.stepPhotos = r.stepPhotos.map(p => safeMediaSrc(p) || '');
    if (typeof r.porciones !== 'number' || !(r.porciones >= 1))
      r.porciones = Math.max(1, parseInt(r.porciones, 10) || 4);
    if (typeof r.ajustePorciones !== 'boolean') r.ajustePorciones = true;
    // Campos nuevos opcionales (la v6 los ignora sin romperse)
    if (!Array.isArray(r.etiquetas)) r.etiquetas = [];
    r.etiquetas = r.etiquetas.filter(t => typeof t === 'string' && t.trim())
      .map(t => t.trim().slice(0, 30)).slice(0, 12);
    if (!['facil', 'media', 'dificil'].includes(r.dificultad)) delete r.dificultad;
    const stepCount = parseLines(r.pasos).length;
    r.stepDone = r.stepDone.map(Boolean).slice(0, stepCount);
    while (r.stepDone.length < stepCount) r.stepDone.push(false);
    r.stepPhotos = r.stepPhotos.slice(0, stepCount);
    while (r.stepPhotos.length < stepCount) r.stepPhotos.push('');
    r.timers = r.timers.filter(t => t && typeof t === 'object').map((t, i) => {
      const dur = Number.isFinite(t.durationSeconds) ? t.durationSeconds
        : ((parseInt(t.minutes || 0, 10) || 0) * 60 + (parseInt(t.seconds || 0, 10) || 0));
      return {
        id: typeof t.id === 'string' && t.id ? t.id : generateId('t'),
        name: typeof t.name === 'string' && t.name ? t.name : 'Cronómetro ' + (i + 1),
        durationSeconds: Math.max(0, Math.round(dur)),
        remainingSeconds: Number.isFinite(t.remainingSeconds)
          ? Math.max(0, Math.round(t.remainingSeconds)) : Math.max(0, Math.round(dur)),
        running: !!t.running && !!t.endAt,
        endAt: Number.isFinite(t.endAt) ? t.endAt : 0
      };
    }).filter(t => t.durationSeconds > 0);
  },
  normalizeExtras() {
    const ex = Object.assign(defaultExtras(), State.extras || {});
    if (!ex.plan || typeof ex.plan !== 'object') ex.plan = {};
    DAYS.forEach(([d]) => { if (!Array.isArray(ex.plan[d])) ex.plan[d] = []; });
    const recipeIds = new Set(State.recipes.map(r => r.id));
    DAYS.forEach(([d]) => {
      ex.plan[d] = ex.plan[d].filter(e => e && recipeIds.has(e.recipeId))
        .map(e => ({ recipeId: e.recipeId, porciones: Math.max(1, parseInt(e.porciones, 10) || 1) }));
    });
    if (!Array.isArray(ex.shopping)) ex.shopping = [];
    ex.shopping = ex.shopping.filter(i => i && typeof i.texto === 'string' && i.texto.trim())
      .map(i => ({
        id: typeof i.id === 'string' && i.id ? i.id : generateId('s'),
        texto: i.texto.slice(0, 300), checked: !!i.checked,
        origen: typeof i.origen === 'string' ? i.origen.slice(0, 120) : '',
        fuente: ['plan', 'receta', 'manual'].includes(i.fuente) ? i.fuente : ''
      }));
    if (!Array.isArray(ex.recent)) ex.recent = [];
    ex.recent = ex.recent.filter(id => recipeIds.has(id)).slice(0, 12);
    if (!isPlainObject(ex.checkedIngredients)) ex.checkedIngredients = {};
    Object.keys(ex.checkedIngredients).forEach(recipeId => {
      const list = ex.checkedIngredients[recipeId];
      if (!recipeIds.has(recipeId) || !Array.isArray(list)) {
        delete ex.checkedIngredients[recipeId];
        return;
      }
      ex.checkedIngredients[recipeId] = Array.from(new Set(
        list.map(n => parseInt(n, 10)).filter(n => Number.isInteger(n) && n >= 0)));
    });
    if (!isPlainObject(ex.cookSession) || !recipeIds.has(ex.cookSession.recipeId)) {
      ex.cookSession = null;
    } else {
      const cs = ex.cookSession;
      ex.cookSession = {
        recipeId: cs.recipeId,
        step: Math.max(0, parseInt(cs.step, 10) || 0),
        portions: Math.max(1, Math.min(200, parseInt(cs.portions, 10) || 1)),
        phase: ['mise', 'step', 'finish'].includes(cs.phase) ? cs.phase : 'mise',
        miseChecked: Array.isArray(cs.miseChecked)
          ? Array.from(new Set(cs.miseChecked.map(n => parseInt(n, 10))
              .filter(n => Number.isInteger(n) && n >= 0))) : [],
        startedAt: Number.isFinite(cs.startedAt) && cs.startedAt > 0 ? cs.startedAt : Date.now()
      };
    }
    ex.trash = purgeTrash(ex.trash).map(e => ({
      recipe: e.recipe, deletedAt: new Date(e.deletedAt).toISOString()
    }));
    if (!isPlainObject(ex.planHistory)) ex.planHistory = {};
    Object.keys(ex.planHistory).forEach(week => {
      const plan = ex.planHistory[week];
      if (!isPlainObject(plan)) { delete ex.planHistory[week]; return; }
      DAYS.forEach(([d]) => {
        plan[d] = (Array.isArray(plan[d]) ? plan[d] : [])
          .filter(e => e && recipeIds.has(e.recipeId))
          .map(e => ({ recipeId: e.recipeId, porciones: Math.max(1, parseInt(e.porciones, 10) || 1) }));
      });
      if (!planHasEntries(plan)) delete ex.planHistory[week];
    });
    if (ex.viewMode !== 'list') ex.viewMode = 'grid';
    if (!['dark', 'light', 'system'].includes(ex.theme)) ex.theme = null;
    if (!['durazno','rosa','menta','cielo','lavanda','cacao'].includes(ex.palette)) ex.palette = 'durazno';
    if (!['redondeada','clasica','compacta'].includes(ex.uiStyle)) ex.uiStyle = 'redondeada';
    if (!/^#[0-9a-f]{6}$/i.test(ex.customColor || '')) ex.customColor = '';
    if (!['redondeada','clasica','moderna'].includes(ex.fontStyle)) ex.fontStyle = 'redondeada';
    if (!['degradado','liso','puntos'].includes(ex.bgStyle)) ex.bgStyle = 'degradado';
    ex.animations = ex.animations !== false;
    if (!['normal','grandes','pequenas'].includes(ex.cardSize)) ex.cardSize = 'normal';
    const hs = (ex.homeSections && typeof ex.homeSections === 'object') ? ex.homeSections : {};
    ex.homeSections = { hero: hs.hero !== false, stats: hs.stats !== false,
      recent: hs.recent !== false, favs: hs.favs !== false,
      fast: hs.fast !== false, tools: hs.tools !== false };
    if (!['home','recipes','planner','shopping'].includes(ex.startView)) ex.startView = 'home';
    if (!['normal','grande','enorme'].includes(ex.cookText)) ex.cookText = 'normal';
    if (!['ancha','cuadrada','alta'].includes(ex.photoShape)) ex.photoShape = 'ancha';
    ex.shadows = ex.shadows !== false;
    if (!ex.tutorialsDone || typeof ex.tutorialsDone !== 'object') ex.tutorialsDone = {};
    ex.showTutorialsNav = ex.showTutorialsNav === true;
    ex.mascot = ex.mascot !== false;
    ex.fontScale = Number.isFinite(ex.fontScale)
      ? Math.max(0.85, Math.min(1.3, ex.fontScale)) : 1;
    ex.userName = cleanUserName(ex.userName);
    State.extras = ex;
  },
  normalizeAll() {
    if (!Array.isArray(State.categories)) State.categories = [];
    if (!Array.isArray(State.recipes)) State.recipes = [];
    if (!Array.isArray(State.attempts)) State.attempts = [];
    if (!Array.isArray(State.notes)) State.notes = [];
    const seenCats = new Set();
    State.categories = State.categories.filter(c => c && typeof c === 'object').map(c => {
      if (typeof c.id !== 'string' || !c.id || seenCats.has(c.id)) c.id = generateId('c');
      seenCats.add(c.id);
      if (typeof c.nombre !== 'string' || !c.nombre.trim()) c.nombre = 'Sin nombre';
      return c;
    });
    State.recipes = State.recipes.filter(isPlainObject);
    const seenRecipes = new Set();
    State.recipes.forEach(r => {
      this.normalizeRecipe(r);
      if (seenRecipes.has(r.id)) r.id = generateId('r');
      seenRecipes.add(r.id);
    });
    State.attempts = State.attempts.filter(a => a && typeof a === 'object');
    State.attempts.forEach(a => {
      if (typeof a.id !== 'string' || !a.id) a.id = generateId('a');
      if (typeof a.recipeId !== 'string') a.recipeId = '';
      if (typeof a.date !== 'string' || isNaN(Date.parse(a.date))) a.date = new Date().toISOString();
      a.rating = Math.min(5, Math.max(0, parseInt(a.rating, 10) || 0));
      if (typeof a.notes !== 'string') a.notes = '';
      a.photo = safeMediaSrc(a.photo) || '';
    });
    State.notes = State.notes.filter(n => n && typeof n === 'object');
    State.notes.forEach(n => {
      if (typeof n.id !== 'string' || !n.id) n.id = generateId('n');
      if (typeof n.title !== 'string') n.title = 'Sin título';
      if (typeof n.content !== 'string') n.content = '';
      if (typeof n.date !== 'string' || isNaN(Date.parse(n.date))) n.date = new Date().toISOString();
    });
    this.normalizeExtras();
  }
};
Storage.saveDebounced = debounce(() => Storage.save(), 600);

/* ================= Respaldo 5.4 (+ extras opcionales) ================= */
const DataIO = {
  buildBackup() {
    return {
      version: CONFIG.VERSION,
      exportDate: new Date().toISOString(),
      categories: clone(State.categories),
      recipes: clone(State.recipes),
      attempts: clone(State.attempts),
      notes: clone(State.notes),
      extras: clone(State.extras)
    };
  },
  export() {
    const blob = new Blob([JSON.stringify(this.buildBackup(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const t = new Date();
    a.href = url;
    a.download = 'mi-recetario-backup-' + t.getFullYear() + '-' +
      String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    lsSet(CONFIG.STORAGE_KEYS.lastExport, new Date().toISOString());
    Toast.show('Respaldo descargado (' + State.recipes.length + ' recetas)', Icons.save);
    AudioEngine.success();
    if (State.view === 'settings') render();
  },
  /* Valida y sanea sin tocar los datos actuales. Lanza Error si no vale. */
  validate(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data))
      throw new Error('El archivo no es un respaldo válido');
    if (!Array.isArray(data.categories) || !Array.isArray(data.recipes))
      throw new Error('El respaldo no trae categorías y recetas');
    if (data.attempts !== undefined && !Array.isArray(data.attempts))
      throw new Error('Los intentos del respaldo están dañados');
    if (data.notes !== undefined && !Array.isArray(data.notes))
      throw new Error('Las notas del respaldo están dañadas');
    if (data.extras !== undefined && !isPlainObject(data.extras))
      throw new Error('Las preferencias del respaldo están dañadas');
    const damaged = list => Array.isArray(list) && list.some(x => !isPlainObject(x));
    if (damaged(data.categories) || damaged(data.recipes) ||
        damaged(data.attempts) || damaged(data.notes))
      throw new Error('El respaldo trae registros dañados');
    const clean = clone({
      categories: data.categories, recipes: data.recipes,
      attempts: data.attempts || [], notes: data.notes || []
    });
    const catIds = new Set();
    clean.categories.forEach(c => {
      if (!c || typeof c !== 'object') return;
      if (typeof c.id !== 'string' || !c.id || catIds.has(c.id)) c.id = generateId('c');
      catIds.add(c.id);
    });
    const recipeIds = new Set();
    clean.recipes.forEach(r => {
      if (!r || typeof r !== 'object') return;
      if (typeof r.id !== 'string' || !r.id || recipeIds.has(r.id)) r.id = generateId('r');
      recipeIds.add(r.id);
      if (typeof r.categoriaId === 'string' && r.categoriaId && !catIds.has(r.categoriaId))
        r.categoriaId = '';
    });
    const keep = {
      categories: State.categories, recipes: State.recipes,
      attempts: State.attempts, notes: State.notes, extras: State.extras
    };
    try {
      State.categories = clean.categories; State.recipes = clean.recipes;
      State.attempts = clean.attempts; State.notes = clean.notes;
      if (isPlainObject(data.extras))
        State.extras = Object.assign(defaultExtras(), clone(data.extras));
      Storage.normalizeAll();
      return {
        categories: State.categories, recipes: State.recipes,
        attempts: State.attempts, notes: State.notes, extras: State.extras,
        hasAttempts: data.attempts !== undefined,
        hasNotes: data.notes !== undefined,
        hasExtras: isPlainObject(data.extras)
      };
    } finally {
      // Validar nunca debe tocar los datos actuales, ni si algo truena.
      State.categories = keep.categories; State.recipes = keep.recipes;
      State.attempts = keep.attempts; State.notes = keep.notes; State.extras = keep.extras;
    }
  },
  async applyImport(clean) {
    const snapshot = clone({
      categories: State.categories, recipes: State.recipes,
      attempts: State.attempts, notes: State.notes, extras: State.extras
    });
    State.categories = clean.categories;
    State.recipes = clean.recipes;
    if (clean.hasAttempts) State.attempts = clean.attempts;
    if (clean.hasNotes) State.notes = clean.notes;
    if (clean.hasExtras) State.extras = clean.extras;
    State.portionsMap = {};
    lsSet(CONFIG.STORAGE_KEYS.portions, '{}');
    Storage.normalizeAll();
    const ok = await Storage.save();
    if (ok === false) {
      State.categories = snapshot.categories; State.recipes = snapshot.recipes;
      State.attempts = snapshot.attempts; State.notes = snapshot.notes;
      State.extras = snapshot.extras;
      Storage.normalizeAll();
      await Storage.save();
      return false;
    }
    return true;
  },
  importFile(file) {
    if (!file) return;
    if (file.size > 60 * 1024 * 1024) {
      Toast.show('El archivo es demasiado grande para ser un respaldo', Icons.warn);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => Toast.show('No se pudo leer el archivo', Icons.warn);
    reader.onload = async e => {
      let clean;
      try { clean = this.validate(JSON.parse(e.target.result)); }
      catch (err) {
        Toast.show(err.message || 'Archivo inválido', Icons.warn);
        AudioEngine.error();
        return;
      }
      const parts = [clean.recipes.length + ' recetas', clean.categories.length + ' categorías'];
      if (clean.hasAttempts) parts.push(clean.attempts.length + ' intentos');
      if (clean.hasNotes) parts.push(clean.notes.length + ' notas');
      const keepNote = (!clean.hasAttempts || !clean.hasNotes)
        ? ' Lo que el respaldo no trae (intentos o diario) se conserva como está.' : '';
      const go = await Modal.confirm('Importar respaldo',
        'El archivo trae ' + parts.join(', ') + '. Reemplazará tus datos actuales.' + keepNote + ' ¿Continuar?',
        'Importar');
      if (!go) return;
      let ok = false;
      try { ok = await this.applyImport(clean); }
      catch (err) { console.error('Error importando respaldo', err); }
      if (!ok) {
        Toast.show('No se pudo importar: espacio lleno. Tus datos quedaron como estaban.', Icons.warn);
        return;
      }
      goView('home');
      Toast.show('Respaldo importado: ' + clean.recipes.length + ' recetas', Icons.check);
      AudioEngine.success();
    };
    reader.readAsText(file);
  }
};

/* ================= Fotos ================= */
async function compressImageFile(file) {
  if (file.size > CONFIG.MAX_PHOTO_MB * 1024 * 1024) throw new Error('foto demasiado grande');
  let bitmap = null;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) {
    bitmap = await new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagen inválida')); };
      img.src = url;
    });
  }
  const scale = Math.min(1, CONFIG.PHOTO_MAX_WIDTH / bitmap.width, CONFIG.PHOTO_MAX_HEIGHT / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();
  let quality = CONFIG.PHOTO_QUALITY;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > 450000 && quality > 0.4) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  return dataUrl;
}
async function mediaFileToData(file) {
  if (!file) return null;
  if (file.type.startsWith('video/')) {
    if (file.size > CONFIG.MAX_VIDEO_MB * 1024 * 1024)
      throw new Error('El video supera los ' + CONFIG.MAX_VIDEO_MB + ' MB');
    const data = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error('No se pudo leer el video'));
      r.readAsDataURL(file);
    });
    return { data, mediaType: 'video' };
  }
  return { data: await compressImageFile(file), mediaType: 'image' };
}
/* Resuelve medios fs: de la carpeta tras renderizar. Las object URL se
   cachean por nombre para no crear una nueva (y filtrarla) en cada render. */
const fsMediaCache = new Map();
function hydrateMedia(root) {
  $$('img[data-fs],video[data-fs]', root || document).forEach(async el => {
    const name = el.dataset.fs;
    if (!fsMediaCache.has(name))
      fsMediaCache.set(name, FileStorage.readMedia(name));
    const url = await fsMediaCache.get(name);
    if (url && el.isConnected) el.src = url;
    else if (!url) fsMediaCache.delete(name);
  });
}
function mediaHtml(recipe, cls, controls) {
  const src = safeMediaSrc(recipe.fotoPath);
  const isVideo = recipe.mediaType === 'video' || /\.(mp4|webm|ogg|mov)$/i.test(src);
  if (!src) return '<div class="ph" aria-hidden="true">' + Icons.utensils + '</div>';
  const videoAttrs = controls ? ' controls playsinline preload="metadata"'
    : ' muted loop playsinline preload="metadata"';
  if (src.startsWith('fs:')) {
    const name = esc(src.slice(3));
    return isVideo
      ? '<video data-fs="' + name + '"' + videoAttrs + '></video>'
      : '<img data-fs="' + name + '" alt="" loading="lazy" decoding="async">';
  }
  return isVideo
    ? '<video src="' + esc(src) + '" referrerpolicy="no-referrer"' + videoAttrs + '></video>'
    : '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="' + (cls || '') + '">';
}
function photoHtml(src, alt, cls) {
  const safe = safeMediaSrc(src);
  if (!safe) return '';
  if (safe.startsWith('fs:'))
    return '<img data-fs="' + esc(safe.slice(3)) + '" alt="' + esc(alt || '') + '" loading="lazy">';
  return '<img src="' + esc(safe) + '" alt="' + esc(alt || '') + '" loading="lazy" referrerpolicy="no-referrer"' +
    (cls ? ' class="' + esc(cls) + '"' : '') + '>';
}

/* ================= Toast y modal ================= */
const Toast = {
  _timer: null, _hideTimer: null,
  show(text, icon, opts) {
    opts = opts || {};
    const el = byId('toast');
    byId('toastText').textContent = text;
    byId('toastIcon').innerHTML = icon || Icons.check;
    const btn = byId('toastAction');
    if (opts.actionLabel && opts.onAction) {
      btn.hidden = false;
      btn.textContent = opts.actionLabel;
      btn.onclick = () => { this.hide(); opts.onAction(); };
    } else { btn.hidden = true; btn.onclick = null; }
    clearTimeout(this._hideTimer);
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.hide(), opts.duration || 3600);
  },
  hide() {
    const el = byId('toast');
    el.classList.remove('show');
    clearTimeout(this._hideTimer);
    this._hideTimer = setTimeout(() => { el.hidden = true; }, 260);
  }
};
const Modal = {
  _resolve: null, _lastFocus: null,
  confirm(title, text, confirmLabel, cancelLabel) {
    if (this._resolve) return Promise.resolve(false);
    return new Promise(resolve => {
      this._resolve = resolve;
      this._lastFocus = document.activeElement;
      byId('modalTitle').textContent = title;
      byId('modalText').textContent = text;
      const btn = byId('modalConfirmBtn');
      btn.textContent = confirmLabel || 'Confirmar';
      btn.className = 'btn ' + (/borrar|eliminar|descartar/i.test(confirmLabel || '') ? 'btn-danger' : 'btn-primary');
      byId('modalCancelBtn').textContent = cancelLabel || 'Cancelar';
      byId('modalOverlay').hidden = false;
      byId('modalCancelBtn').focus();
    });
  },
  close(result) {
    byId('modalOverlay').hidden = true;
    if (this._lastFocus && this._lastFocus.isConnected && this._lastFocus.focus) this._lastFocus.focus();
    if (this._resolve) { const r = this._resolve; this._resolve = null; r(!!result); }
  }
};

/* ================= Temporizadores globales ================= */
const Timers = {
  list: [], _interval: null,
  load() {
    try {
      const raw = JSON.parse(lsGet(CONFIG.STORAGE_KEYS.activeTimers) || '[]');
      if (Array.isArray(raw)) this.list = raw.filter(t => t && t.id && t.endAt);
    } catch (e) { this.list = []; }
    // Restaurar el cronómetro principal de la v6 (mr_timer_state)
    try {
      const legacy = JSON.parse(lsGet(CONFIG.STORAGE_KEYS.timer) || 'null');
      if (legacy && legacy.endAt && legacy.endAt > Date.now() &&
          !this.list.some(t => t.legacy)) {
        const recipe = State.recipes.find(r => r.id === legacy.recipeId);
        this.list.push({
          id: generateId('tm'), legacy: true,
          name: recipe ? recipe.nombre : 'Cronómetro',
          recipeId: legacy.recipeId || '', endAt: legacy.endAt,
          durationSeconds: Math.max(1, Math.round((legacy.endAt - Date.now()) / 1000)),
          pausedRemaining: 0
        });
      }
    } catch (e) {}
    this.list = this.list.filter(t => t.pausedRemaining > 0 || t.endAt > Date.now() - 1000);
    this.persist();
    this.startLoop();
    this.renderBar();
  },
  persist() {
    lsSet(CONFIG.STORAGE_KEYS.activeTimers, JSON.stringify(this.list));
    const legacy = this.list.find(t => t.legacy && !t.pausedRemaining);
    if (legacy) lsSet(CONFIG.STORAGE_KEYS.timer,
      JSON.stringify({ endAt: legacy.endAt, recipeId: legacy.recipeId }));
    else if (!this.list.some(t => t.legacy)) lsDel(CONFIG.STORAGE_KEYS.timer);
  },
  add(name, seconds, recipeId) {
    seconds = Math.round(Number(seconds));
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    const t = {
      id: generateId('tm'), name: name || 'Temporizador',
      recipeId: recipeId || '', durationSeconds: Math.round(seconds),
      endAt: Date.now() + seconds * 1000, pausedRemaining: 0
    };
    this.list.push(t);
    this.persist(); this.startLoop(); this.renderBar(); this.renderCookTimers();
    Toast.show('Temporizador de ' + formatTime(seconds) + ' iniciado', Icons.clock);
    if (typeof Mascot !== 'undefined')
      Mascot.react('think', 'Temporizador de ' + formatTime(seconds) + ' en marcha. Yo vigilo el reloj ⏲️', '⏲️');
    return t;
  },
  remaining(t) {
    return t.pausedRemaining > 0 ? t.pausedRemaining
      : Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
  },
  toggle(id) {
    const t = this.list.find(x => x.id === id);
    if (!t) return;
    if (t.pausedRemaining > 0) {
      t.endAt = Date.now() + t.pausedRemaining * 1000;
      t.pausedRemaining = 0;
    } else {
      t.pausedRemaining = this.remaining(t);
    }
    this.persist(); this.renderBar(); this.renderCookTimers(); this.syncDisplays();
  },
  remove(id) {
    this.list = this.list.filter(t => t.id !== id);
    this.persist(); this.renderBar(); this.renderCookTimers();
  },
  startLoop() {
    if (this._interval) return;
    this._interval = setInterval(() => this.tick(), 250);
  },
  tick() {
    let changed = false;
    this.list.slice().forEach(t => {
      if (!t.pausedRemaining && t.endAt && t.endAt <= Date.now()) {
        this.list = this.list.filter(x => x.id !== t.id);
        changed = true;
        notifyTimerDone('¡Tiempo! ' + t.name);
        if (typeof Mascot !== 'undefined')
          Mascot.react('wow', '¡Tiempo! ' + t.name + ' ⏰ A revisar la cocina.', '⏰⭐', true);
      }
    });
    if (changed) { this.persist(); this.renderBar(); this.renderCookTimers(); }
    this.syncDisplays();
  },
  syncDisplays() {
    $$('[data-timer-display]').forEach(el => {
      const t = this.list.find(x => x.id === el.dataset.timerDisplay);
      if (t) el.textContent = formatTime(this.remaining(t));
    });
    const running = this.list.filter(t => !t.pausedRemaining);
    document.title = running.length
      ? '(' + formatTime(Math.min(...running.map(t => this.remaining(t)))) + ') Mi Recetario'
      : baseTitle();
  },
  pillHtml(t) {
    const paused = t.pausedRemaining > 0;
    return '<div class="timer-pill' + (paused ? '' : '') + '">' +
      '<span>' + esc(t.name) + '</span>' +
      '<span class="time" data-timer-display="' + esc(t.id) + '">' + formatTime(this.remaining(t)) + '</span>' +
      '<button type="button" data-action="timer-toggle" data-id="' + esc(t.id) + '" aria-label="' +
        (paused ? 'Reanudar' : 'Pausar') + ' temporizador ' + esc(t.name) + '">' +
        (paused ? Icons.play : Icons.pause) + '</button>' +
      '<button type="button" data-action="timer-remove" data-id="' + esc(t.id) + '" aria-label="Quitar temporizador ' + esc(t.name) + '">' + Icons.x + '</button>' +
      '</div>';
  },
  renderBar() {
    const bar = byId('timerBar');
    if (!bar) return;
    bar.hidden = this.list.length === 0;
    bar.innerHTML = this.list.map(t => this.pillHtml(t)).join('');
  },
  renderCookTimers() {
    const wrap = byId('cookTimers');
    if (wrap) wrap.innerHTML = this.list.map(t =>
      '<div class="timer-card"><div class="grow"><div class="name">' + esc(t.name) + '</div></div>' +
      '<div class="disp" data-timer-display="' + esc(t.id) + '">' + formatTime(this.remaining(t)) + '</div>' +
      '<button type="button" class="icon-btn" data-action="timer-toggle" data-id="' + esc(t.id) + '" aria-label="Pausar o reanudar">' +
        (t.pausedRemaining > 0 ? Icons.play : Icons.pause) + '</button>' +
      '<button type="button" class="icon-btn" data-action="timer-remove" data-id="' + esc(t.id) + '" aria-label="Quitar">' + Icons.x + '</button></div>'
    ).join('');
  }
};

/* ================= Ayudantes de recetas ================= */
const catName = id => {
  const c = State.categories.find(x => x.id === id);
  return c ? c.nombre : 'Sin categoría';
};
const recipeById = id => State.recipes.find(r => r.id === id) || null;
function attemptsOf(recipeId) {
  return State.attempts.filter(a => a.recipeId === recipeId)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
function avgRating(recipeId) {
  const list = attemptsOf(recipeId).filter(a => a.rating > 0);
  if (!list.length) return 0;
  return list.reduce((s, a) => s + a.rating, 0) / list.length;
}
function starsHtml(rating) {
  const full = Math.round(rating);
  return '<span class="stars" aria-label="' + rating.toFixed(1) + ' de 5">' +
    '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full) + '</span>';
}
function currentPortions(recipe) {
  if (!recipe.ajustePorciones) return recipe.porciones;
  const saved = State.portionsMap[recipe.id];
  return saved && saved >= 1 ? saved : recipe.porciones;
}
function setPortions(recipe, portions) {
  portions = Math.max(1, Math.min(200, Math.round(portions)));
  State.portionsMap[recipe.id] = portions;
  lsSet(CONFIG.STORAGE_KEYS.portions, JSON.stringify(State.portionsMap));
  return portions;
}
function scaledIngredients(recipe, portions) {
  const p = portions || currentPortions(recipe);
  if (!recipe.ajustePorciones || p === recipe.porciones) return recipe.ingredientes;
  return scaleIngredientsText(recipe.ingredientes, p / recipe.porciones);
}
function difficultyLabel(d) {
  return { facil: 'Fácil', media: 'Media', dificil: 'Difícil' }[d] || '';
}
function badgesHtml(recipe) {
  const avg = avgRating(recipe.id);
  let h = '<span class="badge accent">' + esc(catName(recipe.categoriaId)) + '</span>';
  if (recipe.tiempoMinutos) h += '<span class="badge">' + Icons.clock + recipe.tiempoMinutos + ' min</span>';
  h += '<span class="badge">' + Icons.users + recipe.porciones + ' porciones</span>';
  if (recipe.dificultad) h += '<span class="badge">' + Icons.flame + difficultyLabel(recipe.dificultad) + '</span>';
  if (avg) h += '<span class="badge"><span class="stars">★</span>' + avg.toFixed(1).replace('.', ',') + '</span>';
  (recipe.etiquetas || []).slice(0, 3).forEach(t =>
    h += '<span class="badge">' + Icons.tag + esc(t) + '</span>');
  return h;
}
function recipeCardHtml(recipe, preview, matchCount) {
  /* Tarjeta como artículo con enlace estirado: toda la superficie abre la
     receta y el corazón es un botón hermano (nunca anidado), así ningún
     elemento interno se roba el clic. */
  const fav = preview
    ? '<span class="fav-dot' + (recipe.favorito ? ' on' : '') + '" aria-hidden="true">' + Icons.heart + '</span>'
    : '<button type="button" class="fav-dot' + (recipe.favorito ? ' on' : '') +
      '" data-action="toggle-fav" data-id="' + esc(recipe.id) + '" aria-pressed="' + !!recipe.favorito +
      '" aria-label="' + (recipe.favorito ? 'Quitar de favoritos: ' : 'Marcar favorita: ') +
      esc(recipe.nombre) + '">' + Icons.heart + '</button>';
  const title = preview
    ? '<span class="card-title">' + esc(recipe.nombre) + '</span>'
    : '<a class="card-link" href="#/receta/' + encodeURIComponent(recipe.id) +
      '" data-action="open-recipe" data-id="' + esc(recipe.id) + '">' +
      esc(recipe.nombre) + '</a>';
  return '<article class="recipe-card' + (preview ? ' preview' : '') + '"' +
    (preview ? ' aria-hidden="true"'
      : ' data-action="open-recipe" data-id="' + esc(recipe.id) + '"') + '>' +
    '<div class="thumb">' + mediaHtml(recipe) + '</div>' +
    '<div class="body"><h3>' + title + '</h3>' +
    '<div class="badges">' + badgesHtml(recipe) +
    (matchCount ? '<span class="badge accent">' + matchCount +
      (matchCount === 1 ? ' ingrediente tuyo' : ' ingredientes tuyos') + '</span>' : '') +
    '</div></div>' + fav + '</article>';
}
function touchRecent(id) {
  State.extras.recent = [id, ...State.extras.recent.filter(x => x !== id)].slice(0, 12);
  Storage.saveDebounced();
}
function allTags() {
  const set = new Set();
  State.recipes.forEach(r => (r.etiquetas || []).forEach(t => set.add(t)));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
}
function filteredRecipes() {
  const q = normalizeText(State.search).split(/\s+/).filter(Boolean);
  let list = State.recipes.filter(r => {
    if (State.filterCat === 'fav' && !r.favorito) return false;
    if (State.filterCat !== 'all' && State.filterCat !== 'fav' && r.categoriaId !== State.filterCat) return false;
    if (State.filterFav && !r.favorito) return false;
    if (State.filterFast && !(r.tiempoMinutos > 0 && r.tiempoMinutos <= 30)) return false;
    if (State.filterPhoto && !safeMediaSrc(r.fotoPath)) return false;
    if (State.filterTag && !(r.etiquetas || []).includes(State.filterTag)) return false;
    if (q.length) {
      const hay = normalizeText([r.nombre, catName(r.categoriaId), r.ingredientes,
        (r.etiquetas || []).join(' ')].join(' '));
      if (!q.every(w => hay.includes(w))) return false;
    }
    return true;
  });
  const by = {
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
    rapidas: (a, b) => (a.tiempoMinutos || 9999) - (b.tiempoMinutos || 9999),
    favoritas: (a, b) => (b.favorito - a.favorito) || a.nombre.localeCompare(b.nombre, 'es'),
    mejor: (a, b) => avgRating(b.id) - avgRating(a.id),
    recientes: (a, b) => {
      const ia = State.extras.recent.indexOf(a.id), ib = State.extras.recent.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
  };
  if (by[State.sortMode]) list = list.slice().sort(by[State.sortMode]);
  const pantryTerms = parsePantryInput(State.pantry);
  if (pantryTerms.length)
    list = rankByPantry(list, pantryTerms).map(x => x.recipe);
  return list;
}
function pantryMatches(recipe) {
  return pantryMatchCount(recipe, parsePantryInput(State.pantry));
}

/* ================= Navegación ================= */
const NAV = [
  ['home', 'Inicio', Icons.home],
  ['recipes', 'Recetas', Icons.book],
  ['shopping', 'Compras', Icons.cart],
  ['planner', 'Semana', Icons.calendar],
  ['journal', 'Diario', Icons.journal],
  ['settings', 'Ajustes', Icons.gear]
];
function navHtml() {
  const pending = State.extras.shopping.filter(i => !i.checked).length;
  const items = State.extras.showTutorialsNav
    ? NAV.slice(0, 5).concat([['tutorials', 'Tutoriales', Icons.grad]], NAV.slice(5))
    : NAV;
  return items.map(([view, label, icon]) =>
    '<button type="button" class="nav-item' + (State.view === view ? ' active' : '') +
    '" data-action="nav" data-view="' + view + '"' +
    (State.view === view ? ' aria-current="page"' : '') + '>' + icon +
    '<span>' + label + '</span>' +
    (view === 'shopping' && pending ? '<span class="nav-badge">' + pending + '</span>' : '') +
    '</button>').join('');
}
/* Rutas con hash (#/recetas, #/receta/<id>…): el botón atrás del celular
   vuelve a la vista anterior, recargar conserva el lugar y una receta se
   puede enlazar. Sin servidor, el hash es la ruta que GitHub Pages respeta. */
const ROUTE_NAMES = {
  home: 'inicio', recipes: 'recetas', shopping: 'compras', planner: 'semana',
  journal: 'diario', settings: 'ajustes', tools: 'herramientas', attempts: 'intentos', tutorials: 'tutoriales'
};
const VIEW_TITLES = {
  home: 'Inicio', recipes: 'Recetas', shopping: 'Lista de compras',
  planner: 'Plan semanal', journal: 'Diario', settings: 'Ajustes',
  tools: 'Herramientas', attempts: 'Mis intentos', tutorials: 'Tutoriales', editor: 'Editar receta',
  noteEditor: 'Nota'
};
function routeHash(view) {
  view = view || State.view;
  if (view === 'detail' && State.currentRecipeId)
    return '#/receta/' + encodeURIComponent(State.currentRecipeId);
  if (view === 'editor')
    return editorDraft && editorDraft.id
      ? '#/editor/' + encodeURIComponent(editorDraft.id) : '#/nueva-receta';
  if (view === 'noteEditor')
    return State.editingNoteId
      ? '#/diario/' + encodeURIComponent(State.editingNoteId) : '#/diario/nueva';
  return '#/' + (ROUTE_NAMES[view] || 'inicio');
}
function parseRoute(hash) {
  const parts = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean)
    .map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } });
  if (!parts.length) return { view: (State.extras && State.extras.startView) || 'home' };
  const byName = Object.fromEntries(Object.entries(ROUTE_NAMES).map(([v, n]) => [n, v]));
  if (parts[0] === 'receta' && parts[1]) return { view: 'detail', recipeId: parts[1] };
  if (parts[0] === 'nueva-receta') return { view: 'editor', editorId: '' };
  if (parts[0] === 'editor') return { view: 'editor', editorId: parts[1] || '' };
  if (parts[0] === 'diario' && parts[1])
    return { view: 'noteEditor', noteId: parts[1] === 'nueva' ? null : parts[1] };
  if (byName[parts[0]]) return { view: byName[parts[0]] };
  return { view: 'home' };
}
function baseTitle() {
  if (State.view === 'detail' && State.recipe) return State.recipe.nombre + ' · Mi Recetario';
  const t = VIEW_TITLES[State.view];
  return t && State.view !== 'home' ? t + ' · Mi Recetario' : 'Mi Recetario';
}
function syncRoute(replace) {
  const hash = routeHash();
  if (window.location.hash === hash) return;
  try {
    if (replace) window.history.replaceState(null, '', hash);
    else window.history.pushState(null, '', hash);
  } catch (e) { window.location.hash = hash; }
}
function applyRoute(route) {
  if (!route) route = parseRoute(window.location.hash);
  if (route.view === 'detail') {
    if (!recipeById(route.recipeId)) { goView('recipes', { replace: true }); return; }
    State.currentRecipeId = route.recipeId;
  } else if (route.view === 'editor') {
    const draftId = editorDraft ? editorDraft.id || '' : null;
    if (draftId !== (route.editorId || '')) {
      const recipe = route.editorId ? recipeById(route.editorId) : null;
      if (route.editorId && !recipe) { goView('recipes', { replace: true }); return; }
      setEditorDraft(newDraft(recipe), { keepStored: !!recipe });
    }
  } else if (route.view === 'noteEditor') {
    State.editingNoteId = route.noteId;
  }
  goView(route.view, { fromRoute: true });
}
function goView(view, opts) {
  opts = opts || {};
  if (typeof Mascot !== 'undefined') Mascot.hideBubble();
  State.view = view;
  render();
  if (!opts.fromRoute) syncRoute(!!opts.replace);
  if (!opts.keepScroll) {
    byId('viewRoot').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
}
function render() {
  byId('sideNav').innerHTML = navHtml();
  byId('bottomNav').innerHTML = navHtml();
  const root = byId('viewRoot');
  const views = {
    home: viewHome, recipes: viewRecipes, detail: viewDetail,
    editor: viewEditor, shopping: viewShopping, planner: viewPlanner,
    journal: viewJournal, noteEditor: viewNoteEditor, attempts: viewAttempts,
    tools: viewTools, settings: viewSettings, tutorials: viewTutorials
  };
  root.innerHTML = (views[State.view] || viewHome)();
  if (!Timers.list.some(t => !t.pausedRemaining)) document.title = baseTitle();
  hydrateMedia(root);
  Mascot.sync();
  afterRender();
}
function afterRender() {
  if (State.view === 'editor') bindEditor();
  if (State.view === 'tools') bindConverter();
  if (State.view === 'tutorials') bindTutorials();
  Timers.renderBar();
}
function emptyState(icon, title, text, btnHtml) {
  return '<div class="empty"><div class="big">' + icon + '</div><h3>' + esc(title) +
    '</h3><p>' + esc(text) + '</p>' + (btnHtml || '') + '</div>';
}
function searchBoxHtml(placeholder) {
  return '<div class="search-box">' + Icons.search +
    '<input type="search" id="searchInput" placeholder="' + esc(placeholder) +
    '" value="' + esc(State.search) + '" aria-label="Buscar recetas" autocomplete="off">' +
    (State.search ? '<button type="button" class="search-clear" data-action="clear-search" aria-label="Limpiar búsqueda">' + Icons.x + '</button>' : '') +
    '</div>';
}
function bindSearch() {
  const input = byId('searchInput');
  if (!input) return;
  input.addEventListener('input', debounce(() => {
    State.search = input.value;
    const pos = input.selectionStart;
    render();
    const again = byId('searchInput');
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
  }, 220));
}

/* ================= Vista: inicio ================= */
function viewHome() {
  const recipes = State.recipes;
  const favs = recipes.filter(r => r.favorito);
  const fast = recipes.filter(r => r.tiempoMinutos > 0 && r.tiempoMinutos <= 30);
  const recent = State.extras.recent.map(recipeById).filter(Boolean);
  const featured = favs.find(r => safeMediaSrc(r.fotoPath)) || recipes.find(r => safeMediaSrc(r.fotoPath)) || recipes[0];
  const session = State.extras.cookSession;
  const sessionRecipe = session && recipeById(session.recipeId);
  const greet = greetingText();
  const hs = State.extras.homeSections || {};
  let h = '<div class="view">';
  if (hs.hero !== false && featured) {
    h += '<section class="hero"><div class="hero-text">' +
      '<span class="eyebrow">Receta destacada</span>' +
      '<h2>' + esc(featured.nombre) + '</h2>' +
      '<p>' + esc(catName(featured.categoriaId)) +
        (featured.tiempoMinutos ? ' · ' + featured.tiempoMinutos + ' minutos' : '') +
        ' · ' + featured.porciones + ' porciones. ' + esc(greet) + '</p>' +
      '<div class="hero-actions">' +
        '<button type="button" class="btn btn-primary" data-action="cook" data-id="' + esc(featured.id) + '">' + Icons.chef + ' Cocinar ahora</button>' +
        '<button type="button" class="btn btn-ghost" data-action="surprise">' + Icons.shuffle + ' Sorpréndeme</button>' +
      '</div></div>' +
      '<div class="hero-media">' + (safeMediaSrc(featured.fotoPath) ? mediaHtml(featured) : '<img class="hero-seal" src="icon-512.png" alt="La foca chef de Mi Recetario">') + '</div></section>';
  } else if (hs.hero !== false) {
    h += '<section class="hero"><div class="hero-text">' +
      '<span class="eyebrow">Mi Recetario v' + CONFIG.APP_VERSION + '</span>' +
      '<h2>Tu cocina, tu ritmo</h2>' +
      '<p>' + esc(greet) + ' Guarda tus recetas, ajusta porciones, planifica la semana y cocina paso a paso. ' +
      'Todo funciona sin conexión y tus datos no salen de este dispositivo.</p>' +
      '<div class="hero-actions">' +
        '<button type="button" class="btn btn-primary" data-action="new-recipe">' + Icons.plus + ' Crear mi primera receta</button>' +
        '<button type="button" class="btn btn-ghost" data-action="import">' + Icons.upload + ' Importar respaldo</button>' +
      '</div></div><div class="hero-media"><img class="hero-seal" src="icon-512.png" alt="La foca chef de Mi Recetario"></div></section>';
  }
  h += searchBoxHtml('Busca por nombre, ingrediente o categoría…');
  if (backupReminderDue(recipes.length, lsGet(CONFIG.STORAGE_KEYS.lastExport),
      lsGet(CONFIG.STORAGE_KEYS.backupSnooze))) {
    const lastExport = lsGet(CONFIG.STORAGE_KEYS.lastExport);
    h += '<div class="continue-banner backup-reminder" role="status"><div class="grow">' +
      '<div class="t">Hora de respaldar tus recetas</div>' +
      '<div class="d">' + (lastExport
        ? 'Tu último respaldo fue el ' + fmtDate(lastExport) + '.'
        : 'Todavía no exportas un respaldo.') +
      ' Tus recetas viven en este dispositivo; un respaldo te protege si lo pierdes o cambias de teléfono.</div></div>' +
      '<button type="button" class="btn btn-primary" data-action="export">' + Icons.download + ' Exportar</button>' +
      '<button type="button" class="btn btn-ghost" data-action="backup-snooze">Ahora no</button></div>';
  }
  if (sessionRecipe) {
    h += '<div class="continue-banner"><div class="grow">' +
      '<div class="t">Seguías cocinando: ' + esc(sessionRecipe.nombre) + '</div>' +
      '<div class="d">Paso ' + ((session.step || 0) + 1) + ' · toca para continuar donde ibas</div></div>' +
      '<button type="button" class="btn btn-primary" data-action="cook-resume">' + Icons.play + ' Continuar cocinando</button>' +
      '<button type="button" class="btn btn-ghost" data-action="cook-discard">Descartar</button></div>';
  }
  if (editorDraft && draftHasContent(editorDraft) && editorIsDirty()) {
    h += '<div class="continue-banner"><div class="grow">' +
      '<div class="t">Receta sin terminar: ' + esc(editorDraft.nombre || 'sin nombre todavía') + '</div>' +
      '<div class="d">Tu borrador se guardó solo en este dispositivo.</div></div>' +
      '<button type="button" class="btn btn-primary" data-action="draft-resume">' + Icons.edit + ' Seguir editando</button>' +
      '<button type="button" class="btn btn-ghost" data-action="draft-discard">Descartar</button></div>';
  }
  if (hs.stats !== false) h += '<div class="stats-row">' +
    statHtml(recipes.length, 'Recetas') + statHtml(favs.length, 'Favoritas') +
    statHtml(State.categories.length, 'Categorías') + statHtml(State.attempts.length, 'Intentos') +
    '</div>';
  h += '<div class="chip-row" role="group" aria-label="Categorías">' +
    '<button type="button" class="chip" data-action="filter-cat" data-id="all">Todas</button>' +
    '<button type="button" class="chip" data-action="filter-cat" data-id="fav">Favoritas</button>' +
    State.categories.map(c =>
      '<button type="button" class="chip" data-action="filter-cat" data-id="' + esc(c.id) + '">' + esc(c.nombre) + '</button>').join('') +
    '</div>';
  const section = (title, list, view) => {
    if (!list.length) return '';
    return '<section class="section"><div class="section-head"><h2>' + esc(title) + '</h2>' +
      '<button type="button" class="link" data-action="nav" data-view="' + view + '">Ver todas</button></div>' +
      '<div class="recipe-grid">' + list.slice(0, 4).map(r => recipeCardHtml(r)).join('') + '</div></section>';
  };
  if (State.search) {
    const found = filteredRecipes();
    h += '<section class="section"><div class="section-head"><h2>Resultados</h2></div>' +
      (found.length
        ? '<div class="recipe-grid">' + found.map(r => recipeCardHtml(r)).join('') + '</div>'
        : emptyState(Icons.search, 'Sin resultados', 'Nada coincide con «' + State.search + '». Prueba con otra palabra.')) +
      '</section>';
  } else {
    if (hs.recent !== false) h += section('Recientes', recent, 'recipes');
    if (hs.favs !== false) h += section('Favoritas', favs, 'recipes');
    if (hs.fast !== false) h += section('Rápidas, en 30 minutos o menos', fast, 'recipes');
    if (recipes.length && !recent.length && !favs.length && !fast.length)
      h += section('Tus recetas', recipes, 'recipes');
  }
  if (hs.tools !== false) h += '<section class="section"><div class="section-head"><h2>Herramientas</h2></div>' +
    '<div class="recipe-grid">' +
    toolCard('planner', Icons.calendar, 'Plan semanal', 'Organiza la semana y genera la compra') +
    toolCard('shopping', Icons.cart, 'Lista de compras', 'Ingredientes de varias recetas en una lista') +
    toolCard('tools', Icons.scale, 'Conversor y estadísticas', 'Temperaturas, tazas, gramos y tu actividad') +
    toolCard('attempts', Icons.chart, 'Mis intentos', 'Lo que ya cocinaste, con foto y nota') +
    toolCard('tutorials', Icons.book || Icons.chart, 'Tutoriales', 'Guías paso a paso para sacarle jugo a la app') +
    '</div></section>';
  h += '<p style="text-align:center;color:var(--text-3);margin:38px 0 6px;font-weight:650">' +
    esc(AI_CREDIT) + ' · Mi Recetario v' + CONFIG.APP_VERSION + '</p>';
  h += '</div>';
  setTimeout(bindSearch, 0);
  return h;
}
function statHtml(num, label) {
  return '<div class="stat"><div class="num">' + num + '</div><div class="lbl">' + esc(label) + '</div></div>';
}
function toolCard(view, icon, title, desc) {
  return '<button type="button" class="card pad" style="text-align:left;cursor:pointer" data-action="nav" data-view="' + view + '">' +
    '<span class="badge accent" style="padding:9px;border-radius:13px">' + icon + '</span>' +
    '<h3 style="font-family:var(--font-display);margin:12px 0 5px;font-size:1.25rem">' + esc(title) + '</h3>' +
    '<p style="color:var(--text-2);margin:0;line-height:1.45">' + esc(desc) + '</p></button>';
}

/* ================= Vista: recetas ================= */
function viewRecipes() {
  const list = filteredRecipes();
  const tags = allTags();
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Tu colección</span><h1 class="page-title">Recetas</h1>' +
    '<p class="page-sub">' + list.length + ' de ' + State.recipes.length + ' recetas</p></div>' +
    '<button type="button" class="btn btn-primary" data-action="new-recipe">' + Icons.plus + ' Nueva receta</button></div>';
  h += searchBoxHtml('Busca por nombre, ingrediente, categoría o etiqueta…');
  h += '<div class="pantry-box card pad"><label for="pantryInput"><strong>¿Qué puedo cocinar con…?</strong></label>' +
    '<div class="pantry-row"><input id="pantryInput" class="input" type="text" autocomplete="off" ' +
    'placeholder="pollo, limón, ajo" value="' + esc(State.pantry) + '" ' +
    'aria-label="Ingredientes que tienes, separados por comas">' +
    (State.pantry ? '<button type="button" class="btn btn-soft" data-action="clear-pantry">Limpiar</button>' : '') +
    '</div><div class="hint">Escribe lo que tienes, separado por comas. Ordeno tus recetas por cuántos de esos ingredientes usan.</div></div>';
  h += '<div class="chip-row" role="group" aria-label="Filtros">' +
    chipHtml('filter-cat', 'all', 'Todas', State.filterCat === 'all') +
    chipHtml('filter-cat', 'fav', 'Favoritas', State.filterCat === 'fav') +
    State.categories.map(c => chipHtml('filter-cat', c.id, c.nombre, State.filterCat === c.id)).join('') +
    chipHtml('filter-toggle', 'fast', 'Rápidas ≤30 min', State.filterFast) +
    chipHtml('filter-toggle', 'photo', 'Con foto', State.filterPhoto) +
    tags.map(t => chipHtml('filter-tag', t, '#' + t, State.filterTag === t)).join('') +
    '</div>';
  h += '<div class="toolbar"><label for="sortSelect" style="font-weight:700;color:var(--text-2)">Ordenar</label>' +
    '<select id="sortSelect" class="input" aria-label="Ordenar recetas">' +
    [['original', 'Orden guardado'], ['nombre', 'Nombre'], ['rapidas', 'Más rápidas'],
     ['favoritas', 'Favoritas primero'], ['mejor', 'Mejor calificadas'], ['recientes', 'Recientes']]
      .map(([v, l]) => '<option value="' + v + '"' + (State.sortMode === v ? ' selected' : '') + '>' + l + '</option>').join('') +
    '</select><span class="grow"></span>' +
    '<div class="view-toggle" role="group" aria-label="Vista">' +
      '<button type="button" data-action="view-mode" data-mode="grid" aria-label="Cuadrícula" class="' + (State.extras.viewMode === 'grid' ? 'active' : '') + '">' + Icons.grid + '</button>' +
      '<button type="button" data-action="view-mode" data-mode="list" aria-label="Lista" class="' + (State.extras.viewMode === 'list' ? 'active' : '') + '">' + Icons.list + '</button>' +
    '</div>' +
    '<button type="button" class="btn btn-soft btn-small" data-action="manage-categories">Categorías</button>' +
    '</div>';
  if (!State.recipes.length) {
    h += emptyState(Icons.book, 'Aún no hay recetas',
      'Crea tu primera receta o importa tu respaldo JSON para traer las que ya tienes.',
      '<button type="button" class="btn btn-primary" data-action="new-recipe">Crear receta</button> ' +
      '<button type="button" class="btn btn-soft" data-action="import">Importar respaldo</button>');
  } else if (!list.length) {
    h += emptyState(Icons.search, 'Nada con esos filtros',
      State.pantry
        ? 'Ninguna receta usa esos ingredientes. Prueba con otros o limpia el campo.'
        : 'Prueba quitando algún filtro o buscando con otra palabra.',
      '<button type="button" class="btn btn-soft" data-action="clear-filters">Limpiar filtros</button>');
  } else {
    h += '<div class="recipe-grid' + (State.extras.viewMode === 'list' ? ' list' : '') + '">' +
      list.map(r => recipeCardHtml(r, false, State.pantry ? pantryMatches(r) : 0)).join('') + '</div>';
  }
  h += '<button type="button" class="fab" data-action="new-recipe" aria-label="Nueva receta">+</button></div>';
  setTimeout(() => {
    bindSearch();
    const pantry = byId('pantryInput');
    if (pantry) pantry.addEventListener('input', debounce(() => {
      State.pantry = pantry.value;
      const pos = pantry.selectionStart;
      render();
      const again = byId('pantryInput');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
    }, 300));
    const sel = byId('sortSelect');
    if (sel) sel.addEventListener('change', () => {
      State.sortMode = sel.value;
      lsSet(CONFIG.STORAGE_KEYS.sort, sel.value);
      render();
    });
  }, 0);
  return h;
}
function chipHtml(action, id, label, active) {
  return '<button type="button" class="chip' + (active ? ' active' : '') + '" data-action="' + action +
    '" data-id="' + esc(id) + '" aria-pressed="' + !!active + '">' + esc(label) + '</button>';
}

/* ================= Vista: detalle ================= */
function viewDetail() {
  const r = State.recipe;
  if (!r) return '<div class="view">' + emptyState(Icons.book, 'Receta no encontrada', 'Puede que se haya eliminado.',
    '<button type="button" class="btn btn-primary" data-action="nav" data-view="recipes">Ver recetas</button>') + '</div>';
  const portions = currentPortions(r);
  const ingredients = scaledIngredients(r, portions).split(/\r?\n/);
  const checked = new Set((State.extras.checkedIngredients[r.id] || []));
  const steps = parseLines(r.pasos);
  const attempts = attemptsOf(r.id);
  const avg = avgRating(r.id);
  let h = '<div class="view">';
  h += '<div class="detail-top">' +
    '<button type="button" class="icon-btn" data-action="nav" data-view="recipes" aria-label="Volver a recetas">' + Icons.back + '</button>' +
    '<span class="grow"></span>' +
    '<button type="button" class="icon-btn' + (r.favorito ? ' fav-on' : '') + '" data-action="toggle-fav" data-id="' + esc(r.id) + '" aria-label="Favorita">' + Icons.heart + '</button>' +
    '<button type="button" class="icon-btn" data-action="edit-recipe" data-id="' + esc(r.id) + '" aria-label="Editar receta">' + Icons.edit + '</button>' +
    '</div>';
  h += '<section class="detail-hero">' + mediaHtml(r, '', true) +
    '<div class="shade"><h1>' + esc(r.nombre) + '</h1><div class="badges">' + badgesHtml(r) + '</div></div></section>';
  h += '<div class="action-row">' +
    '<button type="button" class="btn btn-primary" data-action="cook" data-id="' + esc(r.id) + '">' + Icons.chef + ' Cocinar</button>' +
    '<button type="button" class="btn btn-soft" data-action="add-shopping" data-id="' + esc(r.id) + '">' + Icons.cart + ' A la compra</button>' +
    '<button type="button" class="btn btn-soft" data-action="share-recipe" data-id="' + esc(r.id) + '">' + Icons.share + ' Compartir</button>' +
    '<button type="button" class="btn btn-soft" data-action="print-recipe" data-id="' + esc(r.id) + '">' + Icons.print + ' Imprimir</button>' +
    '<button type="button" class="btn btn-soft" data-action="duplicate-recipe" data-id="' + esc(r.id) + '">' + Icons.copy + ' Duplicar</button>' +
    '<button type="button" class="btn btn-ghost" data-action="delete-recipe" data-id="' + esc(r.id) + '">' + Icons.trash + ' Eliminar</button>' +
    '</div>';
  h += '<div class="detail-cols"><div class="card pad sticky-card">' +
    '<h2 style="font-family:var(--font-display);margin:0 0 14px;font-size:1.5rem">Ingredientes</h2>';
  if (r.ajustePorciones) {
    h += '<div class="portion-box"><div class="stepper" aria-label="Porciones">' +
      '<button type="button" data-action="portions" data-delta="-1" aria-label="Menos porciones">−</button>' +
      '<span class="val">' + portions + '<small>porciones</small></span>' +
      '<button type="button" data-action="portions" data-delta="1" aria-label="Más porciones">+</button></div>' +
      '<div class="seg" role="group" aria-label="Multiplicador">' +
      [[0.5, '×½'], [1, '×1'], [2, '×2'], [3, '×3']].map(([f, l]) =>
        '<button type="button" data-action="portions-mult" data-mult="' + f + '"' +
        (portions === Math.round(r.porciones * f) ? ' class="active"' : '') + '>' + l + '</button>').join('') +
      '</div></div>' +
      '<p class="hint" style="color:var(--text-3);font-size:.85rem">Cantidades ajustadas desde ' + r.porciones + ' porciones. Toca un ingrediente para tacharlo.</p>';
  }
  h += '<ul class="check-list">' + ingredients.map((line, i) => {
    const t = line.trim();
    if (!t) return '';
    if (/:\s*$/.test(t)) return '<li class="head">' + esc(t) + '</li>';
    return '<li class="' + (checked.has(i) ? 'done' : '') + '"><label>' +
      '<input type="checkbox" data-ing-check="' + i + '"' + (checked.has(i) ? ' checked' : '') + '>' +
      '<span>' + esc(t) + '</span></label></li>';
  }).join('') + '</ul>';
  if (r.notaFinal) h += '<h3 style="font-family:var(--font-display);margin:22px 0 10px">Nota</h3><div class="note-box">' + esc(r.notaFinal) + '</div>';
  h += '</div><div>';
  if (r.timers.length) {
    h += '<section class="section" style="margin-top:0"><div class="section-head"><h2>Cronómetros de la receta</h2></div>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' +
      r.timers.map(t =>
        '<div class="timer-card"><div class="grow"><div class="name">' + esc(t.name) + '</div>' +
        '<div style="color:var(--text-3);font-size:.86rem">' + formatTime(t.durationSeconds) + '</div></div>' +
        '<button type="button" class="btn btn-primary btn-small" data-action="start-recipe-timer" data-name="' + esc(t.name) +
        '" data-seconds="' + t.durationSeconds + '">' + Icons.play + ' Iniciar</button></div>').join('') +
      '</div></section>';
  }
  h += '<section class="section" style="margin-top:' + (r.timers.length ? '30px' : '0') + '">' +
    '<div class="section-head"><h2>Preparación</h2>' +
    '<button type="button" class="link" data-action="reset-steps">Reiniciar pasos</button></div>' +
    '<ol class="steps-list">' + steps.map((text, i) => {
      const t = text.trim();
      if (!t) return '';
      const photo = safeMediaSrc(r.stepPhotos[i]);
      const detected = detectStepTimers(t);
      return '<li class="step-item' + (r.stepDone[i] ? ' done' : '') + '">' +
        '<span class="step-num">' + (i + 1) + '</span>' +
        '<div class="grow"><div class="step-text">' + esc(t) + '</div>' +
        (photo ? photoHtml(photo, 'Foto del paso ' + (i + 1)) : '') +
        (detected.length ? '<div class="cook-chips" style="justify-content:flex-start;margin-top:12px">' +
          detected.map(d => '<button type="button" class="btn btn-soft btn-small" data-action="start-detected-timer" data-seconds="' + d.seconds +
            '" data-name="' + esc(r.nombre + ' · paso ' + (i + 1)) + '">' + Icons.clock + ' ' + d.label + '</button>').join('') + '</div>' : '') +
        '</div>' +
        '<button type="button" class="step-check" data-action="toggle-step" data-index="' + i +
        '" aria-label="Marcar paso ' + (i + 1) + ' como hecho" aria-pressed="' + !!r.stepDone[i] + '">' + Icons.check + '</button></li>';
    }).join('') + '</ol></section>';
  h += '<section class="section"><div class="section-head"><h2>Mis intentos' +
    (avg ? ' · ' + avg.toFixed(1).replace('.', ',') + ' ★' : '') + '</h2>' +
    '<button type="button" class="link" data-action="attempt-form" data-id="' + esc(r.id) + '">Registrar intento</button></div>' +
    '<div id="attemptFormSlot"></div>' +
    (attempts.length
      ? '<div style="display:flex;flex-direction:column;gap:10px">' + attempts.map(a => attemptCardHtml(a, false)).join('') + '</div>'
      : emptyState(Icons.chef, 'Sin intentos todavía', 'Cuando la cocines, registra cómo te quedó con foto y calificación.')) +
    '</section>';
  h += '</div></div></div>';
  setTimeout(bindDetail, 0);
  return h;
}
function attemptCardHtml(a, showRecipe) {
  const recipe = recipeById(a.recipeId);
  const photo = safeMediaSrc(a.photo);
  return '<article class="attempt-card">' +
    (photo ? photoHtml(photo, 'Foto del intento') : '') +
    '<div class="grow" style="flex:1;min-width:0">' +
    (showRecipe && recipe ? '<div style="font-weight:800">' + esc(recipe.nombre) + '</div>' : '') +
    '<div>' + starsHtml(a.rating || 0) + ' <span style="color:var(--text-3);font-size:.86rem">' + fmtDate(a.date) + '</span></div>' +
    (a.notes ? '<p style="margin:7px 0 0;color:var(--text-2);line-height:1.5">' + esc(a.notes) + '</p>' : '') +
    '</div>' +
    '<button type="button" class="icon-btn" data-action="delete-attempt" data-id="' + esc(a.id) + '" aria-label="Eliminar intento">' + Icons.trash + '</button>' +
    '</article>';
}
function bindDetail() {
  $$('[data-ing-check]').forEach(cb => cb.addEventListener('change', () => {
    const r = State.recipe; if (!r) return;
    const set = new Set(State.extras.checkedIngredients[r.id] || []);
    const i = parseInt(cb.dataset.ingCheck, 10);
    if (cb.checked) set.add(i); else set.delete(i);
    State.extras.checkedIngredients[r.id] = Array.from(set);
    cb.closest('li').classList.toggle('done', cb.checked);
    Storage.saveDebounced();
  }));
}
function attemptFormHtml(recipeId) {
  return '<form class="card pad" id="attemptForm" style="margin-bottom:14px">' +
    '<h3 style="font-family:var(--font-display);margin:0 0 8px">¿Cómo te quedó?</h3>' +
    '<div class="star-input" role="radiogroup" aria-label="Calificación">' +
    [1, 2, 3, 4, 5].map(n =>
      '<button type="button" data-star="' + n + '" aria-label="' + n + ' estrellas">★</button>').join('') +
    '</div>' +
    '<div class="field"><label for="attemptNotes">Notas</label>' +
    '<textarea id="attemptNotes" class="input" placeholder="Qué salió bien, qué cambiarías la próxima vez…"></textarea></div>' +
    '<div class="field"><label for="attemptPhoto">Foto (opcional)</label>' +
    '<input id="attemptPhoto" class="input" type="file" accept="image/*"></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<button type="submit" class="btn btn-primary">' + Icons.save + ' Guardar intento</button>' +
    '<button type="button" class="btn btn-ghost" data-action="attempt-cancel">Cancelar</button></div></form>';
}
function bindAttemptForm(recipeId, onDone) {
  const form = byId('attemptForm');
  if (!form) return;
  let rating = 0;
  $$('#attemptForm [data-star]').forEach(btn => btn.addEventListener('click', () => {
    rating = parseInt(btn.dataset.star, 10);
    $$('#attemptForm [data-star]').forEach(b =>
      b.classList.toggle('on', parseInt(b.dataset.star, 10) <= rating));
  }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let photo = '';
    const file = byId('attemptPhoto').files[0];
    if (file) {
      try { photo = (await mediaFileToData(file)).data; }
      catch (err) { Toast.show(err.message || 'No se pudo usar la foto', Icons.warn); return; }
    }
    State.attempts.push({
      id: generateId('a'), recipeId, date: new Date().toISOString(),
      rating, notes: byId('attemptNotes').value.trim(), photo
    });
    await Storage.save();
    Toast.show('Intento registrado', Icons.check);
    AudioEngine.success();
    if (onDone) onDone(); else render();
  });
}

/* ================= Vista: editor de receta ================= */
let editorDraft = null;
let editorOriginal = '';
function newDraft(recipe) {
  if (recipe) return clone(recipe);
  return {
    id: '', categoriaId: State.categories[0] ? State.categories[0].id : '',
    nombre: '', ingredientes: '', pasos: '', tiempoMinutos: 30, favorito: false,
    fotoPath: '', notaFinal: '', timers: [], stepDone: [], stepPhotos: [],
    porciones: 4, ajustePorciones: true, etiquetas: []
  };
}
/* Borrador persistente: lo que escribes se guarda solo en este dispositivo
   y sobrevive a recargas y cierres. Al guardar o descartar se limpia. */
function draftSnapshot(d) {
  const copy = clone(d || null);
  if (copy && Array.isArray(copy.timers))
    copy.timers = copy.timers.map(t => ({
      id: t.id, name: t.name, durationSeconds: t.durationSeconds,
      remainingSeconds: t.durationSeconds, running: false, endAt: 0
    }));
  return JSON.stringify(copy);
}
function draftHasContent(d) {
  return !!d && !!((d.nombre || '').trim() || (d.ingredientes || '').trim() ||
    (d.pasos || '').trim() || (d.notaFinal || '').trim() || d.fotoPath ||
    (d.etiquetas || []).length || (d.timers || []).length);
}
function editorIsDirty() {
  return !!editorDraft && draftSnapshot(editorDraft) !== editorOriginal;
}
function persistEditorDraft() {
  if (!editorDraft || (!editorIsDirty() && !draftHasContent(editorDraft))) {
    lsDel(CONFIG.STORAGE_KEYS.editorDraft);
    return;
  }
  const pack = draft => JSON.stringify({
    draft, original: editorOriginal, savedAt: new Date().toISOString()
  });
  lsSet(CONFIG.STORAGE_KEYS.editorDraft, pack(editorDraft));
  if (!lsGet(CONFIG.STORAGE_KEYS.editorDraft)) {
    // Sin espacio (p. ej. un video grande): guardar el texto sin los medios.
    const light = clone(editorDraft);
    if ((light.fotoPath || '').length > 200000) { light.fotoPath = ''; delete light.mediaType; }
    light.stepPhotos = (light.stepPhotos || []).map(p => (p || '').length > 200000 ? '' : p);
    lsSet(CONFIG.STORAGE_KEYS.editorDraft, pack(light));
  }
}
function setEditorDraft(draft) {
  editorDraft = draft;
  editorOriginal = draftSnapshot(draft);
  persistEditorDraft();
}
function clearEditorDraft() {
  editorDraft = null;
  editorOriginal = '';
  lsDel(CONFIG.STORAGE_KEYS.editorDraft);
}
function restoreEditorDraft() {
  try {
    const raw = JSON.parse(lsGet(CONFIG.STORAGE_KEYS.editorDraft) || 'null');
    if (!raw || !isPlainObject(raw.draft) || !draftHasContent(raw.draft)) return false;
    editorDraft = Object.assign(newDraft(null), raw.draft);
    if (editorDraft.id && !recipeById(editorDraft.id)) editorDraft.id = '';
    editorOriginal = typeof raw.original === 'string' ? raw.original : '';
    return true;
  } catch (e) { return false; }
}
function viewEditor() {
  const d = editorDraft || newDraft(null);
  const isNew = !d.id;
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">' + (isNew ? 'Nueva receta' : 'Editar receta') + '</span>' +
    '<h1 class="page-title">' + (isNew ? 'A cocinar algo nuevo' : esc(d.nombre || 'Receta')) + '</h1></div>' +
    '<button type="button" class="btn btn-ghost" data-action="editor-cancel">Cancelar</button></div>';
  h += '<details class="paste-box"><summary>Pegar una receta desde texto</summary>' +
    '<p style="color:var(--text-2)">Pega el texto completo y separo nombre, ingredientes y pasos por ti.</p>' +
    '<div class="field"><label for="pasteText">Texto de la receta</label>' +
    '<textarea id="pasteText" class="input" placeholder="Nombre de la receta&#10;&#10;Ingredientes&#10;200 g de…&#10;&#10;Preparación&#10;Mezcla…"></textarea></div>' +
    '<button type="button" class="btn btn-soft" data-action="paste-parse">Separar y rellenar</button></details>';
  h += '<div class="editor-cols"><form id="recipeForm" class="card pad" novalidate>';
  h += '<div class="field"><label for="fNombre">Nombre *</label>' +
    '<input id="fNombre" class="input" required value="' + esc(d.nombre) + '" placeholder="Ej. Panqué de plátano"></div>';
  h += '<div class="grid-2">' +
    '<div class="field"><label for="fCategoria">Categoría</label><select id="fCategoria" class="input">' +
      '<option value="">Sin categoría</option>' +
      State.categories.map(c => '<option value="' + esc(c.id) + '"' + (d.categoriaId === c.id ? ' selected' : '') + '>' + esc(c.nombre) + '</option>').join('') +
    '</select><div class="hint"><button type="button" class="link" data-action="manage-categories" style="color:var(--accent-2);font-weight:700;padding:2px">Gestionar categorías</button></div></div>' +
    '<div class="field"><label for="fDificultad">Dificultad</label><select id="fDificultad" class="input">' +
      '<option value="">Sin indicar</option>' +
      [['facil', 'Fácil'], ['media', 'Media'], ['dificil', 'Difícil']].map(([v, l]) =>
        '<option value="' + v + '"' + (d.dificultad === v ? ' selected' : '') + '>' + l + '</option>').join('') +
    '</select></div></div>';
  h += '<div class="grid-2">' +
    '<div class="field"><label for="fTiempo">Tiempo total (minutos)</label>' +
    '<input id="fTiempo" class="input" type="number" min="0" max="10080" value="' + (d.tiempoMinutos || 0) + '"></div>' +
    '<div class="field"><label for="fPorciones">Porciones</label>' +
    '<input id="fPorciones" class="input" type="number" min="1" max="500" value="' + d.porciones + '"></div></div>';
  h += '<div class="switch-row"><div class="grow"><div class="t">Ajuste de porciones</div>' +
    '<div class="d">Escala las cantidades al cambiar las porciones</div></div>' +
    '<button type="button" class="switch" id="fAjuste" role="switch" aria-checked="' + !!d.ajustePorciones + '" aria-label="Ajuste de porciones"></button></div>';
  h += '<div class="switch-row"><div class="grow"><div class="t">Favorita</div>' +
    '<div class="d">Aparece en tus favoritas del inicio</div></div>' +
    '<button type="button" class="switch" id="fFavorito" role="switch" aria-checked="' + !!d.favorito + '" aria-label="Favorita"></button></div>';
  h += '<div class="field" style="margin-top:16px"><label for="fEtiquetas">Etiquetas</label>' +
    '<input id="fEtiquetas" class="input" value="' + esc((d.etiquetas || []).join(', ')) + '" placeholder="dulce, horno, para regalar">' +
    '<div class="hint">Separadas por comas. Sirven para filtrar.</div></div>';
  h += '<div class="field"><label for="fFoto">Foto o video</label><div class="photo-drop" id="photoDrop">' +
    (safeMediaSrc(d.fotoPath) ? mediaHtml(d) : '<p style="color:var(--text-3);margin:8px 0 14px">Sin foto todavía</p>') +
    '<input id="fFoto" type="file" accept="image/*,video/*" class="input" aria-label="Subir foto o video">' +
    (d.fotoPath ? '<button type="button" class="btn btn-ghost btn-small" data-action="editor-remove-photo" style="margin-top:10px">Quitar foto</button>' : '') +
    '<div class="hint">La foto se comprime sola. Video máximo ' + CONFIG.MAX_VIDEO_MB + ' MB.</div></div></div>';
  h += '<div class="field"><label for="fIngredientes">Ingredientes</label>' +
    '<textarea id="fIngredientes" class="input" style="min-height:170px" placeholder="200 g de harina&#10;100 g de azúcar&#10;2 huevos">' + esc(d.ingredientes) + '</textarea>' +
    '<div class="hint">Uno por línea, cantidad primero: así se escalan bien. Encabezados con «:» al final no se tocan.</div></div>';
  h += '<div class="field"><label for="fPasos">Preparación</label>' +
    '<textarea id="fPasos" class="input" style="min-height:200px" placeholder="Un paso por línea. Si escribes «30 minutos», el modo cocinar te ofrece el temporizador.">' + esc(d.pasos) + '</textarea>' +
    '<div class="hint">Un paso por línea.</div></div>';
  h += '<div id="stepPhotosBox">' + stepPhotosEditorHtml(d) + '</div>';
  h += '<div class="field"><label>Cronómetros de la receta</label><div id="timersEditor">' +
    (d.timers.length ? d.timers.map(timerEditRowHtml).join('') : '') + '</div>' +
    '<button type="button" class="btn btn-soft btn-small" data-action="timer-add-row">' + Icons.plus + ' Añadir cronómetro</button></div>';
  h += '<div class="field"><label for="fNota">Nota final</label>' +
    '<textarea id="fNota" class="input" placeholder="Trucos, enlaces al video, cómo quedó…">' + esc(d.notaFinal) + '</textarea></div>';
  h += '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<button type="submit" class="btn btn-primary">' + Icons.save + ' Guardar receta</button>' +
    '<button type="button" class="btn btn-ghost" data-action="editor-cancel">Cancelar</button></div>';
  h += '</form><aside class="preview-card"><div class="section-head"><h2>Vista previa</h2></div>' +
    '<div id="editorPreview">' + recipeCardHtml(Object.assign({}, d, { id: d.id || 'preview' }), true) + '</div>' +
    '<p style="color:var(--text-3);font-size:.88rem;line-height:1.5">Así se verá en tu colección. ' +
    'La vista previa se actualiza mientras escribes.</p></aside></div></div>';
  return h;
}
function stepPhotosEditorHtml(d) {
  const steps = String(d.pasos || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!steps.length) return '';
  return '<div class="field"><label>Foto de cada paso (opcional)</label>' +
    steps.map((s, i) => {
      const photo = safeMediaSrc((d.stepPhotos || [])[i]);
      return '<div class="list-row" style="margin-bottom:8px">' +
        (photo ? photoHtml(photo, '') : '') +
        '<div class="grow"><div class="t">Paso ' + (i + 1) + '</div><div class="d">' + esc(s.slice(0, 70)) + '</div></div>' +
        '<label class="btn btn-soft btn-small" style="cursor:pointer">' + (photo ? 'Cambiar' : 'Añadir') +
        '<input type="file" accept="image/*" hidden data-step-photo="' + i + '"></label>' +
        (photo ? '<button type="button" class="icon-btn" data-action="step-photo-remove" data-index="' + i + '" aria-label="Quitar foto del paso ' + (i + 1) + '">' + Icons.x + '</button>' : '') +
        '</div>';
    }).join('') + '</div>';
}
function timerEditRowHtml(t) {
  const mins = Math.floor((t.durationSeconds || 0) / 60);
  const secs = (t.durationSeconds || 0) % 60;
  return '<div class="timer-edit-row">' +
    '<input class="input" data-timer-name placeholder="Nombre" value="' + esc(t.name || '') + '" aria-label="Nombre del cronómetro">' +
    '<input class="input" data-timer-min type="number" min="0" max="720" value="' + mins + '" aria-label="Minutos">' +
    '<input class="input" data-timer-sec type="number" min="0" max="59" value="' + secs + '" aria-label="Segundos">' +
    '<button type="button" class="icon-btn" data-action="timer-remove-row" aria-label="Quitar cronómetro">' + Icons.x + '</button></div>';
}
function readEditorDraft() {
  const d = editorDraft;
  d.nombre = byId('fNombre').value.trim();
  d.categoriaId = byId('fCategoria').value;
  d.dificultad = byId('fDificultad').value || undefined;
  d.tiempoMinutos = Math.max(0, parseInt(byId('fTiempo').value, 10) || 0);
  d.porciones = Math.max(1, parseInt(byId('fPorciones').value, 10) || 1);
  d.ajustePorciones = byId('fAjuste').getAttribute('aria-checked') === 'true';
  d.favorito = byId('fFavorito').getAttribute('aria-checked') === 'true';
  d.etiquetas = byId('fEtiquetas').value.split(',').map(s => s.trim()).filter(Boolean);
  d.ingredientes = byId('fIngredientes').value;
  d.pasos = byId('fPasos').value;
  d.notaFinal = byId('fNota').value;
  d.timers = $$('#timersEditor .timer-edit-row').map((row, i) => ({
    id: (d.timers[i] && d.timers[i].id) || generateId('t'),
    name: $('[data-timer-name]', row).value.trim() || 'Cronómetro ' + (i + 1),
    durationSeconds: (parseInt($('[data-timer-min]', row).value, 10) || 0) * 60 +
      (parseInt($('[data-timer-sec]', row).value, 10) || 0),
    remainingSeconds: 0, running: false, endAt: 0
  })).filter(t => t.durationSeconds > 0)
    .map(t => Object.assign(t, { remainingSeconds: t.durationSeconds }));
  return d;
}
function bindEditor() {
  const form = byId('recipeForm');
  if (!form) return;
  const refreshPreview = debounce(() => {
    readEditorDraft();
    persistEditorDraft();
    const prev = byId('editorPreview');
    if (prev) prev.innerHTML = recipeCardHtml(Object.assign({}, editorDraft, { id: editorDraft.id || 'preview' }), true);
    const box = byId('stepPhotosBox');
    if (box && document.activeElement !== byId('fPasos')) box.innerHTML = stepPhotosEditorHtml(editorDraft);
    bindStepPhotoInputs();
  }, 250);
  form.addEventListener('input', refreshPreview);
  ['fAjuste', 'fFavorito'].forEach(id => {
    const el = byId(id);
    el.addEventListener('click', () => {
      el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true'));
      refreshPreview();
    });
  });
  byId('fFoto').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const media = await mediaFileToData(file);
      editorDraft.fotoPath = media.data;
      editorDraft.mediaType = media.mediaType;
      readEditorDraft();
      persistEditorDraft();
      render();
      Toast.show('Foto lista', Icons.camera);
    } catch (err) { Toast.show(err.message || 'No se pudo usar ese archivo', Icons.warn); }
  });
  bindStepPhotoInputs();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = readEditorDraft();
    if (!d.nombre) {
      Toast.show('Ponle un nombre a la receta', Icons.warn);
      byId('fNombre').focus();
      return;
    }
    if (!d.id) {
      d.id = generateId('r');
      State.recipes.push(d);
    } else {
      const idx = State.recipes.findIndex(r => r.id === d.id);
      if (idx >= 0) State.recipes[idx] = d; else State.recipes.push(d);
    }
    Storage.normalizeAll();
    await Storage.save();
    State.currentRecipeId = d.id;
    clearEditorDraft();
    touchRecent(d.id);
    goView('detail', { replace: true });
    Toast.show('Receta guardada', Icons.check);
    AudioEngine.success();
  });
}
function bindStepPhotoInputs() {
  $$('[data-step-photo]').forEach(input => {
    input.onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const media = await mediaFileToData(file);
        const i = parseInt(input.dataset.stepPhoto, 10);
        while (editorDraft.stepPhotos.length <= i) editorDraft.stepPhotos.push('');
        editorDraft.stepPhotos[i] = media.data;
        readEditorDraft();
        persistEditorDraft();
        render();
      } catch (err) { Toast.show(err.message || 'No se pudo usar la foto', Icons.warn); }
    };
  });
}
function parsePastedRecipe(text) {
  const lines = String(text || '').split(/\r?\n/);
  const out = { nombre: '', ingredientes: [], pasos: [] };
  let mode = 'nombre';
  lines.forEach(raw => {
    const line = raw.trim();
    if (!line) return;
    const norm = normalizeText(line).replace(/[:#*]/g, '').trim();
    if (/^(ingredientes?|necesitas|materiales)$/.test(norm)) { mode = 'ing'; return; }
    if (/^(preparacion|instrucciones|pasos|elaboracion|procedimiento|como se hace)$/.test(norm)) { mode = 'pasos'; return; }
    if (mode === 'nombre' && !out.nombre) { out.nombre = line.replace(/^#+\s*/, ''); return; }
    if (mode === 'nombre') mode = /^\d/.test(line) ? 'ing' : 'pasos';
    const clean = line.replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '');
    if (mode === 'ing') out.ingredientes.push(clean); else out.pasos.push(clean);
  });
  return out;
}

/* ================= Vista: compras ================= */
function viewShopping() {
  const items = State.extras.shopping;
  const pending = items.filter(i => !i.checked).length;
  const groups = groupShoppingByAisle(items);
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Para el súper</span><h1 class="page-title">Lista de compras</h1>' +
    '<p class="page-sub">' + pending + ' por comprar · ' + (items.length - pending) + ' ya en la canasta</p></div>' +
    (items.length ? '<button type="button" class="btn btn-primary" data-action="share-shopping">' + Icons.share + ' Compartir lo que falta</button>' : '') +
    '</div>';
  h += '<form id="shopAddForm" class="card pad" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px">' +
    '<input id="shopAddInput" class="input" style="flex:1;min-width:200px" placeholder="Añadir algo a mano: 1 litro de leche…" aria-label="Nuevo artículo">' +
    '<button type="submit" class="btn btn-primary">' + Icons.plus + ' Añadir</button></form>';
  if (!items.length) {
    h += emptyState(Icons.cart, 'Lista vacía',
      'Añade ingredientes desde cualquier receta o genera la compra de tu plan semanal.',
      '<button type="button" class="btn btn-primary" data-action="nav" data-view="recipes">Ver recetas</button> ' +
      '<button type="button" class="btn btn-soft" data-action="nav" data-view="planner">Plan semanal</button>');
  } else {
    groups.forEach(({ aisle, items: aisleItems }) => {
      h += '<section class="shop-group"><h3>' + esc(aisle) + '</h3>' +
        aisleItems.map(i =>
          '<div class="shop-item' + (i.checked ? ' done' : '') + '">' +
          '<input type="checkbox" data-shop-check="' + esc(i.id) + '"' + (i.checked ? ' checked' : '') +
          ' aria-label="Marcar ' + esc(i.texto) + '">' +
          '<span class="grow">' + esc(i.texto) +
          (i.origen && i.origen !== 'Manual'
            ? '<span class="shop-origin">' + esc(i.origen) + '</span>' : '') + '</span>' +
          '<button type="button" class="icon-btn" data-action="shop-delete" data-id="' + esc(i.id) + '" aria-label="Quitar de la lista">' + Icons.x + '</button></div>'
        ).join('') + '</section>';
    });
    h += '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-soft" data-action="shop-clear-checked">Quitar lo comprado</button>' +
      '<button type="button" class="btn btn-ghost" data-action="shop-clear-all">Vaciar lista</button></div>';
  }
  h += '</div>';
  setTimeout(() => {
    const form = byId('shopAddForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const text = byId('shopAddInput').value.trim();
      if (!text) return;
      mergeShoppingLine(text, 'Manual', 'manual');
      Storage.save(); render();
    });
    $$('[data-shop-check]').forEach(cb => cb.addEventListener('change', () => {
      const item = State.extras.shopping.find(i => i.id === cb.dataset.shopCheck);
      if (item) item.checked = cb.checked;
      Storage.saveDebounced();
      render();
    }));
  }, 0);
  return h;
}
/* Compras que se suman: «200 g de harina» + «300 g de harina» = 500 g,
   y 1 kg + 500 g = 1,5 kg. Solo se fusiona cuando cantidad, unidad e
   ingrediente coinciden de forma clara; lo demás queda como línea propia. */
const SHOPPING_UNITS = {
  g: ['g', 1], gr: ['g', 1], gramo: ['g', 1], gramos: ['g', 1],
  kg: ['g', 1000], kilo: ['g', 1000], kilos: ['g', 1000],
  ml: ['ml', 1], mililitro: ['ml', 1], mililitros: ['ml', 1],
  l: ['ml', 1000], litro: ['ml', 1000], litros: ['ml', 1000],
  cucharada: ['cucharadas', 1], cucharadas: ['cucharadas', 1],
  cucharadita: ['cucharaditas', 1], cucharaditas: ['cucharaditas', 1],
  taza: ['tazas', 1], tazas: ['tazas', 1],
  pieza: ['piezas', 1], piezas: ['piezas', 1],
  diente: ['dientes', 1], dientes: ['dientes', 1],
  lata: ['latas', 1], latas: ['latas', 1],
  paquete: ['paquetes', 1], paquetes: ['paquetes', 1],
  sobre: ['sobres', 1], sobres: ['sobres', 1]
};
function parseShoppingLine(text) {
  const raw = String(text || '').trim();
  const QTY = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+\\s*[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|\\d+(?:[.,]\\d+)?)';
  const m = raw.match(new RegExp('^(' + QTY + ')\\s*([a-záéíóúñ]+)?\\b\\s*(.*)$', 'i'));
  if (!m) return { qty: null, unit: '', name: raw, key: 'texto|' + normalizeText(raw) };
  const qty = parseQuantity(m[1]);
  if (qty == null) return { qty: null, unit: '', name: raw, key: 'texto|' + normalizeText(raw) };
  const unitWord = normalizeText(m[2] || '');
  const unitInfo = SHOPPING_UNITS[unitWord];
  let name = unitInfo ? (m[3] || '') : ((m[2] || '') + ' ' + (m[3] || '')).trim();
  name = name.replace(/^de\s+/i, '').trim();
  if (!name) return { qty: null, unit: '', name: raw, key: 'texto|' + normalizeText(raw) };
  const unit = unitInfo ? unitInfo[0] : '';
  return {
    qty: qty * (unitInfo ? unitInfo[1] : 1), unit, name,
    key: unit + '|' + normalizeText(name).replace(/\s+/g, ' ')
  };
}
function formatShoppingLine(parsed) {
  if (parsed.qty == null) return parsed.name;
  if (parsed.unit === 'g' && parsed.qty >= 1000)
    return formatQty(parsed.qty / 1000) + ' kg de ' + parsed.name;
  if (parsed.unit === 'ml' && parsed.qty >= 1000)
    return formatQty(parsed.qty / 1000) + ' l de ' + parsed.name;
  const unit = parsed.qty <= 1 ? parsed.unit.replace(/s$/, '') : parsed.unit;
  return formatQty(parsed.qty) +
    (parsed.unit ? ' ' + unit + ' de ' : ' ') + parsed.name;
}
function mergeShoppingLine(texto, origen, fuente) {
  const parsed = parseShoppingLine(texto);
  const existing = State.extras.shopping.find(i => !i.checked &&
    parseShoppingLine(i.texto).key === parsed.key);
  if (existing) {
    const current = parseShoppingLine(existing.texto);
    if (parsed.qty != null && current.qty != null) {
      existing.texto = formatShoppingLine({
        qty: current.qty + parsed.qty, unit: parsed.unit, name: current.name
      });
      if (existing.origen && origen && existing.origen !== origen &&
          fuente !== 'plan')
        existing.origen = 'Varias recetas';
      return 'merged';
    }
    return 'duplicate';
  }
  State.extras.shopping.push({
    id: generateId('s'), texto: parsed.qty == null ? texto : formatShoppingLine(parsed),
    checked: false, origen: origen || 'Manual', fuente: fuente || 'manual'
  });
  return 'added';
}
function addIngredientsToShopping(recipe, portions, origin, fuente) {
  const lines = parseLines(scaledIngredients(recipe, portions))
    .filter(l => !/:\s*$/.test(l));
  const result = { total: lines.length, added: 0, merged: 0, duplicate: 0 };
  lines.forEach(texto => {
    result[mergeShoppingLine(texto, origin || recipe.nombre, fuente || 'receta')]++;
  });
  return result;
}

/* ================= Vista: plan semanal ================= */
function weekDates() {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return DAYS.map(([key, label], i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { key, label, date: d, today: d.toDateString() === now.toDateString() };
  });
}
function viewPlanner() {
  const days = weekDates();
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Organiza tu semana</span><h1 class="page-title">Plan semanal</h1>' +
    '<p class="page-sub">Asigna recetas a cada día y genera la lista de compras de toda la semana.</p></div>' +
    '<button type="button" class="btn btn-soft" data-action="plan-repeat">' + Icons.copy + ' Repetir la semana anterior</button>' +
    '<button type="button" class="btn btn-primary" data-action="plan-to-shopping">' + Icons.cart + ' Generar compra</button></div>';
  if (!State.recipes.length) {
    h += emptyState(Icons.calendar, 'Primero necesitas recetas',
      'Crea o importa recetas y luego arma tu semana aquí.',
      '<button type="button" class="btn btn-primary" data-action="new-recipe">Crear receta</button>');
    return h + '</div>';
  }
  h += '<div class="plan-grid">' + days.map(({ key, label, date, today }) => {
    const entries = State.extras.plan[key] || [];
    return '<section class="card plan-day' + (today ? ' today' : '') + '">' +
      '<h3>' + label + (today ? ' · hoy' : '') + '</h3>' +
      '<div class="date">' + date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) + '</div>' +
      entries.map((e, i) => {
        const r = recipeById(e.recipeId);
        if (!r) return '';
        const src = safeMediaSrc(r.fotoPath);
        return '<div class="plan-entry">' +
          (src && r.mediaType !== 'video' && !src.startsWith('fs:')
            ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : '') +
          '<div class="grow"><div class="name">' + esc(r.nombre) + '</div>' +
          '<div class="meta">' + e.porciones + ' porciones' + (r.tiempoMinutos ? ' · ' + r.tiempoMinutos + ' min' : '') + '</div></div>' +
          '<button type="button" class="icon-btn" data-action="plan-remove" data-day="' + key + '" data-index="' + i + '" aria-label="Quitar del plan">' + Icons.x + '</button></div>';
      }).join('') +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<select class="input plan-select" id="planSelect-' + key + '" aria-label="Receta para el ' + label + '">' +
      State.recipes.map(r => '<option value="' + esc(r.id) + '" title="' + esc(r.nombre) + '">' +
        esc(r.nombre) + (r.categoria ? ' · ' + esc(r.categoria) : '') +
        (r.tiempoMinutos ? ' · ' + r.tiempoMinutos + ' min' : '') + '</option>').join('') +
      '</select>' +
      '<button type="button" class="btn btn-soft btn-small" data-action="plan-add" data-day="' + key + '">Añadir</button></div>' +
      '</section>';
  }).join('') + '</div>';
  h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
    '<button type="button" class="btn btn-soft" data-action="plan-clear">Vaciar la semana</button></div></div>';
  return h;
}

/* ================= Vistas: diario e intentos ================= */
function viewJournal() {
  const notes = State.notes.slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Notas de cocina</span><h1 class="page-title">Diario</h1>' +
    '<p class="page-sub">Trucos, ideas y lo que aprendiste cocinando.</p></div>' +
    '<button type="button" class="btn btn-primary" data-action="note-new">' + Icons.plus + ' Nueva nota</button></div>';
  h += notes.length
    ? notes.map(n =>
      '<button type="button" class="card journal-card" data-action="note-open" data-id="' + esc(n.id) + '">' +
      '<h3>' + esc(n.title) + '</h3><div class="date">' + fmtDate(n.date) + '</div>' +
      '<p>' + esc(n.content) + '</p></button>').join('')
    : emptyState(Icons.journal, 'Diario vacío', 'Apunta aquí tus trucos: temperaturas que funcionaron, sustituciones, ideas para la próxima vez.',
      '<button type="button" class="btn btn-primary" data-action="note-new">Escribir nota</button>');
  return h + '</div>';
}
function viewNoteEditor() {
  const note = State.notes.find(n => n.id === State.editingNoteId);
  const isNew = !note;
  return '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Diario</span><h1 class="page-title">' + (isNew ? 'Nueva nota' : 'Editar nota') + '</h1></div></div>' +
    '<form id="noteForm" class="card pad">' +
    '<div class="field"><label for="noteTitle">Título</label>' +
    '<input id="noteTitle" class="input" required value="' + esc(note ? note.title : '') + '" placeholder="Ej. El horno de la abuela calienta más"></div>' +
    '<div class="field"><label for="noteContent">Nota</label>' +
    '<textarea id="noteContent" class="input" style="min-height:200px" placeholder="Escribe aquí…">' + esc(note ? note.content : '') + '</textarea></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<button type="submit" class="btn btn-primary">' + Icons.save + ' Guardar</button>' +
    '<button type="button" class="btn btn-ghost" data-action="nav" data-view="journal">Cancelar</button>' +
    (note ? '<button type="button" class="btn btn-ghost" data-action="note-delete" data-id="' + esc(note.id) + '">' + Icons.trash + ' Eliminar</button>' : '') +
    '</div></form></div>';
}
function viewAttempts() {
  const all = State.attempts.slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Tu historial</span><h1 class="page-title">Mis intentos</h1>' +
    '<p class="page-sub">' + all.length + ' veces cocinando con registro</p></div></div>';
  h += all.length
    ? '<div style="display:flex;flex-direction:column;gap:10px">' + all.map(a => attemptCardHtml(a, true)).join('') + '</div>'
    : emptyState(Icons.chef, 'Sin intentos', 'Cocina una receta en modo cocinar y registra cómo te quedó al terminar.');
  return h + '</div>';
}

/* ================= Vista: herramientas ================= */
const CONV_INGREDIENTS = [
  ['harina', 'Harina', 120], ['azucar', 'Azúcar', 200], ['azucar glas', 'Azúcar glas', 120],
  ['mantequilla', 'Mantequilla', 227], ['leche', 'Leche / agua', 240],
  ['cacao', 'Cacao en polvo', 100], ['arroz', 'Arroz', 185], ['avena', 'Avena', 90]
];
function viewTools() {
  const byCat = State.categories.map(c => ({
    nombre: c.nombre, n: State.recipes.filter(r => r.categoriaId === c.id).length
  }));
  const maxCat = Math.max(1, ...byCat.map(x => x.n));
  const cooked = {};
  State.attempts.forEach(a => { cooked[a.recipeId] = (cooked[a.recipeId] || 0) + 1; });
  const top = Object.entries(cooked).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, n]) => ({ recipe: recipeById(id), n })).filter(x => x.recipe);
  const rated = State.recipes.map(r => ({ r, avg: avgRating(r.id) })).filter(x => x.avg > 0)
    .sort((a, b) => b.avg - a.avg).slice(0, 5);
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Utilidades</span><h1 class="page-title">Conversor y estadísticas</h1></div></div>';
  h += '<div class="detail-cols"><section class="card pad"><h2 style="font-family:var(--font-display);margin:0 0 16px">Conversor de cocina</h2>' +
    '<div class="field"><label for="convKind">Quiero convertir</label><select id="convKind" class="input">' +
    '<option value="temp">Temperatura °C ⇄ °F</option>' +
    '<option value="cup">Tazas ⇄ gramos</option>' +
    '<option value="spoon">Cucharadas / cucharaditas ⇄ ml</option>' +
    '<option value="weight">Gramos ⇄ onzas</option></select></div>' +
    '<div class="field" id="convIngredientWrap" hidden><label for="convIngredient">Ingrediente (1 taza ≈)</label>' +
    '<select id="convIngredient" class="input">' +
    CONV_INGREDIENTS.map(([v, l, g]) => '<option value="' + g + '">' + l + ' · ' + g + ' g</option>').join('') +
    '</select></div>' +
    '<div class="grid-2"><div class="field"><label for="convValue">Cantidad</label>' +
    '<input id="convValue" class="input" type="number" step="any" value="180"></div>' +
    '<div class="field"><label for="convFrom">Desde</label><select id="convFrom" class="input"></select></div></div>' +
    '<div class="conv-result" id="convResult" aria-live="polite"></div>' +
    '<p style="color:var(--text-3);font-size:.88rem;line-height:1.5">Equivalencias aproximadas de cocina casera. ' +
    '1 cucharada = 15 ml · 1 cucharadita = 5 ml · 1 taza = 240 ml.</p></section>';
  h += '<div><section class="card pad"><h2 style="font-family:var(--font-display);margin:0 0 16px">Tu recetario en números</h2>' +
    '<div class="stats-row" style="margin:0 0 20px">' +
    statHtml(State.recipes.length, 'Recetas') + statHtml(State.attempts.length, 'Intentos') +
    statHtml(State.recipes.filter(r => r.favorito).length, 'Favoritas') +
    statHtml(State.notes.length, 'Notas') + '</div>' +
    '<h3 style="margin:0 0 12px">Recetas por categoría</h3>' +
    (byCat.length ? byCat.map(x =>
      '<div class="bar-row"><span>' + esc(x.nombre) + '</span>' +
      '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + Math.round(x.n / maxCat * 100) + '%"></span></span>' +
      '<strong>' + x.n + '</strong></div>').join('')
      : '<p style="color:var(--text-3)">Sin categorías todavía.</p>') +
    '</section>';
  if (top.length) h += '<section class="section"><div class="section-head"><h2>Lo más cocinado</h2></div>' +
    top.map(x => '<button type="button" class="list-row" data-action="open-recipe" data-id="' + esc(x.recipe.id) + '">' +
      '<span class="grow"><span class="t">' + esc(x.recipe.nombre) + '</span>' +
      '<span class="d" style="display:block">' + x.n + (x.n === 1 ? ' vez' : ' veces') + '</span></span>' + Icons.fwd + '</button>').join('') + '</section>';
  if (rated.length) h += '<section class="section"><div class="section-head"><h2>Mejor calificadas</h2></div>' +
    rated.map(x => '<button type="button" class="list-row" data-action="open-recipe" data-id="' + esc(x.r.id) + '">' +
      '<span class="grow"><span class="t">' + esc(x.r.nombre) + '</span>' +
      '<span class="d" style="display:block">' + starsHtml(x.avg) + ' ' + x.avg.toFixed(1).replace('.', ',') + '</span></span>' + Icons.fwd + '</button>').join('') + '</section>';
  h += '</div></div></div>';
  return h;
}
function bindConverter() {
  const kind = byId('convKind'), from = byId('convFrom'),
    value = byId('convValue'), result = byId('convResult'),
    ingWrap = byId('convIngredientWrap'), ing = byId('convIngredient');
  if (!kind) return;
  const units = {
    temp: [['c', '°C'], ['f', '°F']],
    cup: [['taza', 'Tazas'], ['g', 'Gramos']],
    spoon: [['cda', 'Cucharadas'], ['cdita', 'Cucharaditas'], ['ml', 'Mililitros']],
    weight: [['g', 'Gramos'], ['oz', 'Onzas']]
  };
  const fmt = n => (Math.round(n * 100) / 100).toString().replace('.', ',');
  function fillUnits() {
    from.innerHTML = units[kind.value].map(([v, l]) => '<option value="' + v + '">' + l + '</option>').join('');
    ingWrap.hidden = kind.value !== 'cup';
    calc();
  }
  function calc() {
    const v = parseFloat(String(value.value).replace(',', '.'));
    if (isNaN(v)) { result.textContent = '—'; return; }
    let out = '';
    if (kind.value === 'temp') {
      out = from.value === 'c' ? fmt(v * 9 / 5 + 32) + ' °F' : fmt((v - 32) * 5 / 9) + ' °C';
    } else if (kind.value === 'cup') {
      const perCup = parseFloat(ing.value);
      out = from.value === 'taza' ? fmt(v * perCup) + ' g' : fmt(v / perCup) + ' tazas';
    } else if (kind.value === 'spoon') {
      const ml = from.value === 'cda' ? v * 15 : from.value === 'cdita' ? v * 5 : v;
      out = fmt(ml) + ' ml · ' + fmt(ml / 15) + ' cdas · ' + fmt(ml / 5) + ' cditas';
    } else {
      out = from.value === 'g' ? fmt(v / 28.3495) + ' oz' : fmt(v * 28.3495) + ' g';
    }
    result.textContent = out;
  }
  kind.addEventListener('change', fillUnits);
  from.addEventListener('change', calc);
  value.addEventListener('input', calc);
  ing.addEventListener('change', calc);
  fillUnits();
}


/* ================= Nube opcional: Google Drive =================
   Apagada por defecto y solo visible en Ajustes. Sin activarla no se
   carga ningún script de Google ni sale nada del dispositivo. El token
   vive solo en memoria: nunca se guarda en localStorage. «Mantener
   sesión» guarda solo el correo (login_hint) para intentar renovar en
   silencio al abrir; Google no da refresh token en el navegador, así
   que la renovación depende de la sesión de Google del navegador. */
const CloudDrive = {
token: null, expiresAt: 0, busy: false, tokenClient: null,
  email: '', autoStatus: '', autoTimer: null, autoBusy: false,
  autoConflict: false, suppressAuto: false, AUTO_DELAY_MS: 8000,
  lastMessage: '', fileName: 'mi-recetario-backup.json',
  customClientId() { return (lsGet(CONFIG.STORAGE_KEYS.cloudClientId) || '').trim(); },
  clientId() { return this.customClientId() || DEFAULT_CLOUD_CLIENT_ID; },
  configured() { return !!this.clientId(); },
  remember() { return lsGet(CONFIG.STORAGE_KEYS.cloudRemember) === 'true'; },
  setRemember(on) {
    lsSet(CONFIG.STORAGE_KEYS.cloudRemember, String(!!on));
    if (on && this.email) lsSet(CONFIG.STORAGE_KEYS.cloudHint, this.email);
    if (!on) lsDel(CONFIG.STORAGE_KEYS.cloudHint);
  },
  hint() { return (lsGet(CONFIG.STORAGE_KEYS.cloudHint) || '').trim(); },
  autoEnabled() { return lsGet(CONFIG.STORAGE_KEYS.cloudAuto) === 'true'; },
  setAuto(on) {
    lsSet(CONFIG.STORAGE_KEYS.cloudAuto, String(!!on));
    if (!on) {
      clearTimeout(this.autoTimer); this.autoTimer = null;
      this.autoStatus = ''; this.autoConflict = false;
    }
  },
  signedIn() { return !!this.token && Date.now() < this.expiresAt; },
  lastSync() { return lsGet(CONFIG.STORAGE_KEYS.cloudLastSync) || ''; },
  loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2)
      return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(
        'No se pudo cargar el inicio de sesión de Google. Revisa tu conexión.'));
      document.head.appendChild(script);
    });
  },
  requestToken(opts) {
    opts = opts || {};
    return new Promise((resolve, reject) => {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: this.clientId(),
        // drive.appdata: carpeta privada de la app. openid+email: solo
        // para saber qué correo inició sesión (mostrarlo y recordarlo).
        scope: 'openid email https://www.googleapis.com/auth/drive.appdata',
        hint: opts.hint || undefined,
        callback: resp => {
          if (resp && resp.access_token) {
            this.token = resp.access_token;
            this.expiresAt = Date.now() + ((resp.expires_in || 3600) - 60) * 1000;
            resolve(true);
          } else {
            reject(new Error('Google no concedió el acceso. Inténtalo de nuevo.'));
          }
        },
        error_callback: err => reject(new Error(
          'No se pudo iniciar sesión con Google' +
          (err && err.type ? ' (' + err.type + ')' : '') +
          '. Revisa el Client ID y que esta dirección esté autorizada en el proyecto de Google.'))
      });
      this.tokenClient.requestAccessToken({ prompt: opts.prompt || '' });
    });
  },
  async fetchEmail() {
    try {
      const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo',
        { headers: { Authorization: 'Bearer ' + this.token } });
      if (!res.ok) return '';
      const data = await res.json();
      this.email = typeof data.email === 'string' ? data.email : '';
      if (this.email && this.remember())
        lsSet(CONFIG.STORAGE_KEYS.cloudHint, this.email);
      return this.email;
    } catch (e) { return ''; }
  },
  async signIn() {
    await this.loadGis();
    await this.requestToken({ prompt: '', hint: this.hint() });
    await this.fetchEmail();
    this.lastMessage = 'Sesión iniciada con Google Drive.';
    return true;
  },
  /* Al abrir la app, si «Mantener sesión» está activo: renovar en
     silencio. Si Google pide interacción, se queda sin sesión y sin
     errores molestos; la persona inicia sesión cuando quiera. */
  async trySilentSignIn() {
    if (!this.remember() || !this.hint() || this.signedIn()) return false;
    try {
      await this.loadGis();
      await this.requestToken({ prompt: '', hint: this.hint() });
      await this.fetchEmail();
      if (!this.email) this.email = this.hint();
      this.lastMessage = 'Sesión restaurada.';
      return true;
    } catch (e) {
      this.token = null; this.expiresAt = 0;
      return false;
    }
  },
  signOut() {
    if (this.token && window.google && google.accounts && google.accounts.oauth2)
      google.accounts.oauth2.revoke(this.token, () => {});
    this.token = null; this.expiresAt = 0; this.email = '';
    lsDel(CONFIG.STORAGE_KEYS.cloudHint);
    clearTimeout(this.autoTimer); this.autoTimer = null; this.autoStatus = '';
    this.lastMessage = 'Sesión cerrada. Tu recetario sigue en este dispositivo.';
  },
  async api(url, opts) {
    if (!this.signedIn()) throw new Error('Inicia sesión con Google primero.');
    opts = opts || {};
    opts.headers = Object.assign({}, opts.headers,
      { Authorization: 'Bearer ' + this.token });
    const res = await fetch(url, opts);
    if (res.status === 401) {
      this.token = null; this.expiresAt = 0; this.email = '';
      throw new Error('Tu sesión de Google venció. Inicia sesión otra vez.');
    }
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.json()).error.message || ''; } catch (e) {}
      throw new Error('Google Drive respondió ' + res.status +
        (detail ? ': ' + detail : '. Inténtalo de nuevo.'));
    }
    return res;
  },
  async findRemote() {
    const q = encodeURIComponent("name='" + this.fileName + "' and trashed=false");
    const res = await this.api('https://www.googleapis.com/drive/v3/files' +
      '?spaces=appDataFolder&q=' + q + '&fields=files(id,name,modifiedTime,size)');
    const data = await res.json();
    return (data.files && data.files[0]) || null;
  },
  remoteIsNewer(remote) {
    if (!remote) return false;
    const last = Date.parse(this.lastSync());
    return isNaN(last) || Date.parse(remote.modifiedTime) > last + 1000;
  },
  async upload(force, auto) {
    const remote = await this.findRemote();
    if (remote && this.remoteIsNewer(remote) && auto) {
      // Otro dispositivo cambió la copia: no sobrescribir en silencio.
      this.autoConflict = true;
      this.autoStatus = 'Conflicto: hay una copia más nueva en Drive (' +
        fmtDateTime(remote.modifiedTime) + '). Sincroniza manualmente en Ajustes.';
      return false;
    }
    if (remote && this.remoteIsNewer(remote) && !force) {
      const go = await Modal.confirm('Hay una copia más nueva en Drive',
        'El respaldo de Drive es del ' + fmtDate(remote.modifiedTime) +
        ', más nuevo que tu última sincronización. Si subes ahora, lo reemplazas ' +
        'con lo de este dispositivo. ¿Subir de todos modos?', 'Subir y reemplazar');
      if (!go) return false;
    }
    const boundary = 'mr-' + Date.now().toString(36);
    const metadata = remote
      ? { name: this.fileName }
      : { name: this.fileName, parents: ['appDataFolder'] };
    const body = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) + '\r\n--' + boundary +
      '\r\nContent-Type: application/json\r\n\r\n' +
      JSON.stringify(DataIO.buildBackup()) + '\r\n--' + boundary + '--';
    const url = 'https://www.googleapis.com/upload/drive/v3/files' +
      (remote ? '/' + encodeURIComponent(remote.id) : '') +
      '?uploadType=multipart&fields=id,modifiedTime';
    const res = await this.api(url, {
      method: remote ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
      body
    });
    const saved = await res.json();
    lsSet(CONFIG.STORAGE_KEYS.cloudLastSync, saved.modifiedTime || new Date().toISOString());
    lsSet(CONFIG.STORAGE_KEYS.lastExport, new Date().toISOString());
    this.autoConflict = false;
    this.lastMessage = 'Respaldo subido a tu Google Drive (' +
      State.recipes.length + ' recetas).';
    return true;
  },
  /* Guardado automático: debounce tras cada guardado local. */
  scheduleAutoSave() {
    if (!this.autoEnabled() || !this.signedIn() || this.suppressAuto)
      return false;
    clearTimeout(this.autoTimer);
    this.autoStatus = 'Guardando en la nube…';
    this.autoTimer = setTimeout(() => { this.runAutoSave(); }, this.AUTO_DELAY_MS);
    return true;
  },
  async runAutoSave() {
    this.autoTimer = null;
    if (!this.autoEnabled() || !this.signedIn() || this.suppressAuto) return;
    if (this.busy || this.autoBusy) { this.scheduleAutoSave(); return; }
    this.autoBusy = true;
    this.autoStatus = 'Guardando en la nube…';
    if (State.view === 'settings') render();
    try {
      const ok = await this.upload(false, true);
      if (ok) this.autoStatus = 'Guardado ' + fmtClock(new Date());
    } catch (err) {
      this.autoStatus = 'Error al guardar automáticamente: ' +
        (err.message || 'revisa tu conexión.');
    } finally {
      this.autoBusy = false;
      if (State.view === 'settings') render();
    }
  },
  async download() {
    const remote = await this.findRemote();
    if (!remote) {
      this.lastMessage = 'Todavía no hay respaldo en tu Drive. Sube uno primero con «Sincronizar ahora».';
      return false;
    }
    const go = await Modal.confirm('Bajar el respaldo de Drive',
      'El respaldo de Drive es del ' + fmtDate(remote.modifiedTime) +
      ' y reemplazará los datos de este dispositivo. ¿Continuar?', 'Bajar y reemplazar');
    if (!go) return false;
    const res = await this.api('https://www.googleapis.com/drive/v3/files/' +
      encodeURIComponent(remote.id) + '?alt=media');
    let clean;
    try { clean = DataIO.validate(await res.json()); }
    catch (err) {
      throw new Error('El respaldo de Drive no es válido: ' + (err.message || 'archivo dañado'));
    }
    clearTimeout(this.autoTimer); this.autoTimer = null;
    this.suppressAuto = true;
    let ok;
    try { ok = await DataIO.applyImport(clean); }
    finally { this.suppressAuto = false; }
    if (!ok) throw new Error('No se pudo aplicar el respaldo: espacio lleno. Tus datos quedaron como estaban.');
    lsSet(CONFIG.STORAGE_KEYS.cloudLastSync, remote.modifiedTime);
    this.lastMessage = 'Respaldo de Drive aplicado: ' + clean.recipes.length + ' recetas.';
    goView('home');
    return true;
  },
  async sync() {
    const remote = await this.findRemote();
    if (remote && this.remoteIsNewer(remote)) return this.download();
    return this.upload(true);
  }
};
onDataSaved = () => CloudDrive.scheduleAutoSave();
function cloudSettingsHtml() {
  const last = CloudDrive.lastSync();
  let h = '<section class="card pad" style="margin-bottom:18px">' +
    '<h2 style="font-family:var(--font-display);margin:0 0 6px">Nube (opcional)</h2>' +
    '<p style="color:var(--text-2);line-height:1.55;margin:0 0 12px">' +
    'Apagada por defecto. Si la activas, inicias sesión con <strong>tu</strong> ' +
    'cuenta de Google y tu respaldo se guarda en una carpeta privada de ' +
    '<strong>tu</strong> Google Drive (invisible en tu Drive) para sincronizar ' +
    'celular y computadora. El proyecto de Google solo identifica a la app: ' +
    'cada persona usa su propia cuenta y su propio Drive. Sin nube, todo ' +
    'sigue local en este dispositivo.</p>';
  h += switchRow('cloud-remember', 'Mantener sesión iniciada',
      'Al abrir la app intenta recuperar tu sesión de Google sin tocar nada, ' +
      'como YouTube. Solo se guarda tu correo en este dispositivo, nunca tu ' +
      'contraseña ni tu sesión.',
      CloudDrive.remember()) +
    switchRow('cloud-auto', 'Guardado automático en la nube',
      'Con sesión iniciada, cada cambio se sube solo a tu Drive unos ' +
      'segundos después. Si otro dispositivo cambió la copia, no la ' +
      'sobrescribe: te pide sincronizar manualmente.',
      CloudDrive.autoEnabled());
  h += '<div class="field" style="margin-top:12px"><label for="cloudClientId">' +
    'Client ID de Google (opcional)</label>' +
    '<input id="cloudClientId" class="input" type="text" autocomplete="off" ' +
    'placeholder="Vacío = usar el integrado de la app" value="' +
    esc(CloudDrive.customClientId()) + '">' +
    '<div class="hint">La app ya trae uno integrado: solo inicia sesión. ' +
    'Pega el tuyo solo si quieres usar tu propio proyecto de Google Cloud. ' +
    'No es una contraseña.</div></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">' +
    '<button type="button" class="btn btn-soft" data-action="cloud-save-client">Guardar Client ID</button>';
  if (CloudDrive.signedIn()) {
    h += '<button type="button" class="btn btn-primary" data-action="cloud-sync">Sincronizar ahora</button>' +
      '<button type="button" class="btn btn-soft" data-action="cloud-upload">Subir respaldo</button>' +
      '<button type="button" class="btn btn-soft" data-action="cloud-download">Bajar respaldo</button>' +
      '<button type="button" class="btn btn-ghost" data-action="cloud-signout">Cerrar sesión</button>';
  } else {
    h += '<button type="button" class="btn btn-primary" data-action="cloud-signin">' +
      'Iniciar sesión con Google</button>';
  }
  h += '</div><p style="color:var(--text-3);font-size:.9rem;margin:12px 0 0" role="status">' +
    (CloudDrive.signedIn()
      ? 'Sesión iniciada. '
      : 'Sin sesión. ') +
    (last ? 'Última sincronización: ' + fmtDateTime(last) + '.' : 'Sin sincronizar todavía.') +
    (CloudDrive.autoStatus ? ' ' + esc(CloudDrive.autoStatus) : '') +
    (CloudDrive.lastMessage ? ' ' + esc(CloudDrive.lastMessage) : '') +
    '</p><p style="margin:10px 0 0"><a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p></section>';
  return h;
}
function trashSettingsHtml() {
  const trash = purgeTrash(State.extras.trash);
  let h = '<section class="card pad" style="margin-bottom:18px">' +
    '<h2 style="font-family:var(--font-display);margin:0 0 6px">Papelera</h2>' +
    '<p style="color:var(--text-2);line-height:1.55;margin:0 0 12px">' +
    'Las recetas borradas se quedan aquí 30 días y luego se eliminan solas. ' +
    'La papelera viaja en tu respaldo.</p>';
  if (!trash.length) {
    h += '<p style="color:var(--text-3);margin:0">La papelera está vacía.</p>';
  } else {
    h += trash.map(e =>
      '<div class="list-row"><span class="grow"><span class="t">' + esc(e.recipe.nombre || 'Sin nombre') + '</span>' +
      '<span class="d" style="display:block">Borrada el ' + fmtDate(e.deletedAt) + '</span></span>' +
      '<button type="button" class="btn btn-soft btn-small" data-action="trash-restore" data-id="' +
      esc(e.recipe.id) + '">Restaurar</button>' +
      '<button type="button" class="btn btn-ghost btn-small" data-action="trash-delete" data-id="' +
      esc(e.recipe.id) + '" style="color:var(--danger)">Borrar definitivo</button></div>').join('');
  }
  return h + '</section>';
}


/* ================= Vista: tutoriales ================= */
const TUTORIAL_TRACKS = [
  { id: 'app', icon: '📱', title: 'Usa la app', sub: 'Guías cortas para sacarle jugo a Mi Recetario' },
  { id: 'cocina', icon: '🍳', title: 'Aprende a cocinar', sub: 'Técnicas saladas paso a paso, con video' },
  { id: 'reposteria', icon: '🧁', title: 'Repostería', sub: 'Dulces, masas y postres con la foquita' }
];
/* Cada tutorial: id, pista, categoría, icono, título, resumen, pasos,
   errores comunes, consejo de la foquita y, si Foca ya eligió video,
   { youtube: id, canal, url } para incrustarlo con sus créditos.
   Sin video todavía: se muestra el texto y «Video próximamente». */
const TUTORIALS = [
  { id:'app-primeros-pasos', track:'app', cat:'Empieza aquí', icon:'🌱',
    title:'Primeros pasos', sub:'Instala la app y crea tu primera receta',
    steps:['Abre la app en tu navegador y, si te lo ofrece, toca «Instalar app» para tenerla en tu pantalla de inicio. Funciona sin internet.',
      'Toca el botón + para crear tu primera receta: nombre, foto, ingredientes y pasos. El borrador se guarda solo.',
      '¿Ya tienes un respaldo? Impórtalo desde Ajustes → Importar respaldo y recuperas todo.'],
    errors:['Cerrar el editor sin guardar: no pasa nada, el borrador se guarda solo en tu dispositivo.'],
    tip:'Empieza con una receta que ya te sepas de memoria; así aprendes la app sin pelear con la receta.' },
  { id:'app-recetas', track:'app', cat:'Empieza aquí', icon:'📝',
    title:'Crear y editar recetas', sub:'Foto, porciones, pegado desde texto y más',
    steps:['En el editor puedes añadir foto o video, categoría, etiquetas, dificultad y tiempo.',
      'Escribe los ingredientes uno por línea con su cantidad: la app entiende fracciones como 1/2 o 1 1/2.',
      '¿La receta está en un mensaje o página? Pégala con «Pegar desde texto» y la app la separa en ingredientes y pasos.',
      'Al abrir la receta puedes cambiar las porciones (×½, ×2, ×3) y las cantidades se ajustan solas.'],
    errors:['Escribir «un poco de sal» sin cantidad: está bien, pero no se escalará al cambiar porciones.'],
    tip:'Pon el tiempo total de la receta: así aparece en «Rápidas» cuando tienes prisa.' },
  { id:'app-cocinar', track:'app', cat:'Cocina con la app', icon:'🍳',
    title:'Cocinar paso a paso', sub:'Temporizadores, voz alta y comandos de voz',
    steps:['En una receta toca «Cocinar ahora»: verás la mise en place y los pasos en grande, deslizando para avanzar.',
      'Si un paso dice «hornea 30 minutos», aparece un botón de temporizador. Puedes tener varios a la vez.',
      'Activa «Leer pasos en voz alta» en Ajustes para escuchar cada paso.',
      'Los comandos de voz son opcionales: actívalos en Ajustes → Cocina y avisos. Di «siguiente», «temporizador de diez minutos» o «ayuda».'],
    errors:['Hablarle a la app sin activar la voz en Ajustes: viene apagada por defecto, porque es un servicio de tu navegador.'],
    tip:'Con las manos llenas de harina, la voz es tu mejor amiga: «siguiente» y a seguir.' },
  { id:'app-compras-plan', track:'app', cat:'Cocina con la app', icon:'🛒',
    title:'Lista de compras y plan semanal', sub:'Compra de la semana sin duplicados',
    steps:['Desde una receta, añade sus ingredientes a la compra: las cantidades compatibles se suman solas (200 g + 300 g = 500 g).',
      'La lista se ordena por pasillo: frutas y verduras, carnes, lácteos, panadería, despensa y congelados.',
      'En el Plan semanal asigna recetas a cada día y genera la compra de toda la semana de una vez.',
      '¿Semana parecida a la anterior? Usa «Repetir la semana anterior» y listo.'],
    errors:['Generar la compra dos veces no duplica: reemplaza lo pendiente del plan.'],
    tip:'Tacha en la tienda con una mano y comparte lo que falta con quien vaya contigo.' },
  { id:'app-encontrar', track:'app', cat:'Cocina con la app', icon:'🔎',
    title:'Encontrar qué cocinar', sub:'Buscador, filtros y «qué puedo cocinar con…»',
    steps:['El buscador ignora acentos: «cafe» encuentra «café». Filtra por categoría, favoritas o rápidas.',
      'En Recetas escribe los ingredientes que tienes (pollo, limón, ajo) y la app ordena por coincidencias.',
      'En el inicio, «Sorpréndeme» elige una receta al azar cuando no sabes qué hacer.'],
    errors:['Buscar con demasiadas palabras: prueba con el ingrediente principal.'],
    tip:'El viernes de «qué hay en el refri» es para «qué puedo cocinar con…».' },
  { id:'app-nube', track:'app', cat:'Tus datos', icon:'☁️',
    title:'Respaldo y nube opcional', sub:'No pierdas tus recetas al cambiar de teléfono',
    steps:['Tus recetas viven en tu dispositivo. Exporta un respaldo desde Ajustes de vez en cuando; la app te lo recuerda cada 30 días.',
      'Si quieres sincronizar celular y computadora, activa la nube en Ajustes → Nube (opcional) con tu cuenta de Google: el respaldo se guarda en tu propio Drive.',
      'Con «Mantener sesión iniciada» y «Guardado automático», los cambios se suben solos.',
      'Si borras una receta por error, está 30 días en Ajustes → Papelera.'],
    errors:['Cambiar de teléfono sin respaldo ni nube: las recetas viven en cada dispositivo.'],
    tip:'Un respaldo al mes y duermes tranquilo.' },
  { id:'app-personalizar', track:'app', cat:'Tus datos', icon:'🎨',
    title:'Personalizar la app', sub:'Color, interfaz, fondo y secciones del inicio',
    steps:['En Ajustes → Apariencia elige tema claro u oscuro, color principal o tu propio color, y tipografía.',
      'Cambia la interfaz (redondeada, clásica o compacta), el fondo y el tamaño de las tarjetas y su foto.',
      'Muestra u oculta secciones del inicio y elige a qué vista abrir la app.',
      'Tu nombre hace que el inicio te salude: «Buenas tardes, Nombre, ¿qué cocinamos hoy?»'],
    errors:['Ninguno: todo se puede deshacer volviendo a Ajustes.'],
    tip:'Prueba el tema oscuro de noche y el claro de día, o deja que el sistema decida.' },
  { id:'app-reportes', track:'app', cat:'Tus datos', icon:'🐞',
    title:'Errores e ideas', sub:'Cuéntanos qué falló o qué mejorarías',
    steps:['En Ajustes → Errores e ideas elige Error o Idea, escribe título y descripción.',
      'Envíalo con Gmail, por correo, copiando el texto o abriéndolo en GitHub. Nada se envía sin que tú lo revises.',
      'No incluyas contraseñas ni datos personales en tu reporte.'],
    errors:['Reportar sin decir en qué pantalla pasó: cuéntanos el paso a paso y lo encontramos antes.'],
    tip:'Las ideas de quienes cocinan con la app son las que mejor quedan.' },

  { id:'cocina-mezclar-batir', track:'reposteria', cat:'🧁 Bases dulces', icon:'🥄',
    title:'Mezclar, batir y mezclar de forma envolvente', sub:'La diferencia que decide si esponja o no',
    steps:['Mezclar es unir ingredientes hasta repartirlos de forma uniforme, sin meter aire: cuchara, tenedor o batidora a baja velocidad.',
      'Batir es trabajar con energía para incorporar aire y dar volumen, como al cremar mantequilla con azúcar.',
      'Mezclar de forma envolvente es incorporar algo delicado (claras montadas, crema batida) con movimientos lentos de abajo hacia arriba, con espátula.',
      'Añade lo delicado en tandas sobre la preparación y envuelve desde el fondo, girando el bol.'],
    errors:['Batir después de incorporar las claras: rompes las burbujas y la mezcla se baja.',
      'Usar la batidora para envolver: su movimiento circular deshace el aire ganado.'],
    tip:'Si la receta dice «envolvente», piensa en abrazar la mezcla, no en revolverla.',
    video:{ youtube:'nIZIkktPw3s', canal:'Club de Reposteria', url:'https://www.youtube.com/watch?v=nIZIkktPw3s' } },
  { id:'cocina-claras-nieve', track:'reposteria', cat:'🧁 Bases dulces', icon:'🥚',
    title:'Montar claras a punto de nieve', sub:'Picos firmes sin que se corte',
    steps:['Bol y batidor limpios y sin nada de grasa; una gota de yema arruina el montado.',
      'Empieza a batir a velocidad media hasta que espume; añade una pizca de sal o unas gotas de limón.',
      'Sube la velocidad y bate hasta picos firmes: al levantar el batidor, la punta se sostiene.',
      'Úsalas enseguida, incorporando de forma envolvente.'],
    errors:['Batir de más: las claras se ven secas, granuladas y sueltan agua.',
      'Bol de plástico con grasa escondida: prefiere metal o vidrio.'],
    tip:'Claras a temperatura ambiente montan más rápido y con más volumen.',
    video:{ youtube:'GLq0cYB-HIg', canal:'CanalCandido', url:'https://youtu.be/GLq0cYB-HIg' } },
  { id:'cocina-vinagretas', track:'cocina', cat:'🥄 Básicos', icon:'🥗',
    title:'Vinagretas y aderezos', sub:'Emulsionar sin que se separe',
    steps:['La proporción clásica: 3 partes de aceite por 1 de vinagre o limón.',
      'Disuelve primero la sal en el vinagre; añade mostaza o miel si quieres que emulsione mejor.',
      'Vierte el aceite en hilo fino batiendo sin parar, o agita todo en un frasco cerrado.',
      'Prueba y ajusta: más ácido si está plana, más aceite si pica demasiado.'],
    errors:['Echar todo el aceite de golpe: la emulsión se corta y se separa.',
      'Aliñar la ensalada mucho antes: las hojas se marchitan.'],
    tip:'Un frasco con tapa es la mejor batidora de vinagretas que existe.',
    video:{ youtube:'QPGcF9IwgcA', canal:'Jeison Rodriguez', url:'https://youtu.be/QPGcF9IwgcA' } },
  { id:'cocina-amasado', track:'cocina', cat:'🍞 Masas', icon:'🍞',
    title:'Amasado a mano', sub:'Tipos de amasado y cuándo usar cada uno',
    steps:['Mezcla harina y agua y deja reposar 20 minutos: la masa se amasa casi sola (autólisis).',
      'Amasa empujando con la palma, doblando y girando, hasta que esté lisa y elástica.',
      'Prueba de la ventana: estira un pedacito; si se transparenta sin romperse, ya está.',
      'Masas muy hidratadas: amasado francés, levantando y golpeando la masa contra la mesa.'],
    errors:['Añadir harina de más porque se pega: al principio siempre se pega; dale tiempo.',
      'Amasar poco: el pan queda denso y se desmorona.'],
    tip:'Si la masa se resiste, déjala descansar 10 minutos tapada y vuelve: se relaja sola.',
    video:{ youtube:'7ICdpO3YV1I', canal:'Fuego Loco', url:'https://www.youtube.com/watch?v=7ICdpO3YV1I' } },
  { id:'cocina-fermentacion', track:'cocina', cat:'🍞 Masas', icon:'🫧',
    title:'Fermentación', sub:'La diferencia entre fermentar y pudrir',
    steps:['Fermentar es que microorganismos buenos transformen el alimento: levaduras en el pan, bacterias en el yogur.',
      'En masas, la levadura come azúcares y suelta gas: por eso la masa sube y gana sabor.',
      'Sabes que levó cuando duplicó volumen y al tocarla con el dedo, la marca regresa despacio.',
      'El frío frena la fermentación: en el refrigerador gana sabor sin pasarse.'],
    errors:['Agua muy caliente para la levadura: por encima de 45 °C la mata.',
      'Dejarla demasiado tiempo: se sobrefermenta, huele a alcohol y se desinfla.'],
    tip:'El tiempo es un ingrediente: una fermentación lenta sabe mejor que una rápida.',
    video:{ youtube:'y2k1qClsm-Q', canal:'JANUS by Robert Ruiz', url:'https://youtu.be/y2k1qClsm-Q' } },
  { id:'cocina-estirar-pizza', track:'cocina', cat:'🍞 Masas', icon:'🍕',
    title:'Estirar masa de pizza', sub:'Sin rodillo y sin romperla',
    steps:['Saca la masa del frío 30 minutos antes para que se relaje.',
      'Sobre harina o sémola, aplana el centro con los dedos dejando el borde grueso.',
      'Levanta la masa y deja que su propio peso la estire, girándola sobre tus nudillos.',
      'Si se encoge, déjala descansar 5 minutos y sigue.'],
    errors:['Usar rodillo: aplasta las burbujas del borde y queda como galleta.',
      'Estirar masa fría: se rompe y se encoge.'],
    tip:'El borde con aire es el premio: no lo aplastes.',
    video:{ youtube:'LLRRfQ6pk8A', canal:'Cocinando con Tobia', url:'https://www.youtube.com/watch?v=LLRRfQ6pk8A' } },
  { id:'cocina-agarre-cuchillo', track:'cocina', cat:'🔪 Cortes', icon:'🔪',
    title:'Agarre del cuchillo', sub:'La mano «garra» que protege tus dedos',
    steps:['Agarra la hoja por la base, entre pulgar e índice, no solo el mango: así controlas.',
      'La otra mano hace «garra»: dedos curvados, nudillos hacia adelante guiando la hoja.',
      'Corta con movimiento de vaivén, la punta casi sin despegar de la tabla.',
      'Cuchillo afilado siempre: uno sin filo resbala y corta peor.'],
    errors:['Dedos estirados sobre lo que cortas: es así como llegan los cortes.',
      'Tabla que se mueve: pon un trapo húmedo debajo.'],
    tip:'Lento y con garra al principio; la velocidad llega sola.',
    video:{ youtube:'G16i6V_D0nQ', canal:'EL CHEF Jimmy\'s Cuisine', url:'https://www.youtube.com/watch?v=G16i6V_D0nQ' } },
  { id:'cocina-cebolla', track:'cocina', cat:'🔪 Cortes', icon:'🧅',
    title:'Picar cebolla sin llorar', sub:'Y en cubos parejos',
    steps:['Corta la cebolla a la mitad por la raíz y pela cada mitad.',
      'Haz cortes horizontales sin llegar a la raíz, luego verticales, y por último cruza: caen los cubos.',
      'La raíz mantiene todo unido hasta el final.',
      'Cuchillo afilado y cebolla fría: menos gas, menos lágrimas.'],
    errors:['Cortar la raíz al principio: la cebolla se desarma en capas.'],
    tip:'Enjuagar la cebolla picada quita el picor fuerte para ensaladas.',
    video:{ youtube:'R2ym1-zp6C4', canal:'Mostrocampeon | Sushi', url:'https://www.youtube.com/watch?v=R2ym1-zp6C4' } },
  { id:'cocina-cortes', track:'cocina', cat:'🔪 Cortes', icon:'🥕',
    title:'Cortes básicos', sub:'Juliana, brunoise y mirepoix',
    steps:['Juliana: tiras finas como cerillos, para salteados y ensaladas.',
      'Brunoise: cubitos muy pequeños a partir de la juliana, para salsas y rellenos.',
      'Mirepoix: cubos grandes de cebolla, zanahoria y apio, base de caldos y guisos.',
      'Cortes parejos = cocción pareja: todo termina al mismo tiempo.'],
    errors:['Mezclar tamaños: lo chico se quema y lo grande queda crudo.'],
    tip:'Primero haz láminas, luego tiras, luego cubos: siempre de lo grande a lo chico.',
    video:{ youtube:'5MvtpLLyEUU', canal:'Chef Sergio Benito', url:'https://www.youtube.com/watch?v=5MvtpLLyEUU' } },
  { id:'cocina-sellar-carne', track:'cocina', cat:'🔥 Fuego', icon:'🥩',
    title:'Sellar carne', sub:'Costra dorada y punto justo',
    steps:['Carne seca por fuera (papel absorbente) y a temperatura ambiente 20 minutos.',
      'Sartén muy caliente con un poco de aceite; sal justo antes de sellar.',
      'No la muevas: deja que se forme la costra y se despegue sola.',
      'Reposa 5-10 minutos antes de cortar para que los jugos se queden dentro.'],
    errors:['Sartén tibia o carne mojada: se cuece en su jugo y no dora.',
      'Cortarla apenas sale: el jugo se escapa a la tabla.'],
    tip:'El dorado es sabor: si no suena al tocar la sartén, aún no está caliente.',
    video:{ youtube:'XUVZYnB2O44', canal:'Marso Kitchen', url:'https://www.youtube.com/watch?v=XUVZYnB2O44' } },
  { id:'cocina-saltear', track:'cocina', cat:'🔥 Fuego', icon:'🥦',
    title:'Saltear verduras', sub:'Fuego alto, poco tiempo, mucho color',
    steps:['Todo cortado parejo y seco antes de encender el fuego.',
      'Sartén o wok muy caliente, aceite, y verduras en tandas sin amontonar.',
      'Saltea moviendo seguido; sal al final para que no suelten agua.',
      'Deben quedar brillantes y crujientes, no aguadas.'],
    errors:['Amontonar todo: baja la temperatura y se cuecen al vapor.',
      'Salar al principio: sueltan agua y pierden el dorado.'],
    tip:'Lo más duro primero (zanahoria), lo delicado al final (hojas verdes).',
    video:{ youtube:'bDdX7Q1YzIc', canal:'Paulina Cocina', url:'https://www.youtube.com/watch?v=bDdX7Q1YzIc' } },
  { id:'cocina-freir', track:'cocina', cat:'🔥 Fuego', icon:'🍟',
    title:'Freír sin que salpique', sub:'Temperatura y sequedad, las dos claves',
    steps:['Alimento seco por fuera: el agua en aceite caliente es la que salta.',
      'Aceite a 170-180 °C: un pedacito de pan debe dorarse en unos 30 segundos.',
      'Fríe en tandas pequeñas para que la temperatura no caiga.',
      'Escurre sobre rejilla, no sobre papel: el papel lo humedece.'],
    errors:['Aceite frío: el alimento absorbe grasa y queda pesado.',
      'Tapar la sartén: el vapor condensa y gotea al aceite.'],
    tip:'Sal apenas salga del aceite: se pega mejor en caliente.',
    video:{ youtube:'oGvLXReAXso', canal:'Chef Oropeza', url:'https://www.youtube.com/watch?v=oGvLXReAXso' } },
  { id:'cocina-crema-batida', track:'reposteria', cat:'🍰 Repostería', icon:'🍦',
    title:'Crema batida en su punto', sub:'Sin pasarse a mantequilla',
    steps:['Crema, bol y batidor bien fríos; si puedes, bol sobre hielo.',
      'Bate a velocidad media y añade el azúcar cuando empiece a espesar.',
      'Para en picos suaves o firmes según la receta: la punta se dobla o se sostiene.',
      'Si te pasas un poco, incorpora un chorrito de crema líquida a mano.'],
    errors:['Seguir batiendo «por si acaso»: en segundos se corta y se hace mantequilla.'],
    tip:'La crema sigue espesando un poco al reposar: para un punto antes.',
    video:{ youtube:'aLi9IzwmDIE', canal:'Anna recetasfaciles', url:'https://www.youtube.com/watch?v=aLi9IzwmDIE' } },
  { id:'cocina-bano-maria', track:'reposteria', cat:'🍰 Repostería', icon:'🍫',
    title:'Baño maría', sub:'Chocolate fundido sin que se corte',
    steps:['Bol sobre una olla con agua caliente, sin que el bol toque el agua.',
      'Fuego bajo: el vapor basta; el agua no debe hervir fuerte.',
      'Remueve el chocolate de vez en cuando hasta que casi se funda y retira: el calor residual termina.',
      'Ni una gota de agua dentro del chocolate: se apelmaza al instante.'],
    errors:['Agua hirviendo tocando el bol: el chocolate se quema y amarga.'],
    tip:'Si se apelmazó por agua, una cucharadita de aceite caliente a veces lo rescata.',
    video:{ youtube:'L-royRinwVw', canal:'Nestlé Cocina España', url:'https://www.youtube.com/watch?v=L-royRinwVw' } },
  { id:'cocina-desmoldar', track:'reposteria', cat:'🍰 Repostería', icon:'🎂',
    title:'Desmoldar sin romper', sub:'Pasteles enteros, sin dramas',
    steps:['Engrasa y enharina el molde, o usa papel encerado en el fondo.',
      'Deja entibiar 10-15 minutos: recién salido se rompe, frío se pega.',
      'Pasa un cuchillo fino por el borde y voltea sobre una rejilla con un golpe seco.',
      'Si se resiste, paño caliente y húmedo bajo el molde unos segundos.'],
    errors:['Desmoldar hirviendo de impaciencia: la miga aún no se asienta.'],
    tip:'El papel en el fondo es el seguro de vida de cualquier pastel.',
    video:{ youtube:'mZ8Cb4I_Hlk', canal:'My Karamelli', url:'https://www.youtube.com/watch?v=mZ8Cb4I_Hlk' } },
  { id:'cocina-roux', track:'cocina', cat:'🥘 Salsas y fondos', icon:'🥘',
    title:'Roux sin grumos', sub:'La base de la bechamel',
    steps:['Derrite mantequilla y añade la misma cantidad de harina, removiendo.',
      'Cocina 1-2 minutos hasta que huela a galleta: eso quita el sabor a harina cruda.',
      'Añade la leche fría poco a poco, batiendo sin parar: líquido frío sobre roux caliente no hace grumos.',
      'Hierve suave unos minutos hasta que nape la cuchara.'],
    errors:['Echar toda la leche de golpe sin batir: grumos seguros.'],
    tip:'Roux claro para bechamel, dorado para salsas oscuras: el color es sabor.',
    video:{ youtube:'hKS4_eg83IY', canal:'LA COCINA DE LILA', url:'https://www.youtube.com/watch?v=hKS4_eg83IY' } },
  { id:'cocina-reducir', track:'cocina', cat:'🥘 Salsas y fondos', icon:'🍯',
    title:'Reducir una salsa', sub:'Hasta que nape la cuchara',
    steps:['Fuego medio y sartén ancha: más superficie, evaporación más rápida.',
      'Remueve de vez en cuando y raspa el fondo: ahí está el sabor.',
      'Está lista cuando pasas el dedo por la cuchara y la marca se mantiene.',
      'Sazona al final: al reducir, la sal se concentra.'],
    errors:['Salar al principio y reducir mucho: queda salada sin remedio.'],
    tip:'Un chorrito de agua rescata una salsa que se pasó de reducción.',
    video:{ youtube:'4BS3s2pVOh8', canal:'After Covid [ the food channnel ]', url:'https://www.youtube.com/watch?v=4BS3s2pVOh8' } },
  { id:'cocina-caldo', track:'cocina', cat:'🥘 Salsas y fondos', icon:'🍲',
    title:'Caldo casero básico', sub:'Con lo que ya tienes en casa',
    steps:['Huesos o carcasa, cebolla, zanahoria, apio y hierbas; cubre con agua fría.',
      'Fuego muy bajo, apenas burbujeando, y espuma que retiras al principio.',
      '1-2 horas para pollo, más para res; cuela y enfría rápido.',
      'Guarda en porciones en el congelador: oro líquido para sopas y arroces.'],
    errors:['Hervir fuerte: el caldo se enturbia y sabe a grasa.',
      'Salar mucho: el caldo es base, la sal va en el plato final.'],
    tip:'Guarda recortes de verduras en una bolsa en el congelador y el caldo sale gratis.',
    video:{ youtube:'c4CrpSv-R14', canal:'La Caupona', url:'https://www.youtube.com/watch?v=c4CrpSv-R14' } },
  { id:'cocina-medir-ingredientes-bien', track:'cocina', cat:"🥄 Básicos", icon:"⚖️",
    title:"Medir ingredientes bien", sub:"Gramos, tazas y cucharadas sin fallar",
    steps:["En repostería pesa en gramos: una taza de harina puede variar 30 g según cómo la llenes.", "Llena la taza a cucharadas y nivela con un cuchillo, sin apretar.", "Cucharada = 15 ml y cucharadita = 5 ml; nivela también las especias."],
    errors:["Meter la taza en el saco de harina: compacta y echas de más."],
    tip:"Una báscula barata es el mejor amigo de quien hornea.",
    video:{ youtube:"OxKe3NFCLcw", canal:"Club de Reposteria", url:'https://www.youtube.com/watch?v=OxKe3NFCLcw' } },
  { id:'cocina-sazonar-por-capas', track:'cocina', cat:"🥄 Básicos", icon:"🧂",
    title:"Sazonar por capas", sub:"Sal en cada etapa, no solo al final",
    steps:["Sala el agua de la pasta y las verduras al cocinarlas, no solo al servir.", "Prueba en cada etapa: es más fácil añadir que quitar.", "El ácido (limón, vinagre) al final despierta un plato «plano» sin más sal."],
    errors:["Echar toda la sal al final: queda salado por fuera y soso por dentro."],
    tip:"Si te pasaste de sal, un poco de papa o más líquido ayuda a rescatar.",
    video:{ youtube:"hNEEV6WdWT8", canal:"Mar de Sabiduría Oficial", url:'https://www.youtube.com/watch?v=hNEEV6WdWT8' } },
  { id:'cocina-mise-en-place', track:'cocina', cat:"🥄 Básicos", icon:"🧺",
    title:"Mise en place", sub:"Todo listo antes de encender el fuego",
    steps:["Lee la receta completa y saca todos los ingredientes.", "Pica, mide y deja cada cosa en su cuenquito.", "Con todo listo, cocinar es solo seguir el orden sin correr."],
    errors:["Picar la cebolla mientras el aceite ya humea: algo se quema seguro."],
    tip:"Los cuenquitos se lavan rápido; un plato quemado no tiene arreglo.",
    video:{ youtube:"jz5CWtBB1kY", canal:"CookStorming", url:'https://www.youtube.com/watch?v=jz5CWtBB1kY' } },
  { id:'cocina-temperatura-ambiente', track:'cocina', cat:"🥄 Básicos", icon:"🌡️",
    title:"Temperatura ambiente", sub:"Por qué importa sacar las cosas del frío",
    steps:["Mantequilla y huevos a temperatura ambiente se mezclan sin cortarse.", "La carne fría se sella mal y se cocina dispareja: 20 minutos fuera bastan.", "La masa fría se encoge al estirarla; templada obedece."],
    errors:["Dejar la carne horas fuera: 20-30 minutos es suficiente y seguro."],
    tip:"Toca la mantequilla: debe ceder con el dedo sin derretirse.",
    video:{ youtube:"86DSPdY8U-A", canal:"Club de Reposteria", url:'https://www.youtube.com/watch?v=86DSPdY8U-A' } },
  { id:'cocina-probar-y-ajustar', track:'cocina', cat:"🥄 Básicos", icon:"👅",
    title:"Probar y ajustar", sub:"El paladar manda, no la receta",
    steps:["Prueba antes de servir: ¿sal? ¿ácido? ¿dulce? ¿picante?", "Ajusta de a poco y vuelve a probar.", "Un plato plano casi siempre pide ácido o sal, no más especias."],
    errors:["Servir sin probar porque «la receta decía eso»."],
    tip:"Ten limón y sal a la mano hasta el último segundo.",
    video:{ youtube:"DdfZ9dEewZI", canal:"En5Segundos", url:'https://www.youtube.com/watch?v=DdfZ9dEewZI' } },
  { id:'cocina-leer-la-receta-completa', track:'cocina', cat:"🥄 Básicos", icon:"📖",
    title:"Leer la receta completa", sub:"Antes de tocar una sartén",
    steps:["Lee ingredientes y pasos de principio a fin.", "Detecta reposos, marinadas y tiempos de horno escondidos.", "Revisa que tienes todo: descubrirlo a mitad de camino arruina el plato."],
    errors:["Empezar y descubrir que la masa reposa 2 horas."],
    tip:"Subraya mentalmente los tiempos largos y empieza por ahí." },
  { id:'cocina-huevo-cocido-perfecto', track:'cocina', cat:"🥚 Huevos", icon:"🥚",
    title:"Huevo cocido perfecto", sub:"Yema cremosa, sin anillo verde",
    steps:["Huevos en agua fría, lleva a hervor y apaga el fuego.", "Tapa y espera: 6 minutos yema suave, 9 cremosa, 12 firme.", "Enfría en agua con hielo y pela bajo el chorro."],
    errors:["Hervir fuerte todo el tiempo: clara gomosa y yema verdosa."],
    tip:"Huevos no tan frescos se pelan mucho mejor.",
    video:{ youtube:"AF9wO9iIXA8", canal:"Slucook", url:'https://www.youtube.com/watch?v=AF9wO9iIXA8' } },
  { id:'cocina-huevos-revueltos-cremosos', track:'cocina', cat:"🥚 Huevos", icon:"🍳",
    title:"Huevos revueltos cremosos", sub:"Suaves, brillantes, sin secar",
    steps:["Bate huevos con sal y un chorrito de leche o crema.", "Fuego bajo y remueve lento con espátula, formando pliegues grandes.", "Retira cuando aún brillen: el calor residual termina."],
    errors:["Fuego alto: se secan y sueltan agua en el plato."],
    tip:"Un toque de mantequilla al final los hace de restaurante.",
    video:{ youtube:"7ZhU1eKm4nw", canal:"Puli Cocina", url:'https://www.youtube.com/watch?v=7ZhU1eKm4nw' } },
  { id:'cocina-omelette-clasica', track:'cocina', cat:"🥚 Huevos", icon:"🌮",
    title:"Omelette clásica", sub:"Tierna por dentro, sin dorar",
    steps:["3 huevos batidos con sal hasta que no se vea clara separada.", "Sartén caliente con mantequilla; vierte y remueve unos segundos.", "Cuando casi cuaje, dobla en tres y sirve enseguida."],
    errors:["Dejarla dorar como tortilla: la omelette clásica es pálida y jugosa."],
    tip:"El relleno va caliente y en poca cantidad.",
    video:{ youtube:"VLqxLrAOWI0", canal:"Recetas Para Papá", url:'https://www.youtube.com/watch?v=VLqxLrAOWI0' } },
  { id:'cocina-separar-claras-y-yemas', track:'cocina', cat:"🥚 Huevos", icon:"🐣",
    title:"Separar claras y yemas", sub:"Sin que caiga ni gota de yema",
    steps:["Huevos fríos se separan mejor; luego deja templar las claras.", "Casca y pasa la yema de una mitad a otra sobre un bol.", "Separa cada clara en un cuenco aparte por si una yema se rompe."],
    errors:["Separar directo sobre el bol grande: una yema rota arruina todas."],
    tip:"Si cae yema, sácala con la cáscara: funciona como imán.",
    video:{ youtube:"twWrrlBkb8U", canal:"Cocinando con Ruddys", url:'https://www.youtube.com/watch?v=twWrrlBkb8U' } },
  { id:'cocina-huevo-pochado', track:'cocina', cat:"🥚 Huevos", icon:"💧",
    title:"Huevo pochado", sub:"Clara recogida y yema líquida",
    steps:["Agua apenas burbujeante con un chorro de vinagre.", "Rompe el huevo en un cuenco y deslízalo al agua en remolino suave.", "3 minutos, saca con espumadera y escurre sobre papel."],
    errors:["Agua hirviendo fuerte: la clara se deshilacha por toda la olla."],
    tip:"Huevo fresco = clara que se recoge sola.",
    video:{ youtube:"BNtlAcMkqmw", canal:"Senza Nervi Cocina", url:'https://www.youtube.com/watch?v=BNtlAcMkqmw' } },
  { id:'cocina-masa-quebrada', track:'reposteria', cat:'🥧 Masas dulces', icon:"🥧",
    title:"Masa quebrada", sub:"Para tartas que se deshacen en la boca",
    steps:["Mantequilla fría en cubos, harina y sal: frota hasta parecer arena.", "Añade agua helada de a cucharadas, solo hasta que una.", "Reposa 30 minutos en frío antes de estirar."],
    errors:["Amasar de más: se desarrolla el gluten y queda dura."],
    tip:"Si se rompe al estirar, parcha con un pedacito: nadie lo nota.",
    video:{ youtube:"sSLMWviAe7Q", canal:"Laura Grimaldi", url:'https://www.youtube.com/watch?v=sSLMWviAe7Q' } },
  { id:'cocina-tortillas-de-harina', track:'cocina', cat:"🍞 Masas", icon:"🫓",
    title:"Tortillas de harina", sub:"Suaves y que se inflan",
    steps:["Harina, sal, grasa y agua tibia; amasa hasta que esté lisa.", "Reposa las bolitas 20 minutos tapadas: se estiran sin pelear.", "Comal caliente, 30 segundos por lado, hasta que inflen."],
    errors:["Estirar sin reposo: se encogen como liga."],
    tip:"Guárdalas en un trapo: el vapor las mantiene suaves.",
    video:{ youtube:"d-g4RNDqgmc", canal:"Anna recetasfaciles", url:'https://www.youtube.com/watch?v=d-g4RNDqgmc' } },
  { id:'cocina-panqueques-esponjosos', track:'reposteria', cat:'🥧 Masas dulces', icon:"🥞",
    title:"Panqueques esponjosos", sub:"Altos, dorados y sin grumos secos",
    steps:["Mezcla secos y líquidos por separado; une con pocos movimientos.", "Grumos pequeños están bien: batir de más los hace gomosos.", "Voltea cuando salgan burbujas y los bordes se vean secos."],
    errors:["Aplastar con la espátula: adiós esponjosidad."],
    tip:"Reposa la mezcla 10 minutos y suben más.",
    video:{ youtube:"JUeCNvCAnL8", canal:"RecetasGratis.net", url:'https://www.youtube.com/watch?v=JUeCNvCAnL8' } },
  { id:'cocina-masa-madre-desde-cero', track:'cocina', cat:"🍞 Masas", icon:"🌾",
    title:"Masa madre desde cero", sub:"Tu fermento casero en una semana",
    steps:["Mezcla harina y agua a partes iguales en un frasco.", "Cada día descarta la mitad y alimenta con harina y agua frescas.", "En 5-7 días burbujea y duplica: ya puede levar pan."],
    errors:["Taparla hermética: necesita respirar un poco."],
    tip:"Huele ácido y frutal cuando está sana; si huele a quitaesmalte, tiene hambre.",
    video:{ youtube:"olcMI5fqUVo", canal:"Enharinado", url:'https://www.youtube.com/watch?v=olcMI5fqUVo' } },
  { id:'cocina-hojaldre-sin-miedo', track:'reposteria', cat:'🥧 Masas dulces', icon:"🧈",
    title:"Hojaldre sin miedo", sub:"Capas que se separan al hornear",
    steps:["Todo frío: masa, mantequilla y hasta el rodillo si puedes.", "Dobla en tres, gira, estira y repite; enfría entre vueltas.", "Horno bien caliente para que el vapor levante las capas."],
    errors:["Trabajar con la mantequilla blanda: las capas se fusionan."],
    tip:"Corta con cuchillo afilado y sin aplastar los bordes.",
    video:{ youtube:"wFn8RgrimyQ", canal:"Chef Sergio Benito", url:'https://www.youtube.com/watch?v=wFn8RgrimyQ' } },
  { id:'cocina-ajo-sin-amargar', track:'cocina', cat:"🔪 Cortes", icon:"🧄",
    title:"Ajo sin amargar", sub:"Picar, laminar y no quemarlo",
    steps:["Aplasta el diente con la hoja plana y la piel sale sola.", "Para sabor suave, láminas; para fuerte, picado fino o pasta con sal.", "El ajo se quema en segundos: añádelo cuando la cebolla ya va avanzada."],
    errors:["Freír el ajo picado desde el inicio: amarga todo el plato."],
    tip:"Quita el germen verde del centro si te cae pesado.",
    video:{ youtube:"G5lMWCc_aKU", canal:"Recetas Nestlé", url:'https://www.youtube.com/watch?v=G5lMWCc_aKU' } },
  { id:'cocina-hierbas-frescas', track:'cocina', cat:"🔪 Cortes", icon:"🌿",
    title:"Hierbas frescas", sub:"Chiffonade y picado sin machacar",
    steps:["Apila las hojas, enrolla como cigarro y corta tiras finas: chiffonade.", "Pica con cuchillo afilado y pocos pases.", "Añade las hierbas delicadas (albahaca, cilantro) al final."],
    errors:["Picar y repicar hasta hacer puré oscuro."],
    tip:"Seca bien las hojas: mojadas se pegan y se oxidan.",
    video:{ youtube:"eGrUp4xuiIY", canal:"LaCocina33", url:'https://www.youtube.com/watch?v=eGrUp4xuiIY' } },
  { id:'cocina-tomate-concasse', track:'cocina', cat:"🔪 Cortes", icon:"🍅",
    title:"Tomate concassé", sub:"Sin piel ni semillas, en cubitos",
    steps:["Marca una X en la base y sumerge 20 segundos en agua hirviendo.", "Pasa a agua helada: la piel se despega sola.", "Parte, retira semillas y corta en cubitos parejos."],
    errors:["Dejarlo demasiado en el agua: se cocina y se deshace."],
    tip:"Ideal para salsas frescas y bruschettas.",
    video:{ youtube:"ngStpVttv4w", canal:"Instituto de Gastronomía UG", url:'https://www.youtube.com/watch?v=ngStpVttv4w' } },
  { id:'cocina-aguacate-sin-oxidar', track:'cocina', cat:"🔪 Cortes", icon:"🥑",
    title:"Aguacate sin oxidar", sub:"Verde hasta servir",
    steps:["Corta al final, justo antes de servir.", "Limón o lima sobre la superficie frena la oxidación.", "Guarda la mitad con hueso, film pegado a la pulpa y en frío."],
    errors:["Dejarlo cortado una hora «para adelantar»."],
    tip:"Un chorrito de aceite también sella la superficie.",
    video:{ youtube:"byydmyCBKG8", canal:"Verde Optimo by Amanda", url:'https://www.youtube.com/watch?v=byydmyCBKG8' } },
  { id:'cocina-caramelizar-cebolla', track:'cocina', cat:"🔥 Fuego", icon:"🧅",
    title:"Caramelizar cebolla", sub:"Dulce, dorada, sin prisa",
    steps:["Cebolla en pluma, mantequilla o aceite y una pizca de sal.", "Fuego bajo 30-40 minutos, removiendo de vez en cuando.", "Si se pega, un chorrito de agua despega el fondo dorado."],
    errors:["Fuego alto para «apurar»: se quema por fuera y queda cruda."],
    tip:"La paciencia es el ingrediente: no hay atajo honesto.",
    video:{ youtube:"vjrTfaAuRSw", canal:"Las Recetas de Roberto", url:'https://www.youtube.com/watch?v=vjrTfaAuRSw' } },
  { id:'cocina-mantequilla-dorada', track:'cocina', cat:"🔥 Fuego", icon:"🧈",
    title:"Mantequilla dorada", sub:"Noisette: sabor a nuez en minutos",
    steps:["Derrite mantequilla a fuego medio y deja que espume.", "Cuando huela a nuez y se vean puntitos dorados, retira.", "Viértela sobre pasta, verduras o pescado."],
    errors:["Distraerte 20 segundos: pasa de dorada a quemada."],
    tip:"Sartén clara ayuda a ver el color.",
    video:{ youtube:"pE6151oMkTA", canal:"Endúlzate con el Chef Juan Carlos", url:'https://www.youtube.com/watch?v=pE6151oMkTA' } },
  { id:'cocina-cocinar-al-vapor', track:'cocina', cat:"🔥 Fuego", icon:"♨️",
    title:"Cocinar al vapor", sub:"Verduras con color y textura",
    steps:["Agua hirviendo sin tocar la vaporera.", "Verduras en una capa, tapa puesta, tiempos cortos.", "Están cuando el color se aviva y entra el tenedor con leve resistencia."],
    errors:["Amontonar todo: lo de abajo se pasa y lo de arriba queda crudo."],
    tip:"Sal y limón al salir, no en el agua.",
    video:{ youtube:"63wAKyb-Kyg", canal:"VICKY RECETA FACIL", url:'https://www.youtube.com/watch?v=63wAKyb-Kyg' } },
  { id:'cocina-verduras-a-la-plancha', track:'cocina', cat:"🔥 Fuego", icon:"🍆",
    title:"Verduras a la plancha", sub:"Marcas doradas, centro tierno",
    steps:["Cortes gruesos y parejos, bien secos y con aceite.", "Plancha muy caliente y sin mover hasta que marquen.", "Sal al final para que no suelten agua."],
    errors:["Moverlas a cada rato: nunca doran."],
    tip:"Un chorrito de vinagre balsámico al final las levanta.",
    video:{ youtube:"W_bhndLba-I", canal:"Orielo's Kitchen. Recetas sin lactosa", url:'https://www.youtube.com/watch?v=W_bhndLba-I' } },
  { id:'cocina-gratinar-perfecto', track:'cocina', cat:"🔥 Fuego", icon:"🧀",
    title:"Gratinar perfecto", sub:"Costra dorada sin quemar",
    steps:["Queso rallado parejo y horno con grill bien caliente.", "Vigila sin irte: gratina en 2-4 minutos.", "Deja reposar 5 minutos: la costra se asienta."],
    errors:["Ponerlo y «revisar en un rato»: el grill no perdona."],
    tip:"Pan rallado con mantequilla = gratinado crujiente.",
    video:{ youtube:"LVZFta6Vwdw", canal:"Las Recetas de MJ", url:'https://www.youtube.com/watch?v=LVZFta6Vwdw' } },
  { id:'cocina-pollo-jugoso-siempre', track:'cocina', cat:"🔥 Fuego", icon:"🍗",
    title:"Pollo jugoso siempre", sub:"Pechuga sin resecar",
    steps:["Sala 30 minutos antes o marina con yogur o salmuera.", "Sella a fuego fuerte y termina a fuego bajo tapado.", "Reposa 5 minutos y corta contra la fibra."],
    errors:["Cocinar «por si acaso» 10 minutos más: queda como suela."],
    tip:"Aplana la pechuga a grosor parejo para que se cocine igual.",
    video:{ youtube:"ou9Oc8Ka2hw", canal:"The Frugal Chef", url:'https://www.youtube.com/watch?v=ou9Oc8Ka2hw' } },
  { id:'cocina-arroz-blanco-suelto', track:'cocina', cat:"🍚 Arroces y pastas", icon:"🍚",
    title:"Arroz blanco suelto", sub:"Grano a grano, sin pegarse",
    steps:["Enjuaga el arroz hasta que el agua salga clara.", "1 taza de arroz por 1½ de agua, sal y un chorrito de aceite.", "Hierve, tapa, fuego mínimo 15 minutos y reposa 10 sin destapar."],
    errors:["Destapar y remover a cada rato: se apelmaza."],
    tip:"Esponja con tenedor al final, nunca con cuchara.",
    video:{ youtube:"lH7OLfRs0PU", canal:"Cookinando Con Lola", url:'https://www.youtube.com/watch?v=lH7OLfRs0PU' } },
  { id:'cocina-pasta-al-dente', track:'cocina', cat:"🍚 Arroces y pastas", icon:"🍝",
    title:"Pasta al dente", sub:"Y la salsa que se le pega",
    steps:["Agua abundante, sal como el mar y hervor fuerte.", "Prueba 2 minutos antes del tiempo del paquete.", "Termina la pasta en la salsa con un poco de su agua."],
    errors:["Aceite en el agua: la salsa resbala y no se adhiere."],
    tip:"Nunca enjuagues la pasta cocida.",
    video:{ youtube:"N9d-3UH4Avc", canal:"Rocio Cocina en Casa", url:'https://www.youtube.com/watch?v=N9d-3UH4Avc' } },
  { id:'cocina-el-agua-de-la-pasta', track:'cocina', cat:"🍚 Arroces y pastas", icon:"💧",
    title:"El agua de la pasta", sub:"Oro líquido para tus salsas",
    steps:["Reserva una taza antes de escurrir.", "Su almidón liga la salsa y la hace brillar.", "Añade de a chorritos hasta que nape."],
    errors:["Escurrir todo y luego querer «arreglar» una salsa seca."],
    tip:"Sirve la pasta en platos tibios: se enfría menos.",
    video:{ youtube:"ND8UFhDn8IQ", canal:"Valen de Viaje", url:'https://www.youtube.com/watch?v=ND8UFhDn8IQ' } },
  { id:'cocina-risotto-cremoso', track:'cocina', cat:"🍚 Arroces y pastas", icon:"🍄",
    title:"Risotto cremoso", sub:"Sin crema, solo técnica",
    steps:["Sofríe cebolla, nacara el arroz y desglasa con vino.", "Caldo caliente de a cucharón, removiendo y esperando que absorba.", "Mantequilla y parmesano fuera del fuego: mantecare."],
    errors:["Caldo frío o todo de golpe: queda como sopa de arroz."],
    tip:"Debe fluir como lava lenta en el plato.",
    video:{ youtube:"fQnIsMBH9Y8", canal:"Recetas con Nia", url:'https://www.youtube.com/watch?v=fQnIsMBH9Y8' } },
  { id:'cocina-quinoa-sin-amargar', track:'cocina', cat:"🍚 Arroces y pastas", icon:"🌾",
    title:"Quinoa sin amargar", sub:"Suelta y con sabor",
    steps:["Enjuaga bien: la saponina amarga.", "1 taza de quinoa por 1½ de agua, 15 minutos tapada.", "Reposa 5 minutos y esponja con tenedor."],
    errors:["No enjuagarla: sabe a jabón."],
    tip:"Tuéstala 2 minutos en seco para sabor a nuez.",
    video:{ youtube:"voxrgmlagJc", canal:"Cecilia Tupac", url:'https://www.youtube.com/watch?v=voxrgmlagJc' } },
  { id:'cocina-fideos-salteados', track:'cocina', cat:"🍚 Arroces y pastas", icon:"🍜",
    title:"Fideos salteados", sub:"Como de restaurante asiático",
    steps:["Todo picado y la salsa mezclada antes de encender.", "Fideos apenas cocidos: terminan en el wok.", "Fuego máximo, tandas pequeñas y movimiento constante."],
    errors:["Fideos recocidos: se rompen y se pegan."],
    tip:"Unas gotas de aceite de ajonjolí al final perfuman todo.",
    video:{ youtube:"sHxWlb5whvw", canal:"Asopaipas. Recetas de Cocina Casera", url:'https://www.youtube.com/watch?v=sHxWlb5whvw' } },
  { id:'cocina-blanquear-verduras', track:'cocina', cat:"🥦 Verduras", icon:"🥦",
    title:"Blanquear verduras", sub:"Color vivo y textura firme",
    steps:["Agua hirviendo con sal, verduras 1-3 minutos según grosor.", "Pasa directo a agua con hielo para frenar la cocción.", "Escurre bien antes de saltear o servir."],
    errors:["Dejarlas en el agua caliente «un ratito más»: se apagan de color."],
    tip:"Perfecto para adelantar verduras de la semana.",
    video:{ youtube:"Lo6_n3s65Vs", canal:"PeruanaCocina", url:'https://www.youtube.com/watch?v=Lo6_n3s65Vs' } },
  { id:'cocina-verduras-asadas', track:'cocina', cat:"🥦 Verduras", icon:"🥕",
    title:"Verduras asadas", sub:"Dulces y doradas al horno",
    steps:["Trozos parejos, aceite, sal y espacio entre ellos.", "Horno fuerte 200-220 °C, sin amontonar la charola.", "Voltea una sola vez, cuando ya doraron por abajo."],
    errors:["Charola llena: se cuecen al vapor y no doran."],
    tip:"Especias al final si son delicadas, para que no se quemen.",
    video:{ youtube:"1Oci0-2e3qQ", canal:"El invitado de invierno", url:'https://www.youtube.com/watch?v=1Oci0-2e3qQ' } },
  { id:'cocina-pure-de-papa-sedoso', track:'cocina', cat:"🥦 Verduras", icon:"🥔",
    title:"Puré de papa sedoso", sub:"Sin grumos ni pegamento",
    steps:["Papas en trozos parejos, agua fría con sal, hasta que cedan.", "Escurre y deja evaporar el vapor un minuto.", "Machaca en caliente con mantequilla y leche tibia."],
    errors:["Licuadora o batidora: el almidón se vuelve pegamento."],
    tip:"Leche fría enfría el puré y lo apelmaza.",
    video:{ youtube:"rAOihjB1oGA", canal:"The Frugal Chef", url:'https://www.youtube.com/watch?v=rAOihjB1oGA' } },
  { id:'cocina-ensalada-crujiente', track:'cocina', cat:"🥦 Verduras", icon:"🥗",
    title:"Ensalada crujiente", sub:"Hojas vivas hasta el último bocado",
    steps:["Lava y seca muy bien las hojas: el aderezo se pega mejor.", "Adereza justo antes de servir, con las manos o pinzas.", "Contraste: algo crujiente, algo cremoso, algo ácido."],
    errors:["Aderezar con tiempo: las hojas se marchitan."],
    tip:"Enfría el bol 10 minutos y la ensalada se siente de restaurante.",
    video:{ youtube:"yKUv4pFgMsI", canal:"Mexican Kitchen", url:'https://www.youtube.com/watch?v=yKUv4pFgMsI' } },
  { id:'cocina-encurtido-rapido', track:'cocina', cat:"🥦 Verduras", icon:"🥒",
    title:"Encurtido rápido", sub:"Cebolla y pepino en 30 minutos",
    steps:["Vinagre, agua, azúcar y sal a partes que te gusten; calienta hasta disolver.", "Vierte sobre la verdura en láminas finas.", "En 30 minutos está listo; en frío dura semanas."],
    errors:["Láminas gruesas que nunca se encurten del centro."],
    tip:"Unas semillas de mostaza o pimienta le dan carácter.",
    video:{ youtube:"b7dYZs17TUk", canal:"Poesía De Fogón", url:'https://www.youtube.com/watch?v=b7dYZs17TUk' } },
  { id:'cocina-pescado-a-la-plancha', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🐟",
    title:"Pescado a la plancha", sub:"Piel crujiente, carne jugosa",
    steps:["Pescado muy seco por fuera y sal justo antes.", "Plancha caliente, lado de la piel primero, sin mover.", "Cuando la piel se despegue sola, voltea 30 segundos y sirve."],
    errors:["Moverlo antes de tiempo: la piel se queda en la plancha."],
    tip:"Presiona suave 10 segundos al ponerlo para que no se encoja.",
    video:{ youtube:"eB0HdJl1Dgw", canal:"Vicente y Laura Vlogs", url:'https://www.youtube.com/watch?v=eB0HdJl1Dgw' } },
  { id:'cocina-albondigas-tiernas', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🍖",
    title:"Albóndigas tiernas", sub:"Que no queden como pelotas de golf",
    steps:["Mezcla la carne con pan remojado en leche (panade).", "Mezcla solo hasta unir, con manos frías.", "Forma sin apretar y sella o cuece en la salsa."],
    errors:["Amasar la carne como masa de pan: quedan duras."],
    tip:"Un cubito de hielo en la mezcla ayuda a la jugosidad.",
    video:{ youtube:"jWry0tinqHM", canal:"La Empana Light de Bego (videos)", url:'https://www.youtube.com/watch?v=jWry0tinqHM' } },
  { id:'cocina-marinadas-que-funcionan', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🥩",
    title:"Marinadas que funcionan", sub:"Ácido, sal, grasa y tiempo",
    steps:["Sal o salsa de soya para sazonar por dentro.", "Ácido (limón, vinagre, yogur) con medida: demasiado «cocina» la superficie.", "30 minutos a 12 horas según el corte; seca antes de sellar."],
    errors:["Marinar pescado horas en limón: se hace ceviche sin querer."],
    tip:"Nunca reutilices la marinada cruda como salsa sin hervirla.",
    video:{ youtube:"5GgyVH4BEzw", canal:"Dos Gatitos Gorditos", url:'https://www.youtube.com/watch?v=5GgyVH4BEzw' } },
  { id:'cocina-punto-de-la-carne', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🌡️",
    title:"Punto de la carne", sub:"Sin adivinar: tacto y reposo",
    steps:["Toca tu palma: suave = cruda, firme = bien cocida; compara con la carne.", "Retira 3-5 grados antes: el calor residual sigue cocinando.", "Reposa siempre, tapada sin apretar."],
    errors:["Cortar apenas sale para «ver el punto»: pierdes los jugos."],
    tip:"Un termómetro de cocina cuesta poco y acierta siempre.",
    video:{ youtube:"7752H7cbl2c", canal:"Acocinath", url:'https://www.youtube.com/watch?v=7752H7cbl2c' } },
  { id:'cocina-deshebrar-carne', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🍗",
    title:"Deshebrar carne", sub:"Para tacos, tinga y rellenos",
    steps:["Cocción lenta y húmeda hasta que ceda con tenedor.", "Deshebra en caliente, siguiendo la fibra.", "Mezcla con un poco de su caldo para que no se seque."],
    errors:["Hervir fuerte: la carne se aprieta y queda correosa."],
    tip:"Dos tenedores y paciencia: sale en hebras perfectas.",
    video:{ youtube:"MzbslR--vzU", canal:"Recetas y Más TV", url:'https://www.youtube.com/watch?v=MzbslR--vzU' } },
  { id:'cocina-camarones-en-su-punto', track:'cocina', cat:"🥩 Carnes y pescados", icon:"🦐",
    title:"Camarones en su punto", sub:"Rosados y en forma de C",
    steps:["Sartén caliente, una capa, 1-2 minutos por lado.", "Están cuando forman C; si forman O, se pasaron.", "Sal y ajo al final para que no se quemen."],
    errors:["Cocinarlos «por seguridad» 5 minutos: quedan de goma."],
    tip:"Sécalos bien o se cuecen en su agua.",
    video:{ youtube:"6Q5pzzBkI7Y", canal:"Deck & Dish", url:'https://www.youtube.com/watch?v=6Q5pzzBkI7Y' } },
  { id:'cocina-galletas-perfectas', track:'reposteria', cat:"🍰 Repostería", icon:"🍪",
    title:"Galletas perfectas", sub:"Bordes dorados, centro suave",
    steps:["Mantequilla a temperatura ambiente, no derretida.", "Enfría la masa 30 minutos: se expanden menos.", "Saca cuando el centro aún se vea suave; termina fuera del horno."],
    errors:["Hornear hasta que se vean «listas»: ya se pasaron."],
    tip:"Una pizca de sal encima realza el chocolate.",
    video:{ youtube:"-wqzSzEQMnM", canal:"Cuk-it!", url:'https://www.youtube.com/watch?v=-wqzSzEQMnM' } },
  { id:'cocina-merengue-estable', track:'reposteria', cat:"🍰 Repostería", icon:"🍥",
    title:"Merengue estable", sub:"Brillante y que no llora",
    steps:["Claras a temperatura ambiente, bol sin grasa.", "Azúcar de a poco, cuando ya espumaron.", "Bate hasta picos firmes y brillantes, sin pasarte."],
    errors:["Azúcar toda de golpe: no monta igual."],
    tip:"Una cucharadita de maicena ayuda en días húmedos.",
    video:{ youtube:"bYV7Bxbj9b0", canal:"Enpasapalos Educa", url:'https://www.youtube.com/watch?v=bYV7Bxbj9b0' } },
  { id:'cocina-glaseado-de-queso-crema', track:'reposteria', cat:"🍰 Repostería", icon:"🧁",
    title:"Glaseado de queso crema", sub:"Firme para decorar",
    steps:["Queso crema y mantequilla a temperatura ambiente.", "Azúcar glass tamizada, de a poco.", "Si queda suave, 20 minutos de frío lo firman."],
    errors:["Batir de más: se aguada."],
    tip:"Unas gotas de limón equilibran lo dulce.",
    video:{ youtube:"s_nn01THMIo", canal:"ladulcepedia", url:'https://www.youtube.com/watch?v=s_nn01THMIo' } },
  { id:'cocina-levaduras-sin-confusion', track:'reposteria', cat:"🍰 Repostería", icon:"🍞",
    title:"Levaduras sin confusión", sub:"Seca, fresca e instantánea",
    steps:["La instantánea va directo a la harina.", "La seca activa se despierta en agua tibia con azúcar.", "7 g de seca ≈ 21 g de fresca para 500 g de harina."],
    errors:["Agua caliente para «despertarla rápido»: la matas."],
    tip:"Si no espuma en 10 minutos, esa levadura ya no sirve.",
    video:{ youtube:"XzY8h7mcpP4", canal:"Naturalmente Adri", url:'https://www.youtube.com/watch?v=XzY8h7mcpP4' } },
  { id:'cocina-mayonesa-casera', track:'cocina', cat:"🥘 Salsas y fondos", icon:"🥄",
    title:"Mayonesa casera", sub:"Emulsión que no se corta",
    steps:["Yema, mostaza, limón y sal en un bol estable.", "Aceite en hilo finísimo al principio, batiendo sin parar.", "Cuando espese, el aceite puede ir más rápido."],
    errors:["Aceite de golpe al inicio: se corta seguro."],
    tip:"Si se corta, empieza con otra yema y añade la cortada de a poco.",
    video:{ youtube:"oPErBJLFKlQ", canal:"Felix Bernal", url:'https://www.youtube.com/watch?v=oPErBJLFKlQ' } },
  { id:'cocina-pesto-verde-vivo', track:'cocina', cat:"🥘 Salsas y fondos", icon:"🌿",
    title:"Pesto verde vivo", sub:"Sin que se oxide ni amargue",
    steps:["Albahaca seca, ajo, piñones o nuez, parmesano y aceite.", "Pulsa corto: el calor de la licuadora lo oscurece.", "Cubre con una capa de aceite para guardarlo."],
    errors:["Licuar hasta calentar: queda marrón y amargo."],
    tip:"Blanquear la albahaca 5 segundos fija el verde.",
    video:{ youtube:"h9gStGl2w60", canal:"Alfabona", url:'https://www.youtube.com/watch?v=h9gStGl2w60' } },
  { id:'cocina-salsa-de-tomate-base', track:'cocina', cat:"🥘 Salsas y fondos", icon:"🍅",
    title:"Salsa de tomate base", sub:"La madre de mil platos",
    steps:["Ajo en aceite tibio, tomate triturado y sal.", "Fuego bajo 20-30 minutos hasta que el aceite asome.", "Albahaca y un toque de azúcar si el tomate está ácido."],
    errors:["Fuego fuerte y prisa: sabe a lata."],
    tip:"Congela en porciones: cena resuelta cualquier día.",
    video:{ youtube:"O8UseKuOhAM", canal:"Javi entre fogones", url:'https://www.youtube.com/watch?v=O8UseKuOhAM' } }
];
function tutorialDone() {
  const d = State.extras.tutorialsDone;
  return (d && typeof d === 'object') ? d : {};
}
function tutorialAchievements(done, doneCount, total) {
  const trackDone = id => TUTORIALS.filter(t => t.track === id).every(t => done[t.id]);
  const badges = [
    ['🌱 Primer paso', doneCount >= 1],
    ['🔥 En racha (5)', doneCount >= 5],
    ['📱 Domina la app', trackDone('app')],
    ['🍳 Manos a la obra (9 técnicas)', TUTORIALS.filter(t => t.track !== 'app' && done[t.id]).length >= 9],
    ['🏆 Foquita chef', doneCount === total]
  ];
  const next3 = TUTORIALS.filter(t => !done[t.id]).slice(0, 3);
  return '<div class="tutorial-achievements" aria-label="Logros">' +
    badges.map(([l, ok]) => '<span class="badge' + (ok ? ' badge-done' : ' badge-locked') + '">' +
      (ok ? '' : '🔒 ') + l + '</span>').join('') + '</div>' +
    (next3.length
      ? '<p class="tutorial-route"><strong>🧭 Ruta de la foquita:</strong> ' +
        next3.map(t => esc(t.title)).join(' → ') + '</p>'
      : '<p class="tutorial-route"><strong>🧭 Ruta completada.</strong> Ahora a inventar tus propias técnicas.</p>');
}
function tutorialMeta(t) {
  const mins = t.track === 'app' ? 2 : 5;
  return { mins, level: t.track === 'app' ? 'Guía' : 'Técnica' };
}
function viewTutorials() {
  const done = tutorialDone();
  const total = TUTORIALS.length;
  const doneCount = TUTORIALS.filter(t => done[t.id]).length;
  const nextPending = TUTORIALS.find(t => !done[t.id]);
  const q = normalizeText(State.tutSearch || '');
  const visible = t => {
    if (State.tutTrack !== 'all' && t.track !== State.tutTrack) return false;
    if (State.tutFilter === 'pending' && done[t.id]) return false;
    if (State.tutFilter === 'done' && !done[t.id]) return false;
    if (State.tutFilter === 'video' && !t.video) return false;
    if (q && !normalizeText(t.title + ' ' + t.sub + ' ' + t.cat).includes(q)) return false;
    return true;
  };
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">Aprende a tu ritmo</span><h1 class="page-title">Tutoriales</h1></div></div>';
  h += '<section class="card pad tutorial-hero">' +
    '<div class="tutorial-hero-seal">' + Mascot.svg() + '</div>' +
    '<div class="grow"><h2>¡Hola! Soy tu foquita ayudante 🦭</h2>' +
    '<p>Te acompaño a usar la app y a aprender técnicas de cocina, paso a paso y sin prisa. ' +
    'Marca cada tutorial como completado y mira cómo avanzas.</p>' +
    '<div class="tutorial-progress" role="progressbar" aria-valuenow="' + doneCount + '" aria-valuemax="' + total + '">' +
    '<span style="width:' + (total ? Math.round(doneCount * 100 / total) : 0) + '%"></span></div>' +
    '<p class="tutorial-progress-label">' + doneCount + ' de ' + total + ' tutoriales completados' +
    (doneCount === total && total ? ' · ¡Lo lograste todo! 🎉' : '') + '</p>' +
    '<p class="tutorial-hero-actions">' +
    '<button type="button" class="btn btn-primary" data-action="start-tour">▶ Tutorial guiado de la app</button>' +
    (nextPending
      ? '<button type="button" class="btn btn-soft" data-action="tutorial-continue" data-id="' +
        esc(nextPending.id) + '">' + (doneCount ? 'Seguir donde ibas: ' : 'Empezar: ') + esc(nextPending.title) + '</button>'
      : '') +
    '</p>' + tutorialAchievements(done, doneCount, total) + '</div></section>';
  h += '<div class="tutorial-controls">' +
    '<div class="search-box">' + Icons.search +
    '<input type="search" id="tutSearch" placeholder="Buscar un tutorial… (ej. cebolla, nube, amasado)" value="' +
    esc(State.tutSearch || '') + '" aria-label="Buscar tutoriales" autocomplete="off"></div>' +
    '<div class="chip-row" role="group" aria-label="Pista">' +
    [['all','Todos'],['app','📱 Usa la app'],['cocina','🍳 Cocina'],['reposteria','🧁 Repostería']].map(([v,l]) =>
      '<button type="button" class="chip' + (State.tutTrack === v ? ' active' : '') +
      '" data-action="tut-track" data-track="' + v + '">' + l + '</button>').join('') + '</div>' +
    '<div class="chip-row" role="group" aria-label="Filtro">' +
    [['all','Todos'],['pending','Pendientes'],['done','Completados'],['video','Con video']].map(([v,l]) =>
      '<button type="button" class="chip' + (State.tutFilter === v ? ' active' : '') +
      '" data-action="tut-filter" data-filter="' + v + '">' + l + '</button>').join('') + '</div></div>';
  let anyVisible = false;
  for (const track of TUTORIAL_TRACKS) {
    const items = TUTORIALS.filter(t => t.track === track.id && visible(t));
    if (!items.length) continue;
    anyVisible = true;
    const trackAll = TUTORIALS.filter(t => t.track === track.id);
    const trackDone = trackAll.filter(t => done[t.id]).length;
    h += '<section class="section"><div class="section-head"><h2>' + track.icon + ' ' + esc(track.title) + '</h2>' +
      '<span class="tutorial-track-count">' + trackDone + '/' + trackAll.length + '</span></div>' +
      '<p style="color:var(--text-3);margin:-6px 0 10px">' + esc(track.sub) + '</p>' +
      '<div class="tutorial-progress small"><span style="width:' +
      Math.round(trackDone * 100 / trackAll.length) + '%"></span></div>';
    let lastCat = '';
    for (const t of items) {
      if (t.cat !== lastCat) { h += '<h3 class="tutorial-cat">' + esc(t.cat) + '</h3>'; lastCat = t.cat; }
      const isDone = !!done[t.id];
      const meta = tutorialMeta(t);
      h += '<details class="card pad tutorial' + (isDone ? ' is-done' : '') + '" id="tut-' + esc(t.id) +
        '" style="margin-bottom:14px">' +
        '<summary>' +
        (t.video
          ? '<span class="tutorial-thumb"><img src="https://i.ytimg.com/vi/' + esc(t.video.youtube) +
            '/hqdefault.jpg" alt="" loading="lazy"><span class="tutorial-thumb-play">▶</span></span>'
          : '<span class="tutorial-icon">' + t.icon + '</span>') +
        '<span class="grow"><strong>' + esc(t.title) + '</strong>' +
        '<span class="tutorial-sub">' + esc(t.sub) + '</span>' +
        '<span class="tutorial-badges"><span class="badge">' + meta.level + '</span>' +
        '<span class="badge">⏱ ' + meta.mins + ' min</span>' +
        (t.video ? '<span class="badge">🎬 Video</span>' : '') +
        (isDone ? '<span class="badge badge-done">✅ Completado</span>' : '') +
        '</span></span><span class="tutorial-chevron" aria-hidden="true">▾</span></summary>';
      if (t.video) {
        h += '<div class="tutorial-video" data-yt="' + esc(t.video.youtube) + '">' +
          '<button type="button" class="tutorial-play" data-action="tutorial-video" data-yt="' + esc(t.video.youtube) +
          '" aria-label="Ver video: ' + esc(t.title) + '">' +
          '<img src="https://i.ytimg.com/vi/' + esc(t.video.youtube) + '/hqdefault.jpg" alt="" loading="lazy">' +
          '<span class="tutorial-play-btn">▶</span></button></div>' +
          '<p class="tutorial-credits">🎬 Video: <strong>' + esc(t.video.canal) + '</strong> · ' +
          '<a href="' + esc(t.video.url) + '" target="_blank" rel="noopener">Ver en YouTube</a></p>';
      }
      h += '<ol class="tutorial-steps">' + t.steps.map(st => '<li>' + esc(st) + '</li>').join('') + '</ol>';
      if (t.errors && t.errors.length)
        h += '<div class="tutorial-errors"><strong>⚠️ Errores comunes</strong><ul>' +
          t.errors.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>';
      if (t.tip)
        h += '<p class="tutorial-tip">🦭 <strong>Consejo de la foquita:</strong> ' + esc(t.tip) + '</p>';
      const idx = TUTORIALS.indexOf(t);
      const nextT = TUTORIALS.slice(idx + 1).find(x => !done[x.id]);
      h += '<p class="tutorial-practice">🎯 <strong>Para practicar:</strong> ' +
        (t.track === 'app'
          ? 'hazlo ahora mismo en la app, con una receta tuya, y luego márcalo completado.'
          : 'pruébalo hoy en algo sencillo y anota cómo salió en tu Diario.') + '</p>';
      h += '<div class="tutorial-detail-actions">' +
        '<button type="button" class="btn ' + (isDone ? 'btn-soft' : 'btn-primary') + ' btn-small" ' +
        'data-action="tutorial-done" data-id="' + esc(t.id) + '">' +
        (isDone ? 'Marcar como no completado' : '✅ Marcar como completado') + '</button>' +
        (nextT ? '<button type="button" class="btn btn-soft btn-small" data-action="tutorial-continue" data-id="' +
          esc(nextT.id) + '">Siguiente: ' + esc(nextT.title) + ' →</button>' : '') +
        '</div>';
      h += '</details>';
    }
    h += '</section>';
  }
  if (!anyVisible)
    h += emptyState('🦭', 'Nada por aquí',
      (State.tutTrack === 'app' && State.tutFilter === 'video'
        ? 'Las guías de la app no usan video: se aprenden con el tutorial guiado. Prueba «Con video» en Aprende a cocinar.'
        : 'Ningún tutorial coincide con tu búsqueda o filtro. Prueba con otra palabra o quita los filtros.'),
      '<button type="button" class="btn btn-primary" data-action="tut-clear">Ver todos</button>');
  h += '<p style="text-align:center;color:var(--text-3);margin:26px 0 6px;font-weight:650">' +
    esc(AI_CREDIT) + ' · Mi Recetario v' + CONFIG.APP_VERSION + '</p></div>';
  return h;
}
function stopTutorialVideo(card) {
  const box = card.querySelector('.tutorial-video');
  if (!box) return;
  const iframe = box.querySelector('iframe');
  if (!iframe) return;
  const yt = box.dataset.yt;
  const title = (card.querySelector('summary strong') || {}).textContent || 'tutorial';
  box.innerHTML = '<button type="button" class="tutorial-play" data-action="tutorial-video" data-yt="' +
    esc(yt) + '" aria-label="Ver video: ' + esc(title) + '">' +
    '<img src="https://i.ytimg.com/vi/' + esc(yt) + '/hqdefault.jpg" alt="" loading="lazy">' +
    '<span class="tutorial-play-btn">▶</span></button>';
}
function bindTutorials() {
  document.querySelectorAll('.tutorial').forEach(card => {
    card.addEventListener('toggle', () => {
      if (card.open) {
        document.querySelectorAll('.tutorial[open]').forEach(other => {
          if (other !== card) other.open = false;
        });
        if (typeof Mascot !== 'undefined')
          Mascot.react('happy', 'Buena elección 🎓 Léelo con calma y márcalo al terminar.', '🎓');
      } else {
        stopTutorialVideo(card);
      }
    });
  });
  const input = byId('tutSearch');
  if (!input) return;
  input.addEventListener('input', () => {
    State.tutSearch = input.value;
    const pos = input.selectionStart;
    render();
    const again = byId('tutSearch');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  });
}

/* ================= Foquita ayudante animada ================= */
const MASCOT_TIPS = [
  '¿Sin ideas? En el inicio, «Sorpréndeme» elige una receta por ti 🎲',
  'En Recetas escribe los ingredientes que tienes y te digo qué puedes cocinar 🧺',
  'Al cocinar, los pasos con tiempo traen su propio temporizador ⏲️',
  'La compra se ordena por pasillo para que no des vueltas en la tienda 🛒',
  'Exporta un respaldo de vez en cuando: tus recetas viven en tu dispositivo 💾',
  'Activa la voz en Ajustes y di «siguiente» con las manos llenas de harina 🎤',
  'Claras a punto de nieve: bol sin grasa y picos firmes 🥚',
  'La sal de la salsa se ajusta al final, cuando ya redujo 🍯'
];
const MASCOT_CONTEXT = {
  home: 'Este es tu inicio: destacada, recientes y «Sorpréndeme» si no sabes qué cocinar 🏠',
  recipes: 'Aquí viven tus recetas. Escribe los ingredientes que tienes y te sugiero algo 🧺',
  shopping: 'Tu compra, ordenada por pasillo. Tacha al meter cada cosa al carrito 🛒',
  planner: 'Planea la semana y genera la compra de una vez 📅',
  journal: 'Tu diario de cocina: anota cómo salió cada intento 📓',
  settings: 'Aquí me configuras a mí también: puedo vivir en la navegación o esconderme ⚙️',
  tutorials: 'Mi rincón favorito 🎓 Marca cada tutorial al terminarlo y mira tu progreso.'
};
const Mascot = {
  tipIndex: 0, bubbleOpen: false, greeted: false, idleTimer: null,
  svg() {
    return '<svg viewBox="0 0 120 120" class="mascot-svg" aria-hidden="true">' +
      '<path class="mascot-tail" d="M88 96 q20 -2 24 -20 q2 16 -6 24 q10 0 12 -12 q4 18 -12 24 q-12 4 -20 -4 z" fill="#9aa7ad" stroke="#5b4a3f" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M34 104 q-4 -34 22 -44 q30 -10 44 12 q10 16 2 32 z" fill="#b9c2c6" stroke="#5b4a3f" stroke-width="2.4"/>' +
      '<path d="M40 72 q22 10 44 2 l4 14 q-26 10 -50 -2 z" fill="#fff" stroke="#5b4a3f" stroke-width="2.2"/>' +
      '<circle cx="54" cy="46" r="27" fill="#c3ccd0" stroke="#5b4a3f" stroke-width="2.4"/>' +
      '<circle cx="70" cy="52" r="1.8" fill="#8d9aa0"/><circle cx="76" cy="58" r="1.8" fill="#8d9aa0"/><circle cx="66" cy="60" r="1.5" fill="#8d9aa0"/>' +
      '<g class="mascot-eyes"><circle cx="46" cy="44" r="3.4" fill="#33302b"/><circle cx="64" cy="44" r="3.4" fill="#33302b"/>' +
      '<circle cx="47.3" cy="42.7" r="1.1" fill="#fff"/><circle cx="65.3" cy="42.7" r="1.1" fill="#fff"/></g>' +
      '<ellipse cx="55" cy="52" rx="4.6" ry="3.4" fill="#4a3d34"/>' +
      '<path d="M55 55 q0 4 -5 4 M55 55 q0 4 5 4" stroke="#4a3d34" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M38 52 l-11 -2 M38 56 l-11 2 M72 52 l11 -2 M72 56 l11 2" stroke="#8d7a68" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="36" cy="58" r="4.6" fill="#f2b8c6" opacity=".85"/><circle cx="74" cy="58" r="4.6" fill="#f2b8c6" opacity=".85"/>' +
      '<path d="M34 28 q-4 -16 10 -18 q2 -8 12 -8 q10 0 12 8 q14 2 10 18 q-22 -6 -44 0 z" fill="#fff" stroke="#5b4a3f" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M44 18 q12 6 24 0" stroke="#5b4a3f" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path class="mascot-flipper-l" d="M36 78 q-16 2 -18 16 q10 8 22 0 z" fill="#a7b4ba" stroke="#5b4a3f" stroke-width="2.2"/>' +
      '<g class="mascot-whisk"><rect x="10" y="44" width="8" height="20" rx="4" fill="#d9a066" stroke="#5b4a3f" stroke-width="2.2" transform="rotate(28 14 54)"/>' +
      '<path d="M19 62 C8 72 10 90 24 96 C38 90 40 72 29 62" fill="none" stroke="#5b4a3f" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M21 62 C16 74 18 88 24 96 M27 62 C32 74 30 88 24 96 M24 62 L24 96" fill="none" stroke="#5b4a3f" stroke-width="2.2" stroke-linecap="round"/></g>' +
      '<path d="M14 92 h52 q-2 18 -26 18 q-24 0 -26 -18 z" fill="#f0a8a0" stroke="#5b4a3f" stroke-width="2.4"/>' +
      '<ellipse cx="40" cy="92" rx="26" ry="5" fill="#fdf3e3" stroke="#5b4a3f" stroke-width="2"/>' +
      '<path d="M40 99 c-2.2 -3.4 -8 -3 -8 1.2 c0 3.4 4.4 5.6 8 8.4 c3.6 -2.8 8 -5 8 -8.4 c0 -4.2 -5.8 -4.6 -8 -1.2z" fill="#c96f5a"/>' +
      '<path class="mascot-flipper-r" d="M84 80 q16 4 14 18 q-12 6 -22 -4 z" fill="#a7b4ba" stroke="#5b4a3f" stroke-width="2.2"/>' +
      '</svg>';
  },
  ensure() {
    let el = byId('mascot');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mascot'; el.className = 'mascot'; el.hidden = true;
      el.innerHTML = '<div class="mascot-bubble" id="mascotBubble" hidden></div>' +
        '<span class="mascot-zzz" aria-hidden="true">Zzz</span>' +
        '<span class="mascot-hearts" id="mascotHearts" aria-hidden="true"></span>' +
        '<button type="button" class="mascot-btn" data-action="mascot" ' +
        'aria-label="Foquita ayudante: consejos y tutoriales. Puedes arrastrarla.">' + this.svg() + '</button>';
      document.body.appendChild(el);
      this.bindDrag(el);
      this.armIdle();
      ['pointerdown','keydown'].forEach(ev =>
        document.addEventListener(ev, () => this.wake(), { passive: true }));
    }
    return el;
  },
  sync() {
    const el = this.ensure();
    el.hidden = State.extras.mascot === false;
    if (!el.hidden && !this.greeted) {
      this.greeted = true;
      setTimeout(() => {
        if (State.extras.mascot !== false && !this.bubbleOpen) {
          this.tap('¡Hola! Soy tu foquita ayudante 🦭 Tócame cuando quieras un consejo, ' +
            'o arrástrame a tu rincón favorito.');
          setTimeout(() => this.hideBubble(), 9000);
        }
      }, 1400);
    }
  },
  armIdle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      const el = byId('mascot');
      if (el && !this.bubbleOpen) el.classList.add('sleeping');
    }, 90000);
  },
  wake() {
    const el = byId('mascot');
    if (el) el.classList.remove('sleeping');
    this.armIdle();
  },
  lastReact: 0,
  react(mood, msg, burst, force) {
    if (State.extras.mascot === false) return;
    const now = Date.now();
    if (!force && now - this.lastReact < 7000) return;
    this.lastReact = now;
    const el = this.ensure();
    el.hidden = false;
    this.wake();
    el.classList.remove('mood-happy','mood-wow','mood-love','mood-think','celebrating');
    void el.offsetWidth;
    el.classList.add('mood-' + (mood || 'happy'), 'celebrating');
    const hearts = byId('mascotHearts');
    if (hearts) hearts.innerHTML = (burst || '💛').split('').map(c => '<span>' + c + '</span>').join('');
    if (msg) {
      const b = byId('mascotBubble');
      if (b) {
        this.bubbleOpen = true;
        b.hidden = false;
        b.innerHTML = '<p id="mascotTip">' + esc(msg) + '</p>' +
          '<div class="mascot-actions">' +
          '<button type="button" class="btn btn-primary btn-small" data-action="mascot-tutorials">🎓 Tutoriales</button>' +
          '<button type="button" class="btn btn-ghost btn-small" data-action="mascot">Cerrar</button>' +
          '<button type="button" class="mascot-close" data-action="mascot" aria-label="Cerrar consejo">×</button></div>';
        clearTimeout(this._bubbleTimer);
        this._bubbleTimer = setTimeout(() => this.hideBubble(), 6500);
      }
    }
    setTimeout(() => {
      el.classList.remove('celebrating');
      if (hearts) hearts.innerHTML = '';
    }, 1800);
  },
  reactFor(action, el) {
    const R = {
      'cook': ['wow','¡A cocinar! Yo te acompaño paso a paso 🍳','🍳🔥'],
      'cook-resume': ['happy','Seguimos donde íbamos, ¡tú puedes! 💪','🍳'],
      'cook-next': ['happy','¡Bien! Siguiente paso, sin prisa 🦭','⭐'],
      'cook-voice': ['wow','Te escucho: di «siguiente» cuando termines el paso 🎤','🎤'],
      'timer-start': ['think','Temporizador en marcha. Yo vigilo el reloj ⏲️','⏲️'],
      'start-detected-timer': ['think','Cronómetro puesto. Te aviso en cuanto suene ⏲️','⏲️'],
      'cook-quick-timer': ['think','Cronómetro puesto. Te aviso en cuanto suene ⏲️','⏲️'],
      'tutorial-video': ['wow','¡Buena elección! Mira la técnica y luego a practicar 🎬','🎬⭐'],
      'tutorial-continue': ['happy','Seguimos aprendiendo, paso a pasito 🎓','🎓'],
      'start-tour': ['wow','¡Sígueme! Te enseño la casa 🦭','⭐'],
      'new-recipe': ['wow','¿Nueva receta? ¡Me encanta! Cuéntamela toda 📝','📝'],
      'toggle-fav': ['love','¡A favoritas! Esa receta te quedó en el corazón 💛','💛💛'],
      'surprise': ['wow','¡Sorpresa! A ver qué nos tocó cocinar 🎲','🎲⭐'],
      'add-shopping': ['happy','A la lista de compras, sin duplicar 🛒','🛒'],
      'plan-add': ['happy','Semana organizada, mente tranquila 📅','📅'],
      'plan-to-shopping': ['happy','Compra de la semana generada 🛒','🛒⭐'],
      'export': ['love','Respaldo exportado. Tus recetas, a salvo 💾','💾💛'],
      'cloud-sync': ['happy','Sincronizando con tu nube ☁️','☁️'],
      'share-recipe': ['love','Compartir recetas es compartir cariño 💌','💌'],
      'delete-recipe': ['think','A la papelera por 30 días, por si cambias de idea 🗑️',''],
      'trash-restore': ['happy','¡Receta rescatada! 🎉','⭐'],
      'open-recipe': ['happy','Esa se ve deliciosa… ¿la cocinamos? 🍽️','🍽️']
    };
    const r = R[action];
    if (r) this.react(r[0], r[1], r[2]);
  },
  celebrate() {
    const el = this.ensure();
    if (State.extras.mascot === false) return;
    el.hidden = false;
    el.classList.remove('celebrating');
    void el.offsetWidth;
    el.classList.add('celebrating');
    const hearts = byId('mascotHearts');
    if (hearts) hearts.innerHTML = '<span>💛</span><span>🧡</span><span>💛</span>';
    setTimeout(() => { el.classList.remove('celebrating'); if (hearts) hearts.innerHTML = ''; }, 1800);
  },
  bindDrag(el) {
    try {
      const pos = JSON.parse(localStorage.getItem('mr_mascot_pos2') || 'null');
      if (pos && typeof pos.left === 'number') {
        el.style.left = Math.min(pos.left, innerWidth - 90) + 'px';
        el.style.top = Math.min(pos.top, innerHeight - 110) + 'px';
        el.style.bottom = 'auto';
      }
    } catch (e) { /* sin posición guardada */ }
    const btn = el.querySelector('.mascot-btn');
    let drag = null;
    btn.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY, moved: false,
        left: el.offsetLeft, top: el.offsetTop };
      btn.setPointerCapture(e.pointerId);
    });
    btn.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 8) return;
      drag.moved = true;
      el.classList.add('dragging');
      el.style.left = Math.max(4, Math.min(innerWidth - 86, drag.left + dx)) + 'px';
      el.style.top = Math.max(4, Math.min(innerHeight - 96, drag.top + dy)) + 'px';
      el.style.bottom = 'auto';
    });
    btn.addEventListener('pointerup', () => {
      if (drag && drag.moved) {
        el.classList.remove('dragging');
        try {
          localStorage.setItem('mr_mascot_pos2',
            JSON.stringify({ left: el.offsetLeft, top: el.offsetTop }));
        } catch (e) { /* almacenamiento no disponible */ }
        btn.dataset.dragged = '1';
        setTimeout(() => delete btn.dataset.dragged, 350);
      }
      drag = null;
    });
  },
  hideBubble() {
    const b = byId('mascotBubble');
    if (b) b.hidden = true;
    this.bubbleOpen = false;
  },
  tap(greeting) {
    const btn = document.querySelector('.mascot-btn');
    if (btn && btn.dataset.dragged) return;
    const b = byId('mascotBubble');
    if (!b) return;
    if (this.bubbleOpen && !greeting) { this.hideBubble(); return; }
    this.bubbleOpen = true;
    this.wake();
    b.hidden = false;
    const first = greeting || MASCOT_CONTEXT[State.view] ||
      MASCOT_TIPS[this.tipIndex % MASCOT_TIPS.length];
    b.innerHTML = '<p id="mascotTip">' + esc(first) + '</p>' +
      '<div class="mascot-actions">' +
      '<button type="button" class="btn btn-primary btn-small" data-action="mascot-tutorials">🎓 Tutoriales</button>' +
      '<button type="button" class="btn btn-soft btn-small" data-action="mascot-tip">Otro consejo</button>' +
      '<button type="button" class="btn btn-ghost btn-small" data-action="mascot-hide">Ocultar foquita</button>' +
      '<button type="button" class="mascot-close" data-action="mascot" aria-label="Cerrar consejo">×</button></div>';
  },
  tip(next) {
    if (next) this.tipIndex++;
    const t = byId('mascotTip');
    if (t) t.textContent = MASCOT_TIPS[this.tipIndex % MASCOT_TIPS.length];
  }
};

/* ================= Tutorial guiado de la app ================= */
const TOUR_STEPS = [
  { view:'home', sel:'.hero', title:'¡Hola! Soy tu foquita 🦭',
    text:'Este es tu inicio: aquí ves la receta destacada, tus recientes y accesos rápidos. Te enseño la app en un minuto.' },
  { view:'home', sel:'[data-action="new-recipe"]', title:'Crea tu primera receta',
    text:'Con este botón añades una receta con foto, ingredientes y pasos. El borrador se guarda solo.' },
  { view:'recipes', sel:'.search-box', title:'Tus recetas',
    text:'Busca sin preocuparte por los acentos y filtra por categoría o favoritas. Abajo puedes decir qué ingredientes tienes y te sugiero qué cocinar.' },
  { view:'shopping', sel:null, title:'Lista de compras',
    text:'Añade ingredientes desde cualquier receta: se suman sin duplicar y se ordenan por pasillo de la tienda.' },
  { view:'planner', sel:null, title:'Tu semana',
    text:'Planea qué cocinar cada día y genera la compra de toda la semana de una vez.' },
  { view:'settings', sel:null, title:'Ajustes a tu manera',
    text:'Color, interfaz, voz, nube opcional y la foquita se configuran aquí. También puedes mostrar Tutoriales en la navegación.' },
  { view:'tutorials', sel:'.tutorial-hero', title:'Y aquí, a aprender 🎓',
    text:'Guías de la app y técnicas de cocina con video. Marca cada tutorial como completado y mira tu progreso. ¡A cocinar!' }
];
const Tour = {
  i: 0,
  start() { this.i = 0; this.show(); },
  end() {
    const el = byId('tourOverlay');
    if (el) el.remove();
    document.querySelectorAll('.tour-highlight').forEach(n => n.classList.remove('tour-highlight'));
  },
  show() {
    const step = TOUR_STEPS[this.i];
    if (!step) { this.end(); return; }
    if (State.view !== step.view) goView(step.view);
    requestAnimationFrame(() => {
      document.querySelectorAll('.tour-highlight').forEach(n => n.classList.remove('tour-highlight'));
      let target = null;
      if (step.sel) {
        target = Array.from(document.querySelectorAll(step.sel))
          .find(n => n.offsetParent !== null) || document.querySelector(step.sel);
      }
      if (target) {
        target.classList.add('tour-highlight');
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      let el = byId('tourOverlay');
      if (!el) { el = document.createElement('div'); el.id = 'tourOverlay'; document.body.appendChild(el); }
      const last = this.i === TOUR_STEPS.length - 1;
      el.innerHTML = '<div class="tour-card" role="dialog" aria-label="Tutorial guiado">' +
        '<div class="tour-seal">' + Mascot.svg() + '</div><div class="grow">' +
        '<p class="tour-count">Paso ' + (this.i + 1) + ' de ' + TOUR_STEPS.length + '</p>' +
        '<h3>' + esc(step.title) + '</h3><p>' + esc(step.text) + '</p>' +
        '<div class="tour-actions">' +
        (this.i > 0 ? '<button type="button" class="btn btn-soft btn-small" id="tourBack">Atrás</button>' : '') +
        '<button type="button" class="btn btn-primary btn-small" id="tourNext">' +
        (last ? '¡A cocinar! 🎉' : 'Siguiente') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-small" id="tourSkip">Saltar</button>' +
        '</div></div></div>';
      byId('tourNext').addEventListener('click', () => { this.i++; this.show(); });
      const back = byId('tourBack');
      if (back) back.addEventListener('click', () => { this.i--; this.show(); });
      byId('tourSkip').addEventListener('click', () => this.end());
    });
  }
};

/* ================= Vista: ajustes ================= */
function viewSettings() {
  const theme = lsGet(CONFIG.STORAGE_KEYS.theme) || 'light';
  const rawFontScale = parseFloat(lsGet(CONFIG.STORAGE_KEYS.fontScale) || '1');
  const fontScale = Number.isFinite(rawFontScale)
    ? Math.max(0.85, Math.min(1.3, rawFontScale)) : 1;
  const sound = AudioEngine.enabled;
  const notif = lsGet(CONFIG.STORAGE_KEYS.notifications) === 'true';
  const autoRead = lsGet(CONFIG.STORAGE_KEYS.autoRead) !== 'false';
  const lastExport = lsGet(CONFIG.STORAGE_KEYS.lastExport);
  const days = lastExport ? Math.floor((Date.now() - Date.parse(lastExport)) / 86400000) : null;
  const backendLabel = State.backend === 'folder' ? 'Carpeta del dispositivo (' + FileStorage.dirName + ')'
    : State.backend === 'idb' ? 'IndexedDB en este navegador' : 'localStorage en este navegador';
  let h = '<div class="view"><div class="page-head"><div class="grow">' +
    '<span class="eyebrow">A tu manera</span><h1 class="page-title">Ajustes</h1></div></div>';
  h += '<section class="card pad" style="margin-bottom:18px"><h2 style="font-family:var(--font-display);margin:0 0 14px">Apariencia</h2>' +
    '<div class="field"><label for="userName">Tu nombre</label>' +
    '<input id="userName" class="input" type="text" maxlength="40" autocomplete="name" ' +
    'placeholder="Ej. Alex" value="' + esc(cleanUserName(State.extras.userName)) + '">' +
    '<div class="hint">Para el saludo del inicio: «' + esc(greetingText()) + '» ' +
    'Déjalo vacío para un saludo sin nombre. Se guarda en este dispositivo y en tu respaldo.</div></div>' +
    '<div class="field"><label>Tema</label><div class="seg" role="group" aria-label="Tema">' +
    [['dark', 'Oscuro'], ['light', 'Claro'], ['system', 'Sistema']].map(([v, l]) =>
      '<button type="button" data-action="set-theme" data-theme="' + v + '"' + (theme === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    '<div class="field"><label>Color de la app</label><div class="palette-row" role="group" aria-label="Color de la app">' +
    [['durazno','Durazno','#e8a2a2'],['rosa','Rosa','#c94f6d'],['menta','Menta','#527a4a'],
     ['cielo','Cielo','#3e7cb1'],['lavanda','Lavanda','#7b61a8'],['cacao','Cacao','#8a5a2b']].map(([v,l,c]) =>
      '<button type="button" class="palette-swatch' + ((State.extras.palette||'durazno') === v ? ' active' : '') +
      '" data-action="set-palette" data-palette="' + v + '" aria-label="' + l + '" title="' + l +
      '"><span style="background:' + c + '"></span>' + l + '</button>').join('') +
    '</div><div class="hint">Elige el color principal; se guarda en tu dispositivo y en tu respaldo.</div></div>' +
    '<div class="field"><label>Interfaz</label><div class="seg" role="group" aria-label="Interfaz">' +
    [['redondeada','Redondeada'],['clasica','Clásica'],['compacta','Compacta']].map(([v,l]) =>
      '<button type="button" data-action="set-ui" data-ui="' + v + '"' +
      ((State.extras.uiStyle||'redondeada') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div><div class="hint">Redondeada y suave, clásica con esquinas discretas, o compacta para ver más en pantalla.</div></div>' +
    '<div class="field"><label for="customColor">O tu propio color</label>' +
    '<div style="display:flex;gap:10px;align-items:center"><input id="customColor" type="color" value="' +
    esc(State.extras.customColor || '#b04a58') + '" style="width:56px;height:40px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2);padding:4px">' +
    (State.extras.customColor
      ? '<button type="button" class="btn btn-soft btn-small" data-action="clear-custom-color">Quitar color propio</button>'
      : '<span class="hint" style="margin:0">Toca el cuadro y elige cualquier color.</span>') +
    '</div></div>' +
    '<div class="field"><label>Tipografía</label><div class="seg" role="group" aria-label="Tipografía">' +
    [['redondeada','Redondeada'],['clasica','Clásica'],['moderna','Moderna']].map(([v,l]) =>
      '<button type="button" data-action="set-font" data-font="' + v + '"' +
      ((State.extras.fontStyle||'redondeada') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    '<div class="field"><label>Fondo</label><div class="seg" role="group" aria-label="Fondo">' +
    [['degradado','Degradado'],['liso','Liso'],['puntos','Puntos']].map(([v,l]) =>
      '<button type="button" data-action="set-bg" data-bg="' + v + '"' +
      ((State.extras.bgStyle||'degradado') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    '<div class="field"><label>Tamaño de tarjetas</label><div class="seg" role="group" aria-label="Tamaño de tarjetas">' +
    [['pequenas','Pequeñas'],['normal','Normales'],['grandes','Grandes']].map(([v,l]) =>
      '<button type="button" data-action="set-card-size" data-size="' + v + '"' +
      ((State.extras.cardSize||'normal') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    switchRow('animations', 'Animaciones', 'Movimientos suaves al cambiar de vista y tocar tarjetas', State.extras.animations !== false) +
    '<div class="field"><label>Al abrir la app, ir a</label><div class="seg" role="group" aria-label="Vista inicial">' +
    [['home','Inicio'],['recipes','Recetas'],['planner','Plan'],['shopping','Compras']].map(([v,l]) =>
      '<button type="button" data-action="set-start-view" data-view="' + v + '"' +
      ((State.extras.startView||'home') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    '<div class="field"><label>Foto de las tarjetas</label><div class="seg" role="group" aria-label="Foto de las tarjetas">' +
    [['ancha','Ancha'],['cuadrada','Cuadrada'],['alta','Alta']].map(([v,l]) =>
      '<button type="button" data-action="set-photo-shape" data-shape="' + v + '"' +
      ((State.extras.photoShape||'ancha') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    '<div class="field"><label>Texto al cocinar</label><div class="seg" role="group" aria-label="Texto al cocinar">' +
    [['normal','Normal'],['grande','Grande'],['enorme','Enorme']].map(([v,l]) =>
      '<button type="button" data-action="set-cook-text" data-size="' + v + '"' +
      ((State.extras.cookText||'normal') === v ? ' class="active"' : '') + '>' + l + '</button>').join('') +
    '</div></div>' +
    switchRow('shadows', 'Sombras', 'Profundidad suave en tarjetas y botones', State.extras.shadows !== false) +
    switchRow('tutorials-nav', 'Tutoriales en la navegación', 'Muestra Tutoriales junto a Inicio, Recetas, Compras y Semana. Apagado por defecto: también está en Herramientas.', State.extras.showTutorialsNav === true) +
    switchRow('mascot', 'Foquita ayudante', 'Tu amiga animada en la esquina, con consejos y acceso a los tutoriales', State.extras.mascot !== false) +
    '<div class="field" style="margin-top:14px"><label>Secciones del inicio</label>' +
    [['hero','Receta destacada'],['stats','Estadísticas'],['recent','Recientes'],
     ['favs','Favoritas'],['fast','Rápidas'],['tools','Herramientas']].map(([k,l]) =>
      switchRow('home-' + k, l, '', (State.extras.homeSections || {})[k] !== false)).join('') +
    '</div>' +
    '<div class="field"><label for="fontScale">Tamaño de texto</label>' +
    '<input id="fontScale" type="range" min="0.85" max="1.3" step="0.05" value="' + fontScale + '" style="width:100%;accent-color:var(--accent)">' +
    '<div class="hint">Se aplica al instante en toda la app.</div></div></section>';
  h += '<section class="card pad" style="margin-bottom:18px"><h2 style="font-family:var(--font-display);margin:0 0 6px">Cocina y avisos</h2>' +
    switchRow('sound', 'Sonidos', 'Avisos al terminar temporizadores y al guardar', sound) +
    switchRow('notifications', 'Notificaciones de temporizador', 'Aviso aunque cambies de app', notif) +
    switchRow('autoread', 'Leer pasos en voz alta', 'Al avanzar en el modo cocinar.', autoRead) +
    switchRow('voice', 'Comandos de voz',
      'Servicio opcional del navegador: en línea, tu voz viaja a su proveedor (Google en Chrome, Microsoft en Edge) para reconocerla; si tu equipo tiene paquete en español, se usa sin salir del dispositivo. Al activarlo se comprueba la conexión.',
      VoiceService.enabled()) +
    (VoiceService.lastMessage
      ? '<div class="note-box" style="margin:12px 0" role="status">' + esc(VoiceService.lastMessage) + '</div>'
      : VoiceService.enabled()
        ? '<p style="color:var(--text-3);font-size:.9rem;margin:10px 0 0">' +
          (VoiceService.mode() === 'local'
            ? 'Activo en tu dispositivo: tu voz no sale del equipo.'
            : 'Activo en línea mediante el servicio de tu navegador.') + '</p>'
        : '') +
    '</section>';
  h += '<section class="card pad" style="margin-bottom:18px"><h2 style="font-family:var(--font-display);margin:0 0 6px">Tus datos</h2>' +
    '<p style="color:var(--text-2);line-height:1.55;margin:0 0 6px">Guardado en: <strong>' + esc(backendLabel) + '</strong>. ' +
    'Nada sale de este dispositivo: sin cuentas, sin servidores, sin anuncios.</p>' +
    '<p style="color:var(--text-3);font-size:.9rem" id="storageInfo">Calculando espacio usado…</p>' +
    (State.recipes.length && (days === null || days >= 30)
      ? '<div class="note-box" style="margin:12px 0">' +
        (days === null ? 'Todavía no exportas un respaldo.' : 'Tu último respaldo fue hace ' + days + ' días.') +
        ' Exporta uno para no perder tus recetas si cambias de teléfono.</div>' : '') +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
    '<button type="button" class="btn btn-primary" data-action="export">' + Icons.download + ' Exportar respaldo</button>' +
    '<button type="button" class="btn btn-soft" data-action="import">' + Icons.upload + ' Importar respaldo</button>' +
    '<button type="button" class="btn btn-soft" data-action="manage-categories">Categorías</button></div>';
  if (FileStorage.isSupported() || FileStorage.active || FileStorage.needsReauth) {
    h += '<div class="switch-row" style="margin-top:10px"><div class="grow">' +
      '<div class="t">Guardar en una carpeta</div><div class="d">' +
      (FileStorage.active ? 'Activo: ' + esc(FileStorage.dirName)
        : FileStorage.needsReauth ? 'La carpeta necesita permiso otra vez'
        : 'En computadora, guarda los datos en una carpeta que elijas') + '</div></div>' +
      (FileStorage.needsReauth
        ? '<button type="button" class="btn btn-primary btn-small" data-action="folder-reauth">Dar permiso</button>'
        : '<button type="button" class="switch" data-action="folder-toggle" role="switch" aria-checked="' + FileStorage.active + '" aria-label="Guardar en una carpeta"></button>') +
      '</div>';
  }
  h += '<div style="margin-top:18px"><button type="button" class="btn btn-ghost" data-action="clear-all" style="color:var(--danger)">' +
    Icons.trash + ' Borrar todos los datos</button></div></section>';
  h += trashSettingsHtml();
  h += cloudSettingsHtml();
  h += '<section class="card pad" style="margin-bottom:18px"><h2 style="font-family:var(--font-display);margin:0 0 6px">Errores e ideas</h2>' +
    '<p style="color:var(--text-2);line-height:1.55;margin:0 0 14px">¿Algo falló o se te ocurrió una mejora? Cuéntanoslo. ' +
    'No se envía nada solo: tú eliges si va por correo o se abre en GitHub, y revisas el texto antes de enviarlo. ' +
    'No incluyas contraseñas ni datos personales.</p>' +
    '<div class="field"><label>Tipo</label><div class="seg" role="group" aria-label="Tipo de reporte">' +
    '<button type="button" data-action="feedback-type" data-type="error" class="' + (State.feedbackType !== 'idea' ? 'active' : '') + '">🐞 Error</button>' +
    '<button type="button" data-action="feedback-type" data-type="idea" class="' + (State.feedbackType === 'idea' ? 'active' : '') + '">💡 Idea</button>' +
    '</div></div>' +
    '<div class="field"><label for="feedbackTitle">Título corto</label>' +
    '<input id="feedbackTitle" class="input" type="text" maxlength="120" placeholder="Ej. El temporizador no suena"></div>' +
    '<div class="field"><label for="feedbackBody">Cuéntanos más</label>' +
    '<textarea id="feedbackBody" class="input" rows="4" maxlength="2000" placeholder="Qué pasó, qué esperabas y en qué pantalla estabas…"></textarea></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<button type="button" class="btn btn-primary" data-action="feedback-gmail">Enviar con Gmail</button>' +
    '<button type="button" class="btn btn-soft" data-action="feedback-email">Enviar por correo</button>' +
    '<button type="button" class="btn btn-soft" data-action="feedback-copy">Copiar reporte</button>' +
    '<button type="button" class="btn btn-soft" data-action="feedback-github">Abrir en GitHub</button>' +
    '<a class="btn btn-ghost" href="https://github.com/gutydev85/mis-recetas/issues" target="_blank" rel="noopener">Ver reportes</a></div></section>';
  h += '<section class="card pad"><h2 style="font-family:var(--font-display);margin:0 0 10px">Acerca de</h2>' +
    '<p style="color:var(--text-2);line-height:1.6;margin:0 0 8px"><strong>Mi Recetario v' + CONFIG.APP_VERSION + '</strong> — tu recetario personal, ' +
    'local por defecto, con nube opcional en tu Google Drive. Formato de respaldo 5.4, compatible con las versiones anteriores.</p>' +
    '<p style="margin:0;font-weight:750;color:var(--accent-2)">' + esc(AI_CREDIT) + '</p>' +
    '<p style="margin:10px 0 0"><a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
    '<button type="button" class="btn btn-soft" data-action="check-update">Buscar actualización</button>' +
    '<button type="button" class="btn btn-soft" data-action="nav" data-view="tutorials">Tutoriales</button>' +
    '<button type="button" class="btn btn-soft" data-action="nav" data-view="tools">' + Icons.scale + ' Conversor y estadísticas</button>' +
    '<button type="button" class="btn btn-soft" data-action="nav" data-view="attempts">' + Icons.chart + ' Mis intentos</button>' +
    (State.deferredPrompt ? '<button type="button" class="btn btn-soft" data-action="install">Instalar app</button>' : '') +
    '</div></section></div>';
  setTimeout(bindSettings, 0);
  return h;
}
function switchRow(key, title, desc, on) {
  return '<div class="switch-row"><div class="grow"><div class="t">' + esc(title) + '</div>' +
    '<div class="d">' + esc(desc) + '</div></div>' +
    '<button type="button" class="switch" data-action="setting-toggle" data-key="' + key +
    '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(title) + '"></button></div>';
}
function bindSettings() {
  const nameInput = byId('userName');
  if (nameInput) {
    const saveName = () => {
      State.extras.userName = cleanUserName(nameInput.value);
      Storage.saveDebounced();
    };
    nameInput.addEventListener('input', saveName);
    nameInput.addEventListener('change', () => {
      saveName();
      nameInput.value = State.extras.userName;
      Storage.save();
      Toast.show(State.extras.userName
        ? 'Nombre guardado: ' + State.extras.userName
        : 'Saludo sin nombre', Icons.check);
    });
  }
  const colorInput = byId('customColor');
  if (colorInput) colorInput.addEventListener('input', () => {
    State.extras.customColor = colorInput.value;
    applyAppearance(); Storage.saveDebounced();
  });
  const range = byId('fontScale');
  if (range) range.addEventListener('input', () => {
    const v = parseFloat(range.value);
    document.documentElement.style.setProperty('--font-scale', v);
    lsSet(CONFIG.STORAGE_KEYS.fontScale, String(v));
  });
  const info = byId('storageInfo');
  if (info && navigator.storage && navigator.storage.estimate) {
    navigator.storage.estimate().then(est => {
      if (!est || !est.usage) { info.textContent = ''; return; }
      const mb = est.usage / 1048576;
      info.textContent = 'Espacio usado por la app: ' +
        (mb < 1 ? Math.round(est.usage / 1024) + ' KB' : mb.toFixed(1).replace('.', ',') + ' MB') + '.';
    }).catch(() => { info.textContent = ''; });
  } else if (info) info.textContent = '';
}
function applyAppearance() {
  const root = document.documentElement;
  root.dataset.palette = State.extras.palette || 'durazno';
  root.dataset.ui = State.extras.uiStyle || 'redondeada';
  root.dataset.font = State.extras.fontStyle || 'redondeada';
  root.dataset.bg = State.extras.bgStyle || 'degradado';
  root.dataset.cards = State.extras.cardSize || 'normal';
  root.dataset.animations = State.extras.animations === false ? 'off' : 'on';
  root.dataset.cookText = State.extras.cookText || 'normal';
  root.dataset.photo = State.extras.photoShape || 'ancha';
  root.dataset.shadows = State.extras.shadows === false ? 'off' : 'on';
  if (State.extras.customColor) {
    root.style.setProperty('--accent', State.extras.customColor);
    root.style.setProperty('--accent-2', State.extras.customColor);
  } else {
    root.style.removeProperty('--accent');
    root.style.removeProperty('--accent-2');
  }
}
function applyTheme(theme) {
  if (!['dark', 'light', 'system'].includes(theme)) theme = 'light';
  lsSet(CONFIG.STORAGE_KEYS.theme, theme);
  const resolved = theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    : theme;
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'light' ? '#f7e3c8' : '#241a16');
}

/* ================= Comandos de voz =================
   El reconocimiento del navegador varía mucho según cómo se pronuncie,
   así que el parser acepta sinónimos, números en palabras («diez minutos»,
   «paso tres») y frases naturales («pon un temporizador de cinco minutos»).
   Es una función pura: se prueba en tests/app.test.mjs. */
const VOICE_NUMBERS = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5,
  seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
  dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22,
  veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
  veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30,
  cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80,
  noventa: 90, cien: 100
};
function voiceNumberValue(text) {
  const t = normalizeText(text).trim();
  if (/^\d+$/.test(t)) return parseInt(t, 10);
  const parts = t.split(/\s+y\s+/);
  if (parts.length === 2 && VOICE_NUMBERS[parts[0]] >= 30 &&
      VOICE_NUMBERS[parts[1]] >= 1 && VOICE_NUMBERS[parts[1]] <= 9)
    return VOICE_NUMBERS[parts[0]] + VOICE_NUMBERS[parts[1]];
  return VOICE_NUMBERS[t] != null ? VOICE_NUMBERS[t] : null;
}
function voiceNumbersToDigits(text) {
  return normalizeText(text)
    .replace(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)\s+y\s+(uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g,
      (m, a, b) => String(VOICE_NUMBERS[a] + VOICE_NUMBERS[b]))
    .replace(new RegExp('\\b(' + Object.keys(VOICE_NUMBERS).join('|') + ')\\b', 'g'),
      m => String(VOICE_NUMBERS[m]));
}
function parseVoiceCommand(rawText) {
  let said = normalizeText(rawText)
    .replace(/[¿?¡!.,;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(oye\s+)?(foca|recetario)\b\s*/, '')
    .replace(/\bpor favor\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!said) return null;
  const has = re => re.test(said);
  const cmd = (type, label, value) => ({ type, label, value, said });

  if (has(/\b(ayuda|que puedo decir|comandos|que comandos hay)\b/))
    return cmd('help', 'Ver comandos');
  if (has(/\b(deja de escuchar|apaga el microfono|silencia el microfono|para de escuchar)\b/))
    return cmd('stop-listening', 'Dejar de escuchar');
  if (has(/\b(silencio|calla|callate|deja de leer|para de leer|deten la lectura|no leas)\b/))
    return cmd('silence', 'Silenciar lectura');
  if (has(/\b(salir|sal del modo|cerrar el modo|terminar el modo|quiero salir)\b/))
    return cmd('exit', 'Salir del modo cocinar');
  if (has(/\b(cierra|cerrar|oculta|quita)\b.*\b(panel|ventana|ingredientes|pasos)\b/) ||
      said === 'cerrar')
    return cmd('close-panel', 'Cerrar panel');

  // Temporizadores con duración: «pon un temporizador de diez minutos»
  if (has(/\b(temporizador|cronometro|cuenta atras|alarma)\b/)) {
    if (has(/\b(pausa|pausar|deten|para)\b/)) return cmd('timer-pause', 'Pausar temporizador');
    if (has(/\b(reanuda|reanudar|continua|sigue|arranca)\b/)) return cmd('timer-resume', 'Reanudar temporizador');
    if (has(/\b(cancela|cancelar|quita|elimina|borra)\b/)) return cmd('timer-cancel', 'Cancelar temporizador');
    if (has(/\b(cuanto falta|cuanto queda|cuanto tiempo)\b/)) return cmd('timer-remaining', 'Cuánto falta');
    const detected = detectStepTimers(voiceNumbersToDigits(said));
    if (detected.length)
      return cmd('timer-start', 'Temporizador ' + detected[0].label, detected[0].seconds);
    return cmd('timer-detected', 'Iniciar el temporizador del paso');
  }
  if (has(/\b(cuanto falta|cuanto queda para)\b/))
    return cmd('timer-remaining', 'Cuánto falta');

  if (has(/\b(ingredientes|que necesito|que lleva|mise en place)\b/))
    return cmd('ingredients', 'Ver ingredientes');
  if (has(/\b(todos los pasos|ver pasos|lista de pasos|que pasos hay)\b/))
    return cmd('all-steps', 'Ver todos los pasos');
  if (has(/\b(en que paso voy|que paso es|donde voy|paso actual)\b/))
    return cmd('where', 'En qué paso voy');

  const gotoMatch = said.match(/\b(?:paso|ve al paso|ir al paso|salta al paso)\s+(\d+|[a-z]+(?:\s+y\s+[a-z]+)?)\b/);
  if (gotoMatch) {
    const n = voiceNumberValue(gotoMatch[1]);
    if (n != null && n >= 1) return cmd('goto', 'Ir al paso ' + n, n - 1);
  }
  if (has(/\b(primer paso|al principio|desde el inicio|empieza de nuevo)\b/))
    return cmd('goto', 'Ir al primer paso', 0);
  if (has(/\b(ultimo paso|al final)\b/)) return cmd('goto-last', 'Ir al último paso');

  const stars = said.match(/\b(\d+|[a-z]+)\s+estrellas?\b/);
  if (stars) {
    const n = voiceNumberValue(stars[1]);
    if (n != null && n >= 1 && n <= 5) return cmd('rate', n + ' estrellas', n);
  }
  if (has(/\b(guardar intento|guardar|guardalo)\b/)) return cmd('save-attempt', 'Guardar intento');
  if (has(/\b(saltar|omitir)\b/)) return cmd('skip-finish', 'Saltar registro');

  if (has(/\b(marca|marcar|tacha|tachalo|ya lo tengo|hecho)\b/))
    return cmd('mark-done', 'Marcar como hecho');
  if (has(/\b(repite|repetir|otra vez|de nuevo|lee|leer|leelo|que dice)\b/))
    return cmd('repeat', 'Repetir el paso');
  if (has(/\b(anterior|atras|regresa|vuelve|retrocede|paso anterior)\b/))
    return cmd('prev', 'Paso anterior');
  if (has(/\b(siguiente|avanza|avanzar|continua|continuar|adelante|ya esta|listo|vale|ok|dale|vamos)\b/))
    return cmd('next', 'Siguiente paso');
  if (has(/\b(empieza|empezar|a cocinar|comienza|comenzar)\b/))
    return cmd('next', 'Empezar a cocinar');
  if (has(/\b(terminar|termine|finalizar|finaliza|acabar|acabe)\b/))
    return cmd('finish', 'Terminar la receta');
  return null;
}


/* ================= Servicio de voz (opcional) =================
   El reconocimiento puede ser un servicio EXTERNO del navegador: en la
   nube tu voz viaja al proveedor (Google en Chrome, Microsoft en Edge).
   Por eso viene desactivado y solo se activa desde Ajustes, donde antes
   se comprueba que de verdad conecta. Si hay paquete en español en el
   dispositivo, se usa ese y la voz no sale del equipo. */
const VoiceService = {
  lastMessage: '',
  checking: false,
  supported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  enabled() { return lsGet(CONFIG.STORAGE_KEYS.voiceEnabled) === 'true'; },
  mode() { return lsGet(CONFIG.STORAGE_KEYS.voiceMode) || ''; },
  setEnabled(on, mode) {
    lsSet(CONFIG.STORAGE_KEYS.voiceEnabled, String(!!on));
    if (mode) lsSet(CONFIG.STORAGE_KEYS.voiceMode, mode);
    if (!on) lsSet(CONFIG.STORAGE_KEYS.voiceMode, '');
  },
  langs() {
    const langs = ['es-ES'];
    if (/^es/i.test(navigator.language || '')) langs.push(navigator.language);
    ['es-MX', 'es-419', 'es'].forEach(l => { if (!langs.includes(l)) langs.push(l); });
    return langs;
  },
  async localLang(onStatus) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || typeof SR.available !== 'function') return '';
    for (const lang of this.langs()) {
      try {
        const opts = { langs: [lang], processLocally: true, quality: 'command' };
        let status = await SR.available(opts);
        if (status === 'downloadable' || status === 'downloading') {
          if (onStatus) onStatus('Descargando el paquete de voz en español…');
          status = (await SR.install(opts)) ? 'available' : 'unavailable';
        }
        if (status === 'available') return lang;
      } catch (e) { /* probar siguiente idioma */ }
    }
    return '';
  },
  /* Sesión de prueba: conecta de verdad o devuelve el error. */
  testSession(local, lang) {
    return new Promise(resolve => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = lang || 'es-MX';
      rec.continuous = false;
      rec.interimResults = false;
      if ('processLocally' in rec) rec.processLocally = !!local;
      try { rec.options = { langs: [rec.lang], processLocally: !!local, quality: 'command' }; }
      catch (e) {}
      let settled = false;
      const finish = result => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { rec.onend = null; rec.onerror = null; rec.onresult = null; rec.stop(); }
        catch (e) {}
        resolve(result);
      };
      const timer = setTimeout(() => finish({ ok: true }), 6000);
      rec.onresult = () => finish({ ok: true });
      rec.onerror = e => {
        if (e.error === 'no-speech' || e.error === 'aborted') finish({ ok: true });
        else finish({ ok: false, error: e.error });
      };
      rec.onend = () => finish({ ok: true });
      try { rec.start(); }
      catch (e) { finish({ ok: false, error: 'start-failed' }); }
    });
  },
  async requestMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      return { ok: true }; // navegadores viejos: el reconocimiento pedirá permiso
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e && e.name };
    }
  },
  async probe(onStatus) {
    const micPromise = this.requestMic();
    if (!this.supported())
      return { ok: false, message: 'Este navegador no soporta comandos de voz. Prueba en Chrome o Edge.' };
    if (!window.isSecureContext)
      return { ok: false, message: 'La voz necesita una conexión segura (HTTPS).' };
    if (onStatus) onStatus('Pidiendo permiso de micrófono…');
    const mic = await micPromise;
    if (!mic.ok)
      return { ok: false, message: 'No se pudo activar la voz: falta el permiso de micrófono. ' +
        'Toca el candado o los ajustes del sitio en tu navegador y permite el micrófono para esta página; ' +
        'si la app está instalada, revisa también los permisos de la app en tu celular.' };
    if (onStatus) onStatus('Comprobando la voz en tu dispositivo…');
    const lang = await this.localLang(onStatus);
    if (lang) {
      const local = await this.testSession(true, lang);
      if (local.ok)
        return { ok: true, mode: 'local', lang,
          message: 'Voz activada en tu dispositivo: tu voz no sale del equipo.' };
    }
    if (onStatus) onStatus('Comprobando la conexión con el servicio de voz…');
    const remote = await this.testSession(false, 'es-MX');
    if (remote.ok)
      return { ok: true, mode: 'cloud', lang: 'es-MX',
        message: 'Voz activada en línea: tu voz se envía al servicio de tu navegador para reconocerla.' };
    const reasons = {
      'network': 'tu navegador no alcanza su servicio de voz (error de red). Revisa tu conexión, VPN o antivirus.',
      'not-allowed': 'no diste permiso de micrófono.',
      'audio-capture': 'no se encontró micrófono.',
      'service-not-allowed': 'el navegador bloqueó el reconocimiento de voz.'
    };
    return { ok: false,
      message: 'No se pudo activar la voz: ' + (reasons[remote.error] || 'el servicio de voz no respondió.') };
  }
};

/* ================= Modo cocinar ================= */
const Cook = {
  active: false, recipeId: null, step: 0, portions: 4,
  phase: 'mise', miseChecked: new Set(), wakeLock: null,
  recognition: null, listening: false, startedAt: 0,
  voiceHeard: '', voiceStatus: '', voiceAction: '',
  voiceClearTimer: null, voiceRestartTimer: null, voiceRestarts: 0,
  voiceFailures: 0, voiceLastError: '', voiceLocal: false,
  speaking: false, spokenText: '', lastVoiceAt: 0, lastVoiceText: '',
  voiceEchoUntil: 0,
  get recipe() { return recipeById(this.recipeId); },
  steps() {
    const r = this.recipe;
    return r ? String(r.pasos).split(/\r?\n/).map(s => s.trim()).filter(Boolean) : [];
  },
  start(recipeId, resume) {
    const r = recipeById(recipeId);
    if (!r) return;
    const saved = State.extras.cookSession;
    this.recipeId = recipeId;
    this.portions = currentPortions(r);
    this.miseChecked = new Set();
    this.startedAt = Date.now();
    if (resume && saved && saved.recipeId === recipeId) {
      this.step = Math.min(saved.step || 0, Math.max(0, this.steps().length - 1));
      this.portions = saved.portions || this.portions;
      this.miseChecked = new Set(saved.miseChecked || []);
      this.phase = saved.phase === 'mise' ? 'mise' : 'step';
      this.startedAt = saved.startedAt || Date.now();
    } else {
      this.step = 0;
      this.phase = 'mise';
    }
    this.active = true;
    this.persistSession();
    this.render();
    this.acquireWakeLock();
  },
  persistSession() {
    if (!this.active) return;
    State.extras.cookSession = {
      recipeId: this.recipeId, step: this.step, portions: this.portions,
      phase: this.phase, miseChecked: Array.from(this.miseChecked),
      startedAt: this.startedAt
    };
    Storage.saveDebounced();
  },
  exit(finished) {
    this.stopListening();
    if (window.speechSynthesis) speechSynthesis.cancel();
    this.releaseWakeLock();
    this.active = false;
    byId('cookRoot').innerHTML = '';
    document.body.style.overflow = '';
    if (finished) {
      State.extras.cookSession = null;
      Storage.save();
    } else {
      this.persistSessionInactive();
    }
    render();
  },
  persistSessionInactive() {
    State.extras.cookSession = {
      recipeId: this.recipeId, step: this.step, portions: this.portions,
      phase: this.phase, miseChecked: Array.from(this.miseChecked),
      startedAt: this.startedAt
    };
    Storage.save();
  },
  async acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible')
        this.wakeLock = await navigator.wakeLock.request('screen');
    } catch (e) { /* sin wake lock: la pantalla puede apagarse */ }
  },
  releaseWakeLock() {
    if (this.wakeLock) { this.wakeLock.release().catch(() => {}); this.wakeLock = null; }
  },
  highlightStep(text) {
    let html = esc(text);
    // Resalta tiempos
    html = html.replace(/(\d+(?:[.,]\d+)?\s*(?:a|-|–)\s*\d+(?:[.,]\d+)?\s*(?:horas?|minutos?|segundos?|min|h)\b|\d+(?:[.,]\d+)?\s*(?:horas?|minutos?|segundos?|min|h)\b|media hora|hora y media)/gi,
      '<span class="hl-time">$1</span>');
    // Resalta ingredientes mencionados (palabras clave de la lista)
    const r = this.recipe;
    if (r) {
      const words = new Set();
      parseLines(scaledIngredients(r, this.portions)).forEach(line => {
        normalizeText(line).replace(/[^a-zñ ]/g, ' ').split(/\s+/)
          .filter(w => w.length >= 5 && !['gramos', 'cucharada', 'cucharadas', 'cucharadita', 'cucharaditas', 'tazas', 'temperatura'].includes(w))
          .forEach(w => words.add(w));
      });
      const norm = normalizeText(text);
      words.forEach(w => {
        if (!norm.includes(w)) return;
        const re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-záéíóúñ]*)', 'i');
        html = html.replace(re, '<span class="hl-ing">$1</span>');
      });
    }
    return html;
  },
  render() {
    const r = this.recipe;
    if (!r) { this.exit(false); return; }
    document.body.style.overflow = 'hidden';
    const steps = this.steps();
    const total = steps.length;
    const progress = this.phase === 'mise' ? 4
      : this.phase === 'finish' ? 100
      : Math.round(((this.step + 1) / Math.max(1, total)) * 100);
    let body = '';
    if (this.phase === 'mise') {
      const lines = parseLines(scaledIngredients(r, this.portions)).filter(l => !/:\s*$/.test(l));
      body = '<div class="mise"><span class="cook-step-label">Antes de empezar</span>' +
        '<h2>Mise en place</h2><p>Ten todo listo para ' + this.portions + ' porciones. Toca cada ingrediente al tenerlo.</p>' +
        '<ul class="check-list" style="text-align:left">' + lines.map((line, i) =>
          '<li class="' + (this.miseChecked.has(i) ? 'done' : '') + '"><label>' +
          '<input type="checkbox" data-mise-check="' + i + '"' + (this.miseChecked.has(i) ? ' checked' : '') + '>' +
          '<span>' + esc(line) + '</span></label></li>').join('') + '</ul></div>';
    } else if (this.phase === 'finish') {
      body = '<div class="mise"><span class="cook-step-label">¡Listo!</span>' +
        '<h2>Buen provecho</h2><p>Terminaste ' + esc(r.nombre) + '. ¿Cómo te quedó?</p>' +
        '<div id="cookFinishSlot">' + attemptFormHtml(r.id) + '</div>' +
        '<button type="button" class="btn btn-ghost" data-action="cook-finish-skip">Saltar por ahora</button></div>';
    } else {
      const text = steps[this.step] || '';
      const photo = safeMediaSrc(r.stepPhotos[this.step]);
      const detected = detectStepTimers(text);
      body = '<span class="cook-step-label">Paso ' + (this.step + 1) + ' de ' + total + '</span>' +
        '<p class="cook-step-text">' + this.highlightStep(text) + '</p>' +
        (photo ? photoHtml(photo, 'Foto del paso ' + (this.step + 1), 'cook-photo') : '') +
        (detected.length
          ? '<div class="cook-chips">' + detected.map(d =>
              '<button type="button" class="btn btn-primary" data-action="start-detected-timer" data-seconds="' + d.seconds +
              '" data-name="' + esc(r.nombre + ' · paso ' + (this.step + 1)) + '">' + Icons.clock +
              ' Temporizador ' + d.label + '</button>').join('') + '</div>'
          : '') +
        '<div class="cook-timers" id="cookTimers"></div>';
    }
    const isLast = this.phase === 'step' && this.step >= total - 1;
    byId('cookRoot').innerHTML =
      '<section class="cook" role="dialog" aria-modal="true" aria-label="Modo cocinar: ' + esc(r.nombre) + '">' +
      '<div class="cook-head">' +
        '<button type="button" class="icon-btn" data-action="cook-exit" aria-label="Salir del modo cocinar">' + Icons.x + '</button>' +
        '<div class="grow"><div class="cook-title">' + esc(r.nombre) + '</div>' +
        '<div class="cook-sub">' + this.portions + ' porciones' +
          (r.tiempoMinutos ? ' · ' + r.tiempoMinutos + ' min en total' : '') + '</div></div>' +
        '<button type="button" class="icon-btn" data-action="cook-read" aria-label="Leer el paso en voz alta">' + Icons.sound + '</button>' +
        (VoiceService.enabled()
          ? '<button type="button" class="icon-btn voice-btn' + (this.listening ? ' listening' : '') +
            '" data-action="cook-voice" aria-label="' +
            (this.listening ? 'Dejar de escuchar comandos de voz' : 'Escuchar comandos de voz') +
            '" aria-pressed="' + this.listening + '">' + Icons.mic + '</button>'
          : '') +
      '</div>' +
      '<div class="cook-progress" aria-hidden="true"><span style="width:' + progress + '%"></span></div>' +
      this.voiceBarHtml() +
      '<div class="cook-body" id="cookBody">' + body + '</div>' +
      (this.phase !== 'finish'
        ? '<div class="cook-nav">' +
          '<button type="button" class="btn btn-soft" data-action="cook-prev"' +
            (this.phase === 'mise' ? ' disabled' : '') + '>' + Icons.back + ' Anterior</button>' +
          '<div class="cook-dots" role="group" aria-label="Ir a un paso">' +
            steps.map((_, i) => '<button type="button" data-action="cook-goto" data-index="' + i +
              '" class="' + (this.phase === 'step' && i < this.step ? 'done' : this.phase === 'step' && i === this.step ? 'now' : '') +
              '" aria-label="Paso ' + (i + 1) + '"></button>').join('') +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="cook-next">' +
            (this.phase === 'mise' ? '¡A cocinar!' : isLast ? 'Terminar' : 'Siguiente') + ' ' + Icons.fwd + '</button>' +
          '</div>' +
          '<div class="cook-tools">' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="cook-ingredients">Ingredientes</button>' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="cook-all-steps">Todos los pasos</button>' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="cook-quick-timer">' + Icons.clock + ' Temporizador rápido</button>' +
          '</div>'
        : '') +
      '<div id="cookPanelSlot"></div>' +
      '</section>';
    Timers.renderCookTimers();
    hydrateMedia(byId('cookRoot'));
    this.bindCook();
    if (this.phase === 'finish') {
      bindAttemptForm(r.id, () => this.exit(true));
    }
  },
  bindCook() {
    $$('[data-mise-check]').forEach(cb => cb.addEventListener('change', () => {
      const i = parseInt(cb.dataset.miseCheck, 10);
      if (cb.checked) this.miseChecked.add(i); else this.miseChecked.delete(i);
      cb.closest('li').classList.toggle('done', cb.checked);
      this.persistSession();
    }));
    const bodyEl = byId('cookBody');
    if (bodyEl && !bodyEl._swipeBound) {
      bodyEl._swipeBound = true;
      let startX = null, startY = null, startT = 0;
      bodyEl.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX; startY = e.touches[0].clientY; startT = Date.now();
      }, { passive: true });
      bodyEl.addEventListener('touchend', e => {
        if (startX == null || this.phase !== 'step') return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Date.now() - startT < 600 && Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          if (dx < 0) this.next(); else this.prev();
        }
        startX = null;
      }, { passive: true });
    }
  },
  next() {
    const total = this.steps().length;
    if (this.phase === 'mise') {
      if (total === 0) { this.phase = 'finish'; AudioEngine.success(); }
      else { this.phase = 'step'; this.step = 0; }
    } else if (this.step < total - 1) {
      this.markStepDone(this.step);
      this.step++;
    } else {
      this.markStepDone(this.step);
      this.phase = 'finish';
      AudioEngine.success();
      if (navigator.vibrate) navigator.vibrate([120, 80, 200]);
    }
    this.persistSession();
    this.render();
    if (this.phase === 'step' && lsGet(CONFIG.STORAGE_KEYS.autoRead) !== 'false') this.readStep();
  },
  prev() {
    if (this.phase === 'finish') { this.phase = this.steps().length ? 'step' : 'mise'; }
    else if (this.phase === 'step' && this.step > 0) this.step--;
    else if (this.phase === 'step') this.phase = 'mise';
    this.persistSession();
    this.render();
  },
  goto(i) {
    if (!this.steps().length) { this.phase = 'mise'; this.step = 0; }
    else {
      this.phase = 'step';
      this.step = Math.max(0, Math.min(parseInt(i, 10) || 0, this.steps().length - 1));
    }
    this.persistSession();
    this.render();
  },
  markStepDone(i) {
    const r = this.recipe;
    if (r && r.stepDone[i] !== true) {
      r.stepDone[i] = true;
      Storage.saveDebounced();
    }
  },
  speakText(text) {
    if (!('speechSynthesis' in window)) {
      Toast.show('Tu navegador no soporta lectura por voz', Icons.warn);
      return false;
    }
    speechSynthesis.cancel();
    // Mientras la receta se lee, el micrófono se pausa: si no, la app se
    // escucha a sí misma y puede obedecer palabras del paso («siguiente»…).
    this.pauseRecognitionForSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-MX';
    utter.rate = 0.98;
    const voice = speechSynthesis.getVoices()
      .find(v => v.lang && v.lang.toLowerCase().startsWith('es'));
    if (voice) utter.voice = voice;
    this.speaking = true;
    this.spokenText = normalizeText(text);
    const done = () => {
      this.speaking = false;
      this.voiceEchoUntil = Date.now() + 900;
      setTimeout(() => { this.spokenText = ''; }, 900);
      if (this.listening && this.active) {
        clearTimeout(this.voiceRestartTimer);
        this.voiceRestartTimer = setTimeout(() => this.startRecognition(), 900);
      }
    };
    utter.onend = done;
    utter.onerror = done;
    speechSynthesis.speak(utter);
    return true;
  },
  readStep() {
    const steps = this.steps();
    const text = this.phase === 'mise'
      ? 'Mise en place. Ten listos los ingredientes para ' + this.portions + ' porciones.'
      : this.phase === 'finish'
        ? 'Listo. Buen provecho.'
        : 'Paso ' + (this.step + 1) + ' de ' + steps.length + '. ' + (steps[this.step] || '');
    this.speakText(text);
  },
  voiceSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },
  voiceBarHtml() {
    if (!this.listening && !this.voiceHeard && !this.voiceStatus) return '';
    const heard = this.voiceHeard
      ? '<span class="voice-heard">«' + esc(this.voiceHeard) + '»</span>' : '';
    const action = this.voiceAction
      ? '<span class="voice-action">' + esc(this.voiceAction) + '</span>' : '';
    const status = this.voiceStatus
      ? '<span class="voice-status">' + esc(this.voiceStatus) + '</span>' : '';
    return '<div class="voice-bar' + (this.listening ? ' listening' : '') +
      '" id="voiceBar" role="status" aria-live="polite">' +
      '<span class="voice-dot" aria-hidden="true"></span>' +
      status + heard + action + '</div>';
  },
  setVoiceStatus(status, heard, action, keepMs) {
    this.voiceStatus = status || '';
    if (heard != null) this.voiceHeard = heard;
    this.voiceAction = action || '';
    const bar = byId('voiceBar');
    if (bar) {
      const tmp = document.createElement('div');
      tmp.innerHTML = this.voiceBarHtml();
      if (tmp.firstChild) bar.replaceWith(tmp.firstChild);
      else bar.remove();
    } else if (this.active && (status || heard)) {
      this.render();
      return;
    }
    clearTimeout(this.voiceClearTimer);
    if (keepMs) {
      this.voiceClearTimer = setTimeout(() => {
        this.voiceHeard = '';
        this.voiceAction = '';
        if (this.listening) this.voiceStatus = 'Escuchando… di «ayuda» para ver comandos';
        else this.voiceStatus = '';
        const current = byId('voiceBar');
        if (current) {
          const tmp = document.createElement('div');
          tmp.innerHTML = this.voiceBarHtml();
          if (tmp.firstChild) current.replaceWith(tmp.firstChild);
          else current.remove();
        }
      }, keepMs);
    }
  },
  executeVoiceCommand(command, heard) {
    const r = this.recipe;
    const done = label => this.setVoiceStatus('Te escuché:', heard, '→ ' + label, 4200);
    switch (command.type) {
      case 'help': done(command.label); this.voiceHelpPanel(); break;
      case 'stop-listening':
        this.setVoiceStatus('Te escuché:', heard, '→ Dejé de escuchar', 3200);
        this.stopListening();
        setTimeout(() => { if (this.active) this.render(); }, 3400);
        break;
      case 'silence':
        if (window.speechSynthesis) speechSynthesis.cancel();
        this.speaking = false;
        done(command.label);
        break;
      case 'exit': done(command.label); setTimeout(() => this.exit(false), 350); break;
      case 'close-panel': {
        const slot = byId('cookPanelSlot');
        if (slot) slot.innerHTML = '';
        done(command.label);
        break;
      }
      case 'next': done(command.label); this.next(); break;
      case 'prev': done(command.label); this.prev(); break;
      case 'repeat': done(command.label); this.readStep(); break;
      case 'finish':
        done(command.label);
        if (this.phase === 'mise') this.next();
        else { this.markStepDone(this.step); this.phase = 'finish'; this.persistSession(); this.render(); }
        break;
      case 'goto': done(command.label); this.goto(command.value); break;
      case 'goto-last': done(command.label); this.goto(this.steps().length - 1); break;
      case 'where': {
        const msg = this.phase === 'mise' ? 'Estás en la preparación de ingredientes.'
          : this.phase === 'finish' ? 'Ya terminaste la receta.'
          : 'Vas en el paso ' + (this.step + 1) + ' de ' + this.steps().length + '.';
        done(msg);
        this.speakText(msg);
        break;
      }
      case 'ingredients': done(command.label); this.ingredientsPanel(); break;
      case 'all-steps': done(command.label); this.allStepsPanel(); break;
      case 'mark-done': {
        if (this.phase === 'mise') {
          const lines = parseLines(scaledIngredients(r, this.portions))
            .filter(l => !/:\s*$/.test(l));
          const nextIdx = lines.findIndex((_, i) => !this.miseChecked.has(i));
          if (nextIdx >= 0) this.miseChecked.add(nextIdx);
          this.persistSession();
          done(nextIdx >= 0 ? 'Ingrediente marcado' : 'Ya tienes todo');
          this.render();
        } else if (this.phase === 'step') {
          this.markStepDone(this.step);
          done('Paso marcado como hecho');
          this.render();
        } else done(command.label);
        break;
      }
      case 'timer-start':
        done(command.label);
        Timers.add(r ? r.nombre : 'Temporizador', command.value, this.recipeId);
        this.render();
        break;
      case 'timer-detected': {
        const detected = this.phase === 'step'
          ? detectStepTimers(this.steps()[this.step] || '') : [];
        if (detected.length) {
          done('Temporizador ' + detected[0].label);
          Timers.add(r.nombre + ' · paso ' + (this.step + 1), detected[0].seconds, this.recipeId);
          this.render();
        } else {
          this.setVoiceStatus('Te escuché:', heard,
            '→ Este paso no trae un tiempo; di «temporizador de 10 minutos»', 5000);
        }
        break;
      }
      case 'timer-pause': {
        const t = Timers.list.find(x => !x.pausedRemaining);
        if (t) { Timers.toggle(t.id); done('Temporizador pausado'); }
        else done('No hay temporizador corriendo');
        this.render();
        break;
      }
      case 'timer-resume': {
        const t = Timers.list.find(x => x.pausedRemaining > 0);
        if (t) { Timers.toggle(t.id); done('Temporizador reanudado'); }
        else done('No hay temporizador en pausa');
        this.render();
        break;
      }
      case 'timer-cancel': {
        const t = Timers.list[Timers.list.length - 1];
        if (t) { Timers.remove(t.id); done('Temporizador cancelado'); }
        else done('No hay temporizadores');
        this.render();
        break;
      }
      case 'timer-remaining': {
        const msg = Timers.list.length
          ? Timers.list.map(t => t.name + ': faltan ' + formatTime(Timers.remaining(t))).join('. ')
          : 'No tienes temporizadores activos.';
        done(msg);
        this.speakText(msg);
        break;
      }
      case 'rate': {
        const btn = document.querySelector('#attemptForm [data-star="' + command.value + '"]');
        if (btn) { btn.click(); done(command.label); }
        else done('La calificación es al terminar');
        break;
      }
      case 'save-attempt': {
        const form = byId('attemptForm');
        if (form) { done(command.label); form.requestSubmit(); }
        else done('Nada que guardar todavía');
        break;
      }
      case 'skip-finish':
        if (this.phase === 'finish') { done(command.label); this.exit(true); }
        else done(command.label);
        break;
      default:
        this.setVoiceStatus('Te escuché:', heard, '→ No entendí ese comando', 4200);
    }
  },
  voiceHelpPanel() {
    const rows = [
      ['Siguiente / Anterior', 'Avanzar o retroceder de paso'],
      ['Repite / Lee el paso', 'Escuchar el paso otra vez'],
      ['Ingredientes / Todos los pasos', 'Ver el panel correspondiente'],
      ['Temporizador de 10 minutos', 'Iniciar un temporizador (acepta números en palabras)'],
      ['Pausa / Reanuda / Cancela el temporizador', 'Controlar el temporizador'],
      ['¿Cuánto falta?', 'Escuchar el tiempo restante'],
      ['Ve al paso tres / Último paso', 'Saltar a un paso'],
      ['Marca / Ya lo tengo', 'Tachar ingrediente o paso'],
      ['¿En qué paso voy?', 'Escuchar tu avance'],
      ['Silencio', 'Dejar de leer en voz alta'],
      ['Cinco estrellas / Guardar', 'Calificar al terminar'],
      ['Salir / Deja de escuchar', 'Salir del modo o apagar el micrófono']
    ];
    this.showPanel('<h3>Comandos de voz</h3>' +
      '<p style="color:var(--text-2);margin:0 0 14px">Habla normal, sin gritar. ' +
      'Arriba verás lo que entendí y qué hice con eso.</p>' +
      rows.map(([cmd, desc]) =>
        '<div class="voice-help-row"><strong>«' + esc(cmd) + '»</strong>' +
        '<span>' + esc(desc) + '</span></div>').join(''));
  },
  toggleListening() {
    if (!VoiceService.enabled()) {
      Toast.show('Activa los comandos de voz en Ajustes', Icons.warn);
      return;
    }
    if (this.listening) {
      this.stopListening();
      this.setVoiceStatus('Micrófono apagado', '', '', 2600);
      this.render();
      return;
    }
    if (!this.voiceSupported()) {
      this.setVoiceStatus(
        'Este navegador no soporta comandos de voz. Prueba en Chrome o Edge.',
        '', '', 6000);
      Toast.show('Comandos de voz no disponibles en este navegador', Icons.warn);
      return;
    }
    if (!window.isSecureContext) {
      this.setVoiceStatus('La voz necesita una conexión segura (HTTPS).', '', '', 6000);
      return;
    }
    const micPromise = VoiceService.requestMic();
    this.listening = true;
    this.voiceRestarts = 0;
    this.voiceFailures = 0;
    this.voiceLastError = '';
    this.setVoiceStatus('Pidiendo el micrófono…', '', '');
    this.render();
    micPromise.then(mic => {
      if (!this.listening || !this.active) return;
      if (!mic.ok) {
        this.listening = false;
        this.setVoiceStatus('Sin permiso de micrófono. Permítelo en los ajustes del sitio de tu navegador.', '', '', 8000);
        this.render();
        return;
      }
      this.prepareVoice();
    });
  },
  /* Primero intenta reconocimiento EN el dispositivo (Chrome 139+): no
     depende del servicio en la nube de Google, que es el que devuelve
     error «network» en este equipo. Si no hay paquete en español, cae
     al reconocimiento remoto de siempre. */
  async prepareVoice() {
    this.voiceLocal = VoiceService.mode() === 'local';
    this.voiceLang = this.voiceLocal ? 'es-ES' : 'es-MX';
    if (this.voiceLocal)
      this.setVoiceStatus('Escuchando en tu dispositivo… di «ayuda»', '', '');
    this.startRecognition();
  },
  pauseRecognitionForSpeech() {
    clearTimeout(this.voiceRestartTimer);
    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.onresult = null;
        this.recognition.onerror = null;
        this.recognition.abort();
      } catch (e) {}
      this.recognition = null;
    }
  },
  startRecognition() {
    if (!this.listening || !this.active || this.speaking) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = this.voiceLang ||
      (/^es/i.test(navigator.language || '') ? navigator.language : 'es-MX');
    if ('processLocally' in rec) rec.processLocally = !!this.voiceLocal;
    try { rec.options = { langs: [rec.lang], processLocally: !!this.voiceLocal, quality: 'command' }; }
    catch (e) {}
    // Sesiones cortas que se relanzan: con continuous=true Chrome devuelve
    // error «network» en bucle en muchos equipos aunque haya internet.
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.onstart = () => {
      if (!this.voiceLastError)
        this.setVoiceStatus('Escuchando… di «ayuda» para ver comandos', '', '');
      const btn = document.querySelector('[data-action="cook-voice"]');
      if (btn) { btn.classList.add('listening'); btn.setAttribute('aria-pressed', 'true'); }
    };
    rec.onspeechstart = () => {
      if (!this.voiceHeard) this.setVoiceStatus('Te escucho…', '', '');
    };
    rec.onresult = e => {
      if (this.speaking || Date.now() < this.voiceEchoUntil) return;
      this.voiceFailures = 0;
      this.voiceRestarts = 0;
      this.voiceLastError = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const alternatives = Array.from(result).map(a => (a.transcript || '').trim())
          .filter(Boolean);
        if (!alternatives.length) continue;
        if (!result.isFinal) {
          this.setVoiceStatus('Escuchando…', alternatives[0], '');
          continue;
        }
        const heard = alternatives[0];
        const now = Date.now();
        if (heard === this.lastVoiceText && now - this.lastVoiceAt < 1400) continue;
        this.lastVoiceText = heard;
        this.lastVoiceAt = now;
        // No obedecer la propia lectura en voz alta.
        const heardNorm = normalizeText(heard);
        if (this.speaking && this.spokenText &&
            (this.spokenText.includes(heardNorm) || heardNorm.includes(this.spokenText.slice(0, 40)))) {
          continue;
        }
        let command = null;
        for (const alt of alternatives) {
          command = parseVoiceCommand(alt);
          if (command) break;
        }
        if (command) {
          if (this.speaking && command.type !== 'silence' && window.speechSynthesis) {
            speechSynthesis.cancel();
            this.speaking = false;
          }
          this.executeVoiceCommand(command, heard);
        } else {
          this.setVoiceStatus('Te escuché:', heard,
            '→ No entendí. Di «ayuda» para ver comandos', 5000);
        }
      }
    };
    rec.onerror = e => {
      const messages = {
        'not-allowed': 'Sin permiso de micrófono no hay comandos de voz. Actívalo en el navegador.',
        'service-not-allowed': 'El navegador bloqueó el reconocimiento de voz.',
        'audio-capture': 'No se encontró micrófono.',
        'network': 'Chrome no alcanza su servicio de voz (error de red). Revisa tu conexión o VPN y vuelve a tocar el micrófono.',
        'no-speech': '',
        'aborted': ''
      };
      if (e.error === 'network') {
        this.voiceFailures++;
        this.voiceLastError = 'network';
        if (this.voiceFailures >= 4) {
          this.listening = false;
          this.setVoiceStatus(messages.network, '', '', 9000);
          this.render();
        } else {
          this.setVoiceStatus(
            'Sin conexión con el servicio de voz de Chrome; reintentando (' +
            this.voiceFailures + '/4)…', '', '');
        }
        return;
      }
      if (this.voiceLocal && ['service-not-allowed', 'language-not-supported'].includes(e.error)) {
        this.voiceLocal = false;
        this.voiceLang = '';
        this.setVoiceStatus('La voz en el dispositivo no está lista; probando en línea…', '', '');
        return;
      }
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) {
        this.listening = false;
        this.setVoiceStatus(messages[e.error], '', '', 7000);
        this.render();
      } else if (messages[e.error]) {
        this.setVoiceStatus(messages[e.error], this.voiceHeard, '', 4000);
      }
    };
    rec.onend = () => {
      if (this.recognition === rec) this.recognition = null;
      if (!this.listening || !this.active) return;
      // Chrome corta la escucha sola cada cierto tiempo: reanudar con pausa
      // creciente para no entrar en un bucle de reinicios.
      this.voiceRestarts++;
      const delay = this.voiceLastError === 'network'
        ? Math.min(1200 * this.voiceFailures, 5000)
        : 300;
      clearTimeout(this.voiceRestartTimer);
      this.voiceRestartTimer = setTimeout(() => this.startRecognition(), delay);
    };
    this.recognition = rec;
    try { rec.start(); }
    catch (e) {
      this.recognition = null;
      clearTimeout(this.voiceRestartTimer);
      this.voiceRestartTimer = setTimeout(() => this.startRecognition(), 600);
    }
  },
  stopListening() {
    this.listening = false;
    clearTimeout(this.voiceRestartTimer);
    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.onresult = null;
        this.recognition.onerror = null;
        this.recognition.stop();
      } catch (e) {}
      this.recognition = null;
    }
  },
  showPanel(html) {
    byId('cookPanelSlot').innerHTML =
      '<div class="cook-panel" role="dialog" aria-modal="false"><div class="inner">' + html +
      '<button type="button" class="btn btn-soft btn-block" data-action="cook-panel-close" style="margin-top:16px">Cerrar</button>' +
      '</div></div>';
    hydrateMedia(byId('cookPanelSlot'));
  },
  ingredientsPanel() {
    const r = this.recipe;
    const lines = scaledIngredients(r, this.portions).split(/\r?\n/);
    this.showPanel('<h3>Ingredientes · ' + this.portions + ' porciones</h3>' +
      '<ul class="check-list">' + lines.map(line => {
        const t = line.trim();
        if (!t) return '';
        if (/:\s*$/.test(t)) return '<li class="head">' + esc(t) + '</li>';
        return '<li><label><input type="checkbox"><span>' + esc(t) + '</span></label></li>';
      }).join('') + '</ul>');
  },
  allStepsPanel() {
    const steps = this.steps();
    this.showPanel('<h3>Todos los pasos</h3><ol class="steps-list">' +
      steps.map((t, i) =>
        '<li class="step-item' + (i < this.step ? ' done' : '') + '">' +
        '<span class="step-num">' + (i + 1) + '</span><div class="grow">' + esc(t) + '</div>' +
        '<button type="button" class="btn btn-soft btn-small" data-action="cook-goto" data-index="' + i + '">Ir</button></li>'
      ).join('') + '</ol>');
  },
  quickTimerPanel() {
    this.showPanel('<h3>Temporizador rápido</h3>' +
      '<div class="cook-chips" style="justify-content:flex-start;margin:0 0 16px">' +
      [1, 3, 5, 10, 15, 30, 45, 60].map(m =>
        '<button type="button" class="btn btn-soft" data-action="quick-timer" data-minutes="' + m + '">' + m + ' min</button>').join('') +
      '</div><form id="quickTimerForm" style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<input id="quickTimerMin" class="input" type="number" min="0" max="720" placeholder="Minutos" style="flex:1;min-width:110px" aria-label="Minutos">' +
      '<input id="quickTimerSec" class="input" type="number" min="0" max="59" placeholder="Segundos" style="flex:1;min-width:110px" aria-label="Segundos">' +
      '<button type="submit" class="btn btn-primary">Iniciar</button></form>');
    const form = byId('quickTimerForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const secs = (parseInt(byId('quickTimerMin').value, 10) || 0) * 60 +
        (parseInt(byId('quickTimerSec').value, 10) || 0);
      if (secs > 0) {
        Timers.add(this.recipe ? this.recipe.nombre : 'Temporizador', secs, this.recipeId);
        byId('cookPanelSlot').innerHTML = '';
        this.render();
      }
    });
  }
};

/* ================= Acciones ================= */
async function shareText(title, text) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      Toast.show('Copiado para compartir', Icons.check);
      return;
    } catch (e) {}
  }
  Toast.show('Tu navegador no permite compartir', Icons.warn);
}
function recipeShareText(recipe) {
  const portions = currentPortions(recipe);
  return recipe.nombre + ' (' + portions + ' porciones)\n\nIngredientes:\n' +
    scaledIngredients(recipe, portions) + '\n\nPreparación:\n' +
    parseLines(recipe.pasos).map((s, i) => (i + 1) + '. ' + s).join('\n') +
    (recipe.notaFinal ? '\n\nNota:\n' + recipe.notaFinal : '') +
    '\n\n— Desde Mi Recetario';
}
function printRecipe(recipe) {
  const portions = currentPortions(recipe);
  const w = window.open('', '_blank');
  if (!w) { window.print(); return; }
  const src = safeMediaSrc(recipe.fotoPath);
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<title>' + esc(recipe.nombre) + '</title><style>' +
    'body{font-family:Georgia,serif;color:#221505;max-width:720px;margin:32px auto;padding:0 20px;line-height:1.55}' +
    'h1{font-size:2rem;margin:0 0 6px}h2{margin:26px 0 10px}img{width:100%;border-radius:14px}' +
    '.meta{color:#7a5a28;font-family:sans-serif;font-size:.92rem}li{margin-bottom:7px}' +
    'footer{margin-top:36px;color:#999;font-family:sans-serif;font-size:.85rem}</style></head><body>' +
    '<h1>' + esc(recipe.nombre) + '</h1><p class="meta">' + esc(catName(recipe.categoriaId)) +
    (recipe.tiempoMinutos ? ' · ' + recipe.tiempoMinutos + ' min' : '') +
    ' · ' + portions + ' porciones</p>' +
    (src && recipe.mediaType !== 'video' && !src.startsWith('fs:')
      ? '<img src="' + esc(src) + '" alt="">' : '') +
    '<h2>Ingredientes</h2><ul>' +
    parseLines(scaledIngredients(recipe, portions)).map(l => '<li>' + esc(l) + '</li>').join('') +
    '</ul><h2>Preparación</h2><ol>' +
    parseLines(recipe.pasos).map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
    (recipe.notaFinal ? '<h2>Nota</h2><p>' + esc(recipe.notaFinal) + '</p>' : '') +
    '<footer>Mi Recetario v' + CONFIG.APP_VERSION + ' · ' + esc(AI_CREDIT) + '</footer></body></html>');
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 350);
}
async function deleteWithUndo(label, removeFn, restoreFn) {
  const go = await Modal.confirm('Eliminar ' + label,
    'Podrás deshacerlo unos segundos después de eliminarlo.', 'Eliminar');
  if (!go) return false;
  removeFn();
  await Storage.save();
  render();
  Toast.show(label + ' eliminado', Icons.trash, {
    actionLabel: 'Deshacer', duration: 8000,
    onAction: async () => { restoreFn(); await Storage.save(); render(); }
  });
  return true;
}
function openRecipe(id) {
  if (!recipeById(id)) return;
  State.currentRecipeId = id;
  touchRecent(id);
  goView('detail');
}
function manageCategories() {
  if (State.view === 'editor' && editorDraft && byId('recipeForm')) {
    readEditorDraft(); persistEditorDraft();
  }
  goView('settings', { keepScroll: true });
  const slot = document.createElement('div');
  slot.innerHTML = '<section class="card pad" id="catManager" style="margin-bottom:18px">' +
    '<h2 style="font-family:var(--font-display);margin:0 0 14px">Categorías</h2>' +
    State.categories.map(c => {
      const n = State.recipes.filter(r => r.categoriaId === c.id).length;
      return '<div class="list-row"><span class="grow"><span class="t">' + esc(c.nombre) + '</span>' +
        '<span class="d" style="display:block">' + n + (n === 1 ? ' receta' : ' recetas') + '</span></span>' +
        '<button type="button" class="icon-btn" data-action="cat-rename" data-id="' + esc(c.id) + '" aria-label="Renombrar ' + esc(c.nombre) + '">' + Icons.edit + '</button>' +
        '<button type="button" class="icon-btn" data-action="cat-delete" data-id="' + esc(c.id) + '" aria-label="Eliminar ' + esc(c.nombre) + '">' + Icons.trash + '</button></div>';
    }).join('') +
    '<form id="catAddForm" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
    '<input id="catAddInput" class="input" maxlength="60" style="flex:1;min-width:180px" placeholder="Nueva categoría: Antojos, Bebidas…" aria-label="Nueva categoría">' +
    '<button type="submit" class="btn btn-primary">' + Icons.plus + ' Añadir</button></form>' +
    (editorDraft ? '<div style="margin-top:14px"><button type="button" class="btn btn-soft" data-action="nav" data-view="editor">' +
      Icons.back + ' Volver al editor</button></div>' : '') +
    '</section>';
  const view = byId('viewRoot').querySelector('.view');
  view.insertBefore(slot.firstChild, view.children[1] || null);
  const form = byId('catAddForm');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = byId('catAddInput').value.trim();
    if (!name) return;
    State.categories.push({ id: generateId('c'), nombre: name.slice(0, 60) });
    await Storage.save();
    manageCategories();
    Toast.show('Categoría creada', Icons.check);
  });
  const mgr = byId('catManager');
  if (mgr) mgr.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function handleActionClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.tagName === 'A') {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    e.preventDefault();
  }
  const action = el.dataset.action;
  const id = el.dataset.id;
  if (typeof Mascot !== 'undefined') Mascot.reactFor(action, el);
  const recipe = id ? recipeById(id) : State.recipe;
  switch (action) {
    case 'nav': goView(el.dataset.view); break;
    case 'open-recipe': openRecipe(id); break;
    case 'toggle-fav': {
      e.stopPropagation();
      if (recipe) {
        recipe.favorito = !recipe.favorito;
        await Storage.save();
        render();
      }
      break;
    }
    case 'surprise': {
      if (!State.recipes.length) break;
      const pick = State.recipes[Math.floor(Math.random() * State.recipes.length)];
      openRecipe(pick.id);
      break;
    }
    case 'filter-cat':
      State.filterCat = id; State.filterFav = id === 'fav';
      if (State.view === 'home') goView('recipes'); else render();
      break;
    case 'filter-toggle':
      if (id === 'fast') State.filterFast = !State.filterFast;
      if (id === 'photo') State.filterPhoto = !State.filterPhoto;
      render();
      break;
    case 'filter-tag':
      State.filterTag = State.filterTag === id ? '' : id;
      render();
      break;
    case 'clear-search': State.search = ''; render(); break;
    case 'clear-filters':
      State.search = ''; State.filterCat = 'all'; State.filterFav = false;
      State.filterFast = false; State.filterPhoto = false; State.filterTag = ''; State.pantry = '';
      render();
      break;
    case 'view-mode':
      State.extras.viewMode = el.dataset.mode;
      Storage.saveDebounced(); render();
      break;
    case 'new-recipe': {
      if (editorDraft && draftHasContent(editorDraft) && editorIsDirty() && !editorDraft.id) {
        goView('editor'); // retoma el borrador en vez de pisarlo
        Toast.show('Retomé tu borrador sin terminar', Icons.edit);
        break;
      }
      if (editorDraft && draftHasContent(editorDraft) && editorIsDirty()) {
        const replace = await Modal.confirm('Tienes un borrador sin terminar',
          '«' + (editorDraft.nombre || 'Sin nombre') + '» está a medio editar. ' +
          'Si empiezas una receta nueva, ese borrador se descarta.',
          'Descartar y empezar');
        if (!replace) { goView('editor'); break; }
      }
      setEditorDraft(newDraft(null));
      goView('editor');
      break;
    }
    case 'edit-recipe': {
      if (editorDraft && editorDraft.id === (recipe && recipe.id) && editorIsDirty()) {
        goView('editor'); // retoma la edición en curso de esta misma receta
        break;
      }
      if (editorDraft && draftHasContent(editorDraft) && editorIsDirty()) {
        const replace = await Modal.confirm('Tienes un borrador sin terminar',
          '«' + (editorDraft.nombre || 'Sin nombre') + '» está a medio editar. ' +
          'Si editas otra receta, ese borrador se descarta.',
          'Descartar y editar');
        if (!replace) { goView('editor'); break; }
      }
      setEditorDraft(newDraft(recipe));
      goView('editor');
      break;
    }
    case 'draft-resume':
      goView('editor');
      break;
    case 'draft-discard': {
      const go = await Modal.confirm('Descartar borrador',
        'Se borra la receta sin terminar. Esto no toca tus recetas guardadas.',
        'Eliminar borrador');
      if (go) { clearEditorDraft(); render(); }
      break;
    }
    case 'editor-cancel': {
      if (byId('recipeForm')) readEditorDraft();
      if (editorDraft && draftHasContent(editorDraft) && editorIsDirty()) {
        const discard = await Modal.confirm('¿Descartar los cambios?',
          'Tu borrador se guarda solo: si cancelas sin descartar, podrás ' +
          'seguir editando luego desde el inicio.',
          'Descartar cambios', 'Guardar borrador');
        if (!discard) {
          persistEditorDraft();
          goView(editorDraft.id && State.currentRecipeId ? 'detail' : 'home');
          break;
        }
      }
      clearEditorDraft();
      goView(State.currentRecipeId && recipeById(State.currentRecipeId) ? 'detail' : 'recipes');
      break;
    }
    case 'editor-remove-photo':
      readEditorDraft();
      editorDraft.fotoPath = ''; delete editorDraft.mediaType;
      persistEditorDraft();
      render();
      break;
    case 'step-photo-remove': {
      readEditorDraft();
      const i = parseInt(el.dataset.index, 10);
      if (editorDraft.stepPhotos[i] !== undefined) editorDraft.stepPhotos[i] = '';
      persistEditorDraft();
      render();
      break;
    }
    case 'timer-add-row': {
      readEditorDraft();
      editorDraft.timers.push({ id: generateId('t'), name: '', durationSeconds: 300, remainingSeconds: 300, running: false, endAt: 0 });
      persistEditorDraft();
      render();
      break;
    }
    case 'timer-remove-row': {
      readEditorDraft();
      const rows = $$('#timersEditor .timer-edit-row');
      const idx = rows.indexOf(el.closest('.timer-edit-row'));
      if (idx >= 0) editorDraft.timers.splice(idx, 1);
      persistEditorDraft();
      render();
      break;
    }
    case 'paste-parse': {
      const parsed = parsePastedRecipe(byId('pasteText').value);
      if (!parsed.nombre && !parsed.ingredientes.length && !parsed.pasos.length) {
        Toast.show('No pude separar ese texto. Revisa el formato.', Icons.warn);
        break;
      }
      readEditorDraft();
      if (parsed.nombre) editorDraft.nombre = parsed.nombre;
      if (parsed.ingredientes.length) editorDraft.ingredientes = parsed.ingredientes.join('\n');
      if (parsed.pasos.length) editorDraft.pasos = parsed.pasos.join('\n');
      persistEditorDraft();
      render();
      Toast.show('Receta separada: revisa y guarda', Icons.sparkle);
      break;
    }
    case 'portions': {
      if (recipe) {
        setPortions(recipe, currentPortions(recipe) + parseInt(el.dataset.delta, 10));
        render();
      }
      break;
    }
    case 'portions-mult': {
      if (recipe) {
        setPortions(recipe, Math.max(1, Math.round(recipe.porciones * parseFloat(el.dataset.mult))));
        render();
      }
      break;
    }
    case 'toggle-step': {
      if (recipe) {
        const i = parseInt(el.dataset.index, 10);
        recipe.stepDone[i] = !recipe.stepDone[i];
        await Storage.save();
        render();
      }
      break;
    }
    case 'reset-steps':
      if (recipe) {
        recipe.stepDone = recipe.stepDone.map(() => false);
        State.extras.checkedIngredients[recipe.id] = [];
        await Storage.save();
        render();
      }
      break;
    case 'add-shopping': {
      if (recipe) {
        const res = addIngredientsToShopping(recipe, currentPortions(recipe));
        await Storage.save();
        Toast.show(res.total + ' ingredientes en tu compra' +
          (res.merged ? ' (' + res.merged + ' sumados a los que ya tenías)' : ''),
          Icons.cart, {
          actionLabel: 'Ver lista', onAction: () => goView('shopping')
        });
        render();
      }
      break;
    }
    case 'share-recipe': if (recipe) shareText(recipe.nombre, recipeShareText(recipe)); break;
    case 'print-recipe': if (recipe) printRecipe(recipe); break;
    case 'duplicate-recipe': {
      if (recipe) {
        const copy = clone(recipe);
        copy.id = generateId('r');
        copy.nombre = recipe.nombre + ' (copia)';
        copy.stepDone = copy.stepDone.map(() => false);
        const idx = State.recipes.findIndex(r => r.id === recipe.id);
        State.recipes.splice(idx + 1, 0, copy);
        await Storage.save();
        openRecipe(copy.id);
        Toast.show('Receta duplicada', Icons.copy);
      }
      break;
    }
    case 'delete-recipe': {
      if (!recipe) break;
      const idx = State.recipes.findIndex(r => r.id === recipe.id);
      const removed = clone(recipe);
      const removedAttempts = clone(State.attempts);
      const removedExtras = clone(State.extras);
      const ok = await deleteWithUndo('«' + recipe.nombre + '»',
        () => {
          State.extras.trash = purgeTrash(State.extras.trash)
            .filter(e => e.recipe.id !== recipe.id);
          State.extras.trash.unshift({
            recipe: clone(recipe), deletedAt: new Date().toISOString()
          });
          State.recipes = State.recipes.filter(r => r.id !== recipe.id);
          State.attempts = State.attempts.filter(a => a.recipeId !== recipe.id);
          DAYS.forEach(([day]) => {
            State.extras.plan[day] = (State.extras.plan[day] || [])
              .filter(e => e.recipeId !== recipe.id);
          });
          State.extras.recent = State.extras.recent.filter(x => x !== recipe.id);
          delete State.extras.checkedIngredients[recipe.id];
          if (State.extras.cookSession && State.extras.cookSession.recipeId === recipe.id)
            State.extras.cookSession = null;
        },
        () => {
          State.recipes.splice(Math.min(idx, State.recipes.length), 0, removed);
          State.attempts = removedAttempts;
          State.extras = removedExtras;
        });
      if (ok) goView('recipes');
      break;
    }
    case 'attempt-form': {
      const slot = byId('attemptFormSlot');
      if (slot) {
        slot.innerHTML = attemptFormHtml(id || State.currentRecipeId);
        bindAttemptForm(id || State.currentRecipeId);
        slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      break;
    }
    case 'attempt-cancel': {
      const slot = byId('attemptFormSlot');
      if (slot) slot.innerHTML = '';
      const cookSlot = byId('cookFinishSlot');
      if (cookSlot) cookSlot.innerHTML = '';
      break;
    }
    case 'delete-attempt': {
      const idx = State.attempts.findIndex(a => a.id === id);
      if (idx < 0) break;
      const removed = clone(State.attempts[idx]);
      await deleteWithUndo('intento',
        () => { State.attempts = State.attempts.filter(a => a.id !== id); },
        () => { State.attempts.splice(Math.min(idx, State.attempts.length), 0, removed); });
      break;
    }
    case 'start-recipe-timer':
      Timers.add(el.dataset.name, parseInt(el.dataset.seconds, 10), State.currentRecipeId);
      break;
    case 'start-detected-timer':
      Timers.add(el.dataset.name || 'Temporizador', parseInt(el.dataset.seconds, 10), Cook.active ? Cook.recipeId : State.currentRecipeId);
      if (Cook.active) Cook.render();
      break;
    case 'quick-timer':
      Timers.add(Cook.recipe ? Cook.recipe.nombre : 'Temporizador',
        parseInt(el.dataset.minutes, 10) * 60, Cook.recipeId);
      byId('cookPanelSlot').innerHTML = '';
      if (Cook.active) Cook.render();
      break;
    case 'timer-toggle': Timers.toggle(id); break;
    case 'timer-remove': Timers.remove(id); break;
    case 'cook': Cook.start(id, false); break;
    case 'cook-resume': {
      const s = State.extras.cookSession;
      if (s) Cook.start(s.recipeId, true);
      break;
    }
    case 'cook-discard':
      State.extras.cookSession = null;
      await Storage.save();
      render();
      break;
    case 'cook-next': Cook.next(); break;
    case 'cook-prev': Cook.prev(); break;
    case 'cook-goto': Cook.goto(parseInt(el.dataset.index, 10)); break;
    case 'cook-exit': Cook.exit(false); break;
    case 'cook-read': Cook.readStep(); break;
    case 'cook-voice': Cook.toggleListening(); break;
    case 'cook-ingredients': Cook.ingredientsPanel(); break;
    case 'cook-all-steps': Cook.allStepsPanel(); break;
    case 'cook-quick-timer': Cook.quickTimerPanel(); break;
    case 'cook-panel-close': byId('cookPanelSlot').innerHTML = ''; break;
    case 'cook-finish-skip': Cook.exit(true); break;
    case 'shop-delete':
      State.extras.shopping = State.extras.shopping.filter(i => i.id !== id);
      await Storage.save(); render();
      break;
    case 'shop-clear-checked':
      State.extras.shopping = State.extras.shopping.filter(i => !i.checked);
      await Storage.save(); render();
      break;
    case 'shop-clear-all': {
      const backup = clone(State.extras.shopping);
      await deleteWithUndo('lista de compras',
        () => { State.extras.shopping = []; },
        () => { State.extras.shopping = backup; });
      break;
    }
    case 'share-shopping': {
      const pending = State.extras.shopping.filter(i => !i.checked);
      if (!pending.length) { Toast.show('No queda nada por comprar', Icons.check); break; }
      shareText('Lista de compras',
        'Lista de compras\n' + groupShoppingByAisle(pending).map(g =>
          '\n' + g.aisle + ':\n' + g.items.map(i => '☐ ' + i.texto).join('\n')).join('\n'));
      break;
    }
    case 'plan-add': {
      const day = el.dataset.day;
      const sel = byId('planSelect-' + day);
      const r = sel && recipeById(sel.value);
      if (r) {
        State.extras.plan[day].push({ recipeId: r.id, porciones: currentPortions(r) });
        recordPlanSnapshot();
        await Storage.save(); render();
      }
      break;
    }
    case 'plan-remove':
      State.extras.plan[el.dataset.day].splice(parseInt(el.dataset.index, 10), 1);
      recordPlanSnapshot();
      await Storage.save(); render();
      break;
    case 'plan-clear': {
      const backup = clone(State.extras.plan);
      await deleteWithUndo('plan semanal',
        () => { DAYS.forEach(([d]) => { State.extras.plan[d] = []; }); recordPlanSnapshot(); },
        () => { State.extras.plan = backup; recordPlanSnapshot(); });
      break;
    }
    case 'plan-to-shopping': {
      const hasPlan = DAYS.some(([day]) => (State.extras.plan[day] || []).length);
      if (!hasPlan) { Toast.show('Tu semana está vacía: asigna recetas primero', Icons.calendar); break; }
      // Regenerar reemplaza lo pendiente del plan: nunca duplica la semana.
      State.extras.shopping = State.extras.shopping
        .filter(i => i.checked || i.fuente !== 'plan');
      let total = 0, merged = 0;
      DAYS.forEach(([day, label]) => {
        (State.extras.plan[day] || []).forEach(entry => {
          const r = recipeById(entry.recipeId);
          if (!r) return;
          const res = addIngredientsToShopping(r, entry.porciones,
            label + ' · ' + r.nombre, 'plan');
          total += res.total; merged += res.merged;
        });
      });
      await Storage.save();
      goView('shopping');
      Toast.show('Compra de la semana lista: ' + total + ' ingredientes' +
        (merged ? ', ' + merged + ' sumados entre recetas' : ''), Icons.cart);
      break;
    }
    case 'note-new': State.editingNoteId = null; goView('noteEditor'); break;
    case 'note-open': State.editingNoteId = id; goView('noteEditor'); break;
    case 'note-delete': {
      const idx = State.notes.findIndex(n => n.id === id);
      if (idx < 0) break;
      const removed = clone(State.notes[idx]);
      const ok = await deleteWithUndo('nota',
        () => { State.notes = State.notes.filter(n => n.id !== id); },
        () => { State.notes.splice(Math.min(idx, State.notes.length), 0, removed); });
      if (ok) goView('journal');
      break;
    }
    case 'manage-categories': manageCategories(); break;
    case 'cat-rename': {
      const cat = State.categories.find(c => c.id === id);
      if (!cat) break;
      const name = window.prompt('Nuevo nombre para la categoría', cat.nombre);
      if (name && name.trim()) {
        cat.nombre = name.trim().slice(0, 60);
        await Storage.save();
        manageCategories();
      }
      break;
    }
    case 'cat-delete': {
      const cat = State.categories.find(c => c.id === id);
      if (!cat) break;
      const n = State.recipes.filter(r => r.categoriaId === id).length;
      const go = await Modal.confirm('Eliminar categoría',
        '«' + cat.nombre + '» tiene ' + n + (n === 1 ? ' receta' : ' recetas') +
        '. Las recetas no se borran: quedan sin categoría.', 'Eliminar');
      if (!go) break;
      State.categories = State.categories.filter(c => c.id !== id);
      State.recipes.forEach(r => { if (r.categoriaId === id) r.categoriaId = ''; });
      await Storage.save();
      manageCategories();
      break;
    }
    case 'set-theme': applyTheme(el.dataset.theme); render(); break;
    case 'set-palette':
      State.extras.palette = el.dataset.palette; applyAppearance(); Storage.save(); render(); break;
    case 'set-ui':
      State.extras.uiStyle = el.dataset.ui; applyAppearance(); Storage.save(); render(); break;
    case 'set-font':
      State.extras.fontStyle = el.dataset.font; applyAppearance(); Storage.save(); render(); break;
    case 'set-bg':
      State.extras.bgStyle = el.dataset.bg; applyAppearance(); Storage.save(); render(); break;
    case 'set-card-size':
      State.extras.cardSize = el.dataset.size; applyAppearance(); Storage.save(); render(); break;
    case 'set-start-view':
      State.extras.startView = el.dataset.view; Storage.save(); render();
      Toast.show('Al abrir irás a esa vista', Icons.check); break;
    case 'set-photo-shape':
      State.extras.photoShape = el.dataset.shape; applyAppearance(); Storage.save(); render(); break;
    case 'set-cook-text':
      State.extras.cookText = el.dataset.size; applyAppearance(); Storage.save(); render(); break;
    case 'check-update': {
      Toast.show('Buscando actualización…', Icons.refresh || Icons.check);
      const found = window.__mrCheckUpdate ? await window.__mrCheckUpdate().catch(() => false) : false;
      if (!found) Toast.show('Ya tienes la última versión disponible (v' + CONFIG.APP_VERSION + ')', Icons.check);
      break;
    }
    case 'start-tour': Tour.start(); break;
    case 'tut-track': State.tutTrack = el.dataset.track; render(); break;
    case 'tut-filter': State.tutFilter = el.dataset.filter; render(); break;
    case 'tut-clear': State.tutSearch = ''; State.tutTrack = 'all'; State.tutFilter = 'all'; render(); break;
    case 'tutorial-continue': {
      State.tutSearch = ''; State.tutTrack = 'all'; State.tutFilter = 'all'; render();
      const card = byId('tut-' + el.dataset.id);
      if (card) { card.open = true; card.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      break;
    }
    case 'mascot': Mascot.tap(); break;
    case 'mascot-tip': Mascot.tip(true); break;
    case 'mascot-tutorials': Mascot.hideBubble(); goView('tutorials'); break;
    case 'mascot-hide': State.extras.mascot = false; Storage.save(); Mascot.sync(); Toast.show('Foquita oculta: vuelve a traerla en Ajustes → Apariencia', Icons.check); break;
    case 'tutorial-video': {
      const box = el.closest('.tutorial-video');
      if (box) box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(el.dataset.yt) + '?autoplay=1&rel=0" title="Video del tutorial" ' +
        'allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
      break;
    }
    case 'tutorial-done': {
      State.extras.tutorialsDone = tutorialDone();
      const id = el.dataset.id;
      if (State.extras.tutorialsDone[id]) delete State.extras.tutorialsDone[id];
      else {
        State.extras.tutorialsDone[id] = true;
        Mascot.celebrate();
        const all = TUTORIALS.every(t => State.extras.tutorialsDone[t.id]);
        Toast.show(all ? '🎉 ¡Todos los tutoriales completados! La foquita está orgullosa'
          : 'Tutorial completado 🎓', Icons.check);
      }
      Storage.save(); render();
      break;
    }
    case 'feedback-type': State.feedbackType = el.dataset.type; render(); break;
    case 'feedback-email': case 'feedback-github': case 'feedback-gmail': case 'feedback-copy': {
      const type = State.feedbackType === 'idea' ? 'Idea' : 'Error';
      const title = (byId('feedbackTitle')?.value || '').trim() || (type === 'Idea' ? 'Idea de mejora' : 'Reporte de error');
      const bodyText = (byId('feedbackBody')?.value || '').trim();
      const body = bodyText + '\n\n---\nMi Recetario v' + CONFIG.APP_VERSION +
        ' · ' + navigator.userAgent;
      if (action === 'feedback-copy') {
        const text = '[' + type + '] ' + title + '\n\n' + body;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => Toast.show('Reporte copiado: pégalo en tu correo para mi-recetario-app@googlegroups.com', Icons.check),
            () => Toast.show('No se pudo copiar', Icons.warn));
        } else Toast.show('Tu navegador no permite copiar así', Icons.warn);
      } else if (action === 'feedback-gmail') {
        window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' +
          encodeURIComponent('mi-recetario-app@googlegroups.com') +
          '&su=' + encodeURIComponent('[' + type + '] ' + title) +
          '&body=' + encodeURIComponent(body), '_blank', 'noopener');
      } else if (action === 'feedback-email') {
        window.location.href = 'mailto:mi-recetario-app@googlegroups.com?subject=' +
          encodeURIComponent('[' + type + '] ' + title) + '&body=' + encodeURIComponent(body);
      } else {
        window.open('https://github.com/gutydev85/mis-recetas/issues/new?title=' +
          encodeURIComponent('[' + type + '] ' + title) + '&body=' + encodeURIComponent(body),
          '_blank', 'noopener');
      }
      break;
    }
    case 'clear-custom-color':
      State.extras.customColor = ''; applyAppearance(); Storage.save(); render(); break;
    case 'setting-toggle': {
      const key = el.dataset.key;
      const now = el.getAttribute('aria-checked') === 'true';
      if (key === 'sound') AudioEngine.enabled = !now;
      if (key === 'animations') { State.extras.animations = !now; applyAppearance(); Storage.save(); }
      if (key === 'shadows') { State.extras.shadows = !now; applyAppearance(); Storage.save(); }
      if (key === 'tutorials-nav') { State.extras.showTutorialsNav = !now; Storage.save(); }
      if (key === 'mascot') { State.extras.mascot = !now; Storage.save(); Mascot.sync(); }
      if (key.startsWith('home-')) {
        State.extras.homeSections = State.extras.homeSections || {};
        State.extras.homeSections[key.slice(5)] = !now; Storage.save();
      }
      if (key === 'cloud-remember') {
        CloudDrive.setRemember(!now);
        Toast.show(!now
          ? (CloudDrive.signedIn()
            ? 'Sesión recordada en este dispositivo'
            : 'Al iniciar sesión, se recordará en este dispositivo')
          : 'Ya no se recordará la sesión', Icons.check);
      }
      if (key === 'cloud-auto') {
        CloudDrive.setAuto(!now);
        Toast.show(!now
          ? (CloudDrive.signedIn()
            ? 'Guardado automático activado'
            : 'Guardado automático activado: funcionará al iniciar sesión')
          : 'Guardado automático desactivado', Icons.check);
        if (!now && CloudDrive.signedIn()) CloudDrive.scheduleAutoSave();
      }
      if (key === 'autoread') lsSet(CONFIG.STORAGE_KEYS.autoRead, String(!now));
      if (key === 'voice') {
        if (now) {
          VoiceService.setEnabled(false);
          VoiceService.lastMessage = 'Comandos de voz desactivados.';
          if (Cook.listening) Cook.stopListening();
        } else if (!VoiceService.checking) {
          VoiceService.checking = true;
          VoiceService.lastMessage = 'Comprobando la conexión de voz…';
          const probing = VoiceService.probe(msg => {
            VoiceService.lastMessage = msg;
            render();
          });
          render();
          const result = await probing;
          VoiceService.checking = false;
          VoiceService.setEnabled(result.ok, result.mode);
          VoiceService.lastMessage = result.message;
          Toast.show(result.ok ? 'Comandos de voz activados' : 'No se pudo activar la voz',
            result.ok ? Icons.check : Icons.warn);
        }
      }
      if (key === 'notifications') {
        if (!now && 'Notification' in window) {
          const perm = await Notification.requestPermission().catch(() => 'denied');
          if (perm !== 'granted') {
            Toast.show('Sin permiso no puedo avisarte fuera de la app', Icons.warn);
            render();
            break;
          }
        } else if (!now) {
          Toast.show('Tu navegador no soporta notificaciones', Icons.warn);
          break;
        }
        lsSet(CONFIG.STORAGE_KEYS.notifications, String(!now));
      }
      render();
      break;
    }
    case 'folder-toggle': {
      if (FileStorage.active) {
        await FileStorage.deactivate();
        Toast.show('Datos de vuelta en el navegador', Icons.folder);
      } else {
        const ok = await FileStorage.activate();
        if (ok) Toast.show('Guardando en la carpeta ' + FileStorage.dirName, Icons.folder);
      }
      render();
      break;
    }
    case 'folder-reauth': await FileStorage.reauthorize(); render(); break;
    case 'export': DataIO.export(); break;
    case 'backup-snooze':
      lsSet(CONFIG.STORAGE_KEYS.backupSnooze, String(Date.now() + 7 * DAY_MS));
      render();
      Toast.show('Te lo recuerdo en una semana', Icons.clock);
      break;
    case 'clear-pantry': State.pantry = ''; render(); break;
    case 'trash-restore': {
      const restored = restoreTrashEntry(State.extras.trash, id,
        State.recipes.map(r => r.id));
      if (!restored) { Toast.show('Esa receta ya no está en la papelera', Icons.warn); break; }
      State.extras.trash = restored.trash;
      State.recipes.push(restored.recipe);
      Storage.normalizeAll();
      await Storage.save(); render();
      Toast.show('Receta restaurada: ' + restored.recipe.nombre, Icons.check);
      break;
    }
    case 'trash-delete': {
      const entry = (State.extras.trash || []).find(e => e.recipe.id === id);
      if (!entry) break;
      const go = await Modal.confirm('Borrar definitivo',
        '«' + (entry.recipe.nombre || 'Sin nombre') +
        '» se eliminará para siempre. Esto no se puede deshacer.', 'Eliminar');
      if (!go) break;
      State.extras.trash = State.extras.trash.filter(e => e.recipe.id !== id);
      await Storage.save(); render();
      Toast.show('Receta eliminada definitivamente', Icons.trash);
      break;
    }
    case 'plan-repeat': {
      const prev = previousWeekPlan(State.extras.planHistory);
      if (!prev) {
        Toast.show('No hay plan de la semana anterior guardado todavía. ' +
          'Arma esta semana y la próxima podrás repetirla.', Icons.calendar);
        break;
      }
      if (planHasEntries(State.extras.plan)) {
        const go = await Modal.confirm('Repetir la semana anterior',
          'Tu plan de esta semana se reemplaza con el de la semana anterior. ¿Continuar?',
          'Repetir plan');
        if (!go) break;
      }
      State.extras.plan = prev;
      recordPlanSnapshot();
      await Storage.save(); render();
      Toast.show('Plan de la semana anterior copiado', Icons.calendar, {
        actionLabel: 'Generar compra',
        onAction: () => {
          const btn = document.querySelector('[data-action="plan-to-shopping"]');
          if (btn) btn.click();
        }
      });
      break;
    }
    case 'cloud-save-client': {
      const input = byId('cloudClientId');
      const value = input ? input.value.trim() : '';
      if (value) lsSet(CONFIG.STORAGE_KEYS.cloudClientId, value);
      else lsDel(CONFIG.STORAGE_KEYS.cloudClientId);
      CloudDrive.lastMessage = value
        ? 'Client ID propio guardado. Ya puedes iniciar sesión con Google.'
        : 'Usando el Client ID integrado de la app. Solo inicia sesión.';
      render();
      break;
    }
    case 'cloud-signin': case 'cloud-sync': case 'cloud-upload':
    case 'cloud-download': {
      if (CloudDrive.busy) break;
      CloudDrive.busy = true;
      try {
        if (action === 'cloud-signin') await CloudDrive.signIn();
        else if (action === 'cloud-sync') await CloudDrive.sync();
        else if (action === 'cloud-upload') await CloudDrive.upload(false);
        else await CloudDrive.download();
        if (CloudDrive.lastMessage)
          Toast.show(CloudDrive.lastMessage, Icons.check);
      } catch (err) {
        CloudDrive.lastMessage = err.message || 'Algo salió mal con Google Drive.';
        Toast.show(CloudDrive.lastMessage, Icons.warn);
      } finally {
        CloudDrive.busy = false;
        if (State.view === 'settings') render();
      }
      break;
    }
    case 'cloud-signout':
      CloudDrive.signOut();
      render();
      Toast.show('Sesión de Google cerrada', Icons.check);
      break;
    case 'import': byId('importInput').click(); break;
    case 'clear-all': {
      const snapshot = clone(Storage.snapshot());
      const go = await Modal.confirm('Borrar todo',
        'Esto eliminará TODAS las recetas, categorías, intentos, notas, plan y lista de compras. Podrás deshacerlo unos segundos.',
        'Borrar todo');
      if (!go) break;
      State.categories = []; State.recipes = []; State.attempts = []; State.notes = [];
      State.extras = defaultExtras(); State.portionsMap = {};
      clearEditorDraft();
      await Storage.save();
      goView('home', { replace: true });
      Toast.show('Todos los datos eliminados', Icons.trash, {
        actionLabel: 'Deshacer', duration: 9000,
        onAction: async () => {
          Storage.apply(snapshot);
          Storage.normalizeAll();
          await Storage.save();
          render();
          Toast.show('Datos restaurados', Icons.check);
        }
      });
      break;
    }
    case 'install': promptInstall(); break;
  }
}
document.addEventListener('click', e => {
  handleActionClick(e).catch(err => {
    console.error('Error en la acción', err);
    Toast.show('Algo salió mal. Tus datos siguen guardados.', Icons.warn);
  });
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'noteForm') return;
  e.preventDefault();
  const title = byId('noteTitle').value.trim();
  const content = byId('noteContent').value;
  if (!title) { Toast.show('Ponle un título a la nota', Icons.warn); return; }
  if (State.editingNoteId) {
    const note = State.notes.find(n => n.id === State.editingNoteId);
    if (note) { note.title = title; note.content = content; }
  } else {
    State.notes.push({ id: generateId('n'), title, content, date: new Date().toISOString() });
  }
  await Storage.save();
  goView('journal');
  Toast.show('Nota guardada', Icons.check);
});
document.addEventListener('keydown', e => {
  if (!byId('modalOverlay').hidden) {
    if (e.key === 'Escape') Modal.close(false);
    if (e.key === 'Tab') {
      const btns = [byId('modalCancelBtn'), byId('modalConfirmBtn')];
      const idx = btns.indexOf(document.activeElement);
      e.preventDefault();
      btns[(idx + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
    }
    return;
  }
  if (Cook.active) {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); Cook.next(); }
    else if (e.key === 'ArrowLeft') Cook.prev();
    else if (e.key === 'Escape') Cook.exit(false);
  }
});
byId('modalCancelBtn').addEventListener('click', () => Modal.close(false));
byId('modalConfirmBtn').addEventListener('click', () => Modal.close(true));
byId('modalOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) Modal.close(false);
});
byId('importInput').addEventListener('change', e => {
  DataIO.importFile(e.target.files[0]);
  e.target.value = '';
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Cook.active) Cook.acquireWakeLock();
});

/* ================= PWA: instalación y actualización ================= */
async function promptInstall() {
  if (State.deferredPrompt) {
    State.deferredPrompt.prompt();
    const choice = await State.deferredPrompt.userChoice.catch(() => null);
    if (choice && choice.outcome === 'accepted') byId('installBanner').hidden = true;
    State.deferredPrompt = null;
    return;
  }
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  Toast.show(isIos
    ? 'En Safari: Compartir → Añadir a pantalla de inicio'
    : 'Usa el menú del navegador: Instalar app / Añadir a pantalla de inicio', Icons.download);
}
function setupPWA() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    State.deferredPrompt = e;
    const dismissed = parseInt(lsGet(CONFIG.STORAGE_KEYS.installDismissed) || '0', 10);
    if (Date.now() - dismissed > 14 * 86400000) byId('installBanner').hidden = false;
  });
  byId('installBtn').addEventListener('click', promptInstall);
  byId('installDismiss').addEventListener('click', () => {
    byId('installBanner').hidden = true;
    lsSet(CONFIG.STORAGE_KEYS.installDismissed, String(Date.now()));
  });
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(window.location.protocol)) return;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    const showUpdate = worker => {
      if (!worker) return;
      byId('updateBanner').hidden = false;
      byId('updateBtn').onclick = () => {
        worker.postMessage({ type: 'SKIP_WAITING' });
        byId('updateBanner').hidden = true;
      };
      byId('updateDismiss').onclick = () => { byId('updateBanner').hidden = true; };
    };
    if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate(worker);
      });
    });
    // Buscar versión nueva al abrir, al volver a la pestaña y cada hora:
    // sin esto, el navegador puede tardar en notar la actualización.
    const checkUpdate = () => { reg.update().catch(() => {}); };
    checkUpdate();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkUpdate();
    });
    setInterval(checkUpdate, 3600000);
    window.__mrCheckUpdate = async () => {
      await reg.update();
      if (reg.waiting && navigator.serviceWorker.controller) { showUpdate(reg.waiting); return true; }
      return false;
    };
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }).catch(err => console.warn('Service worker no registrado', err));
}

/* ================= Arranque ================= */
async function init() {
  applyTheme(lsGet(CONFIG.STORAGE_KEYS.theme) || 'light');
  applyAppearance();
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onSystemTheme = () => {
      if (lsGet(CONFIG.STORAGE_KEYS.theme) === 'system') applyTheme('system');
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemTheme);
    else if (mq.addListener) mq.addListener(onSystemTheme);
  }
  State.sortMode = lsGet(CONFIG.STORAGE_KEYS.sort) || 'original';
  try { State.portionsMap = JSON.parse(lsGet(CONFIG.STORAGE_KEYS.portions) || '{}') || {}; }
  catch (e) { State.portionsMap = {}; }
  if (!isPlainObject(State.portionsMap)) State.portionsMap = {};
  try {
    await FileStorage.init();
    await Storage.load();
    Timers.load();
  } catch (err) {
    console.error('Error al cargar los datos', err);
    try { Storage.normalizeAll(); } catch (e) {}
    setTimeout(() => Toast.show('Hubo un problema cargando tus datos. Exporta un respaldo si puedes.', Icons.warn), 600);
  }
  recordPlanSnapshot();
  restoreEditorDraft();
  $$('[data-app-version]').forEach(el => { el.textContent = 'v' + CONFIG.APP_VERSION; });
  // Atajos del manifest y enlaces profundos
  const params = new URLSearchParams(window.location.search);
  let initialRoute = null;
  if (params.get('accion') === 'nueva-receta') initialRoute = { view: 'editor', editorId: '' };
  else if (params.get('vista') === 'favoritos') {
    State.filterCat = 'fav'; State.filterFav = true; initialRoute = { view: 'recipes' };
  } else if (params.get('vista') === 'compras') initialRoute = { view: 'shopping' };
  else if (params.get('vista') === 'semana') initialRoute = { view: 'planner' };
  else if (window.location.hash) initialRoute = parseRoute(window.location.hash);
  else if (State.extras.startView && State.extras.startView !== 'home')
    initialRoute = { view: State.extras.startView };
  byId('app').hidden = false;
  if (initialRoute) applyRoute(initialRoute);
  else render();
  try {
    window.history.replaceState(null, '',
      window.location.pathname + routeHash());
  } catch (e) {}
  window.addEventListener('hashchange', () => applyRoute());
  setupPWA();
  // Nube opcional: si la persona pidió mantener sesión, renovar en
  // silencio sin bloquear el arranque ni mostrar errores.
  CloudDrive.trySilentSignIn().then(ok => {
    if (ok && State.view === 'settings') render();
  }).catch(() => {});
  setTimeout(() => {
    const splash = byId('splash');
    splash.classList.add('hide');
    setTimeout(() => splash.remove(), 500);
  }, 450);
}
/* Superficie pública (también sirve para pruebas automáticas) */
window.App = {
  state: State, storage: Storage, dataIO: DataIO, timers: Timers, cook: Cook,
  scaleIngredientsText, parseQuantity, formatQty, detectStepTimers,
  parseShoppingLine, formatShoppingLine, mergeShoppingLine, parseVoiceCommand,
  voiceEnabled: () => VoiceService.enabled(),
  addIngredientsToShopping, parseRoute, routeHash, recipeCardHtml,
  backupReminderDue, purgeTrash, restoreTrashEntry, parsePantryInput,
  pantryMatchCount, rankByPantry, aisleFor, groupShoppingByAisle,
  isoWeekKey, previousWeekPlan, cloud: CloudDrive,
  defaultCloudClientId: DEFAULT_CLOUD_CLIENT_ID,
  goView, openRecipe, version: CONFIG.APP_VERSION, backupVersion: CONFIG.VERSION
};
if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', init);
else init();
