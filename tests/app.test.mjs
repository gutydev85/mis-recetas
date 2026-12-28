// Pruebas de la lógica crítica de Mi Recetario, sin dependencias:
// se carga app.js en una VM con un DOM mínimo y se usa window.App.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function makeElement() {
  return {
    hidden: false, textContent: '', innerHTML: '', value: '',
    dataset: {}, style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {}, removeEventListener() {}, focus() {},
    setAttribute() {}, getAttribute() { return null; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    closest() { return null; }, click() {}, remove() {}
  };
}

function loadApp() {
  const elements = new Map();
  const store = new Map();
  const sandbox = {
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    URL, URLSearchParams, Blob, crypto: globalThis.crypto,
    navigator: { userAgent: 'node-test' },
    location: { hash: '', search: '', pathname: '/', protocol: 'https:' },
    history: {
      pushState(_s, _t, url) { sandbox.location.hash = String(url); },
      replaceState(_s, _t, url) { sandbox.location.hash = String(url); }
    },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    addEventListener() {}, removeEventListener() {},
    document: {
      readyState: 'loading', title: '',
      documentElement: makeElement(),
      body: makeElement(),
      addEventListener() {},
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, makeElement());
        return elements.get(id);
      },
      querySelector() { return makeElement(); },
      querySelectorAll() { return []; },
      createElement() { return makeElement(); }
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(new URL('../app.js', import.meta.url), 'utf8'), sandbox);
  return sandbox.window.App;
}

const App = loadApp();
// Los objetos vienen de otra VM: comparar por valor, no por prototipo.
const eq = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

test('versión de la app', () => {
  assert.equal(App.version, '7.15.0');
  assert.equal(App.backupVersion, 5.4);
});

test('escalado de cantidades con fracciones exactas', () => {
  assert.equal(App.scaleIngredientsText('3 1/3 yemas', 0.5), '1 2/3 yemas');
  assert.equal(App.scaleIngredientsText('200 g de harina', 2), '400 g de harina');
  assert.equal(App.scaleIngredientsText('2-3 huevos', 2), '4-6 huevos');
  assert.equal(App.scaleIngredientsText('Para la masa:', 2), 'Para la masa:');
  assert.equal(App.scaleIngredientsText('sal al gusto', 3), 'sal al gusto');
  assert.equal(App.parseQuantity('1 1/2'), 1.5);
  assert.equal(App.formatQty(0.5), '1/2');
});

test('temporizadores detectados en un paso', () => {
  const secs = t => App.detectStepTimers(t).map(x => x.seconds);
  eq(secs('hornea 30 minutos'), [1800]);
  eq(secs('deja reposar 1 hora y 30 minutos'), [5400]);
  eq(secs('cocina 1 hora 15 min'), [4500]);
  eq(secs('espera media hora'), [1800]);
  eq(secs('espera una hora y media'), [5400]);
  eq(secs('10 a 12 minutos al horno'), [720]);
  eq(secs('mezcla bien y sirve'), []);
});

test('la lista de compras suma cantidades compatibles', () => {
  App.state.extras.shopping = [];
  assert.equal(App.mergeShoppingLine('200 g de harina', 'Pan', 'receta'), 'added');
  assert.equal(App.mergeShoppingLine('300 g de harina', 'Galletas', 'receta'), 'merged');
  assert.equal(App.state.extras.shopping.length, 1);
  assert.equal(App.state.extras.shopping[0].texto, '500 g de harina');
  assert.equal(App.state.extras.shopping[0].origen, 'Varias recetas');

  App.mergeShoppingLine('1 kg de harina', 'Pan', 'receta');
  assert.equal(App.state.extras.shopping[0].texto, '1 1/2 kg de harina');

  App.mergeShoppingLine('2 huevos', 'Pan', 'receta');
  App.mergeShoppingLine('3 huevos', 'Flan', 'receta');
  assert.ok(App.state.extras.shopping.some(i => i.texto === '5 huevos'));

  assert.equal(App.mergeShoppingLine('sal al gusto', 'Pan', 'receta'), 'added');
  assert.equal(App.mergeShoppingLine('sal al gusto', 'Flan', 'receta'), 'duplicate');
  // Unidades distintas no se fusionan a la fuerza
  App.mergeShoppingLine('1 taza de harina', 'Pan', 'receta');
  assert.ok(App.state.extras.shopping.some(i => i.texto === '1 taza de harina'));
});

test('rutas con hash para el botón atrás', () => {
  eq(App.parseRoute('#/recetas'), { view: 'recipes' });
  eq(App.parseRoute('#/receta/abc%20123'),
    { view: 'detail', recipeId: 'abc 123' });
  eq(App.parseRoute('#/nueva-receta'),
    { view: 'editor', editorId: '' });
  eq(App.parseRoute(''), { view: 'home' });
  eq(App.parseRoute('#/no-existe'), { view: 'home' });
  App.state.view = 'detail';
  App.state.currentRecipeId = 'r 1';
  assert.equal(App.routeHash(), '#/receta/r%201');
});

test('tarjeta de receta: enlace y favorito sin anidar controles', () => {
  App.state.categories = [{ id: 'c1', nombre: 'Comidas' }];
  App.state.attempts = [];
  const html = App.recipeCardHtml({
    id: 'r1', nombre: 'Sopa <b>rica</b>', categoriaId: 'c1',
    tiempoMinutos: 20, porciones: 4, favorito: true, fotoPath: '',
    ingredientes: '', pasos: '', etiquetas: []
  });
  assert.match(html, /^<article class="recipe-card" data-action="open-recipe" data-id="r1">/);
  assert.match(html, /<div class="thumb">/);
  assert.match(html, /<a class="card-link" href="#\/receta\/r1"/);
  assert.match(html, /<button type="button" class="fav-dot on"/);
  assert.doesNotMatch(html, /<button[^>]*>.*<a /s);
  assert.match(html, /Sopa &lt;b&gt;rica&lt;\/b&gt;/);
});

test('validación de respaldo no toca los datos actuales', () => {
  App.state.recipes = [{ id: 'keep', nombre: 'No tocar' }];
  assert.throws(() => App.dataIO.validate({ recipes: 'no' }), /respaldo/);
  assert.throws(() => App.dataIO.validate(null), /respaldo/);
  const clean = App.dataIO.validate({
    version: 5.4,
    categories: [{ id: 'c1', nombre: 'Comidas' }],
    recipes: [{ id: 'r1', nombre: 'Sopa', categoriaId: 'c1',
                ingredientes: '1 l de agua', pasos: 'Hierve', porciones: 2 }]
  });
  assert.equal(clean.recipes.length, 1);
  assert.equal(clean.recipes[0].nombre, 'Sopa');
  assert.equal(App.state.recipes[0].id, 'keep');
});

test('tarjetas: miniatura con proporción y dos columnas en celular', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.recipe-card \.thumb\{[^}]*aspect-ratio:4\/3/);
  assert.match(css, /\.recipe-card \.thumb img[^}]*position:absolute;inset:0/);
  assert.match(css, /@media\(max-width:640px\)\{[\s\S]*?\.recipe-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.card-link::after\{content:'';position:absolute;inset:0/);
  assert.match(css, /minmax\(230px,280px\)/);
});

test('comandos de voz: sinónimos y números en palabras', () => {
  const type = t => (App.parseVoiceCommand(t) || {}).type;
  assert.equal(type('siguiente'), 'next');
  assert.equal(type('oye foca, avanza por favor'), 'next');
  assert.equal(type('anterior'), 'prev');
  assert.equal(type('repite el paso'), 'repeat');
  assert.equal(type('ingredientes'), 'ingredients');
  assert.equal(type('todos los pasos'), 'all-steps');
  assert.equal(type('ayuda'), 'help');
  assert.equal(type('silencio'), 'silence');
  assert.equal(type('deja de escuchar'), 'stop-listening');
  assert.equal(type('salir'), 'exit');
  assert.equal(type('en qué paso voy'), 'where');
  assert.equal(type('cuánto falta'), 'timer-remaining');
  assert.equal(type('pausa el temporizador'), 'timer-pause');
  assert.equal(type('cancela el temporizador'), 'timer-cancel');
  const timer = App.parseVoiceCommand('pon un temporizador de diez minutos');
  assert.equal(timer.type, 'timer-start');
  assert.equal(timer.value, 600);
  const timer2 = App.parseVoiceCommand('temporizador de una hora y media');
  assert.equal(timer2.value, 5400);
  const goto = App.parseVoiceCommand('ve al paso tres');
  assert.equal(goto.type, 'goto');
  assert.equal(goto.value, 2);
  const stars = App.parseVoiceCommand('cinco estrellas');
  assert.equal(stars.type, 'rate');
  assert.equal(stars.value, 5);
  assert.equal(App.parseVoiceCommand('qué bonito día'), null);
});

test('identidad visual de la foca chef', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(css, /--bg:#f7e3c8/);
  assert.match(css, /\.voice-bar\{/);
  assert.match(html, /<img class="brand-mark" src="icon-192\.png"/);
  assert.match(html, /<img class="splash-logo" src="icon-512\.png"/);
  assert.match(html, /Baloo\+2/);
});

test('todas las tarjetas de una lista son clicables, no solo la primera', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  // .map(recipeCardHtml) pasaría el índice como «preview» y dejaría
  // sin enlace ni data-action a todas las tarjetas menos la primera.
  assert.doesNotMatch(src, /\.map\(recipeCardHtml\)/);
  const cards = [1, 2, 3].map(i => App.recipeCardHtml({ id: 'r' + i, nombre: 'Receta ' + i, porciones: 2 }));
  cards.forEach((html, i) => {
    assert.match(html, new RegExp('data-action="open-recipe" data-id="r' + (i + 1) + '"'));
    assert.match(html, /class="card-link"/);
  });
});

test('voz: sesiones cortas y error de red visible, sin bucle continuo', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /rec\.continuous = false/);
  assert.doesNotMatch(src, /rec\.continuous = true/);
  assert.match(src, /voiceFailures >= 4/);
  assert.match(src, /Sin conexión con el servicio de voz de Chrome/);
});

test('voz: intenta reconocimiento en el dispositivo antes que la nube', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /SR\.available\(opts\)/);
  assert.match(src, /SR\.install\(opts\)/);
  assert.match(src, /rec\.processLocally = !!this\.voiceLocal/);
});

test('voz opcional: desactivada por defecto y con comprobación al activar', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal(App.voiceEnabled(), false);
  assert.match(src, /switchRow\('voice', 'Comandos de voz'/);
  assert.match(src, /No se pudo activar la voz/);
  assert.match(src, /async probe\(onStatus\)/);
});

test('voz: el permiso de micrófono se pide dentro del toque', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /getUserMedia\(\{ audio: true \}\)/);
  assert.match(src, /const micPromise = this\.requestMic\(\);/);
  assert.match(src, /falta el permiso de micrófono/);
});

test('voz: la lectura en voz alta pausa el micrófono para no escucharse', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /pauseRecognitionForSpeech\(\)/);
  assert.match(src, /voiceEchoUntil = Date\.now\(\) \+ 900/);
  assert.match(src, /if \(!this\.listening \|\| !this\.active \|\| this\.speaking\) return;/);
});

test('recordatorio de respaldo: 30 días, posponer y sin recetas', () => {
  const now = Date.parse('2026-12-27T12:00:00Z');
  const daysAgo = d => new Date(now - d * 86400000).toISOString();
  assert.equal(App.backupReminderDue(0, null, null, now), false);
  assert.equal(App.backupReminderDue(3, null, null, now), true);
  assert.equal(App.backupReminderDue(3, daysAgo(29), null, now), false);
  assert.equal(App.backupReminderDue(3, daysAgo(30), null, now), true);
  assert.equal(App.backupReminderDue(3, daysAgo(60), now + 86400000, now), false);
  assert.equal(App.backupReminderDue(3, daysAgo(60), now - 1, now), true);
});

test('papelera: purga a los 30 días y restaurar intacta', () => {
  const now = Date.parse('2026-12-27T12:00:00Z');
  const entry = (id, days) => ({
    recipe: { id, nombre: 'Receta ' + id, ingredientes: '1 huevo', pasos: 'Cocina' },
    deletedAt: new Date(now - days * 86400000).toISOString()
  });
  const trash = [entry('a', 1), entry('b', 31), entry('c', 30), { recipe: null, deletedAt: 'x' }];
  eq(App.purgeTrash(trash, now).map(e => e.recipe.id), ['a', 'c']);
  const restored = App.restoreTrashEntry(trash, 'a', []);
  assert.equal(restored.recipe.nombre, 'Receta a');
  assert.equal(restored.recipe.ingredientes, '1 huevo');
  assert.equal(restored.trash.length, 3);
  assert.equal(App.restoreTrashEntry(trash, 'no-existe', []), null);
  const clash = App.restoreTrashEntry(trash, 'a', ['a']);
  assert.equal(clash.recipe.id, 'a-restaurada');
});

test('¿qué puedo cocinar con…?: coincidencias sin acentos y orden', () => {
  eq(App.parsePantryInput('Pollo, limón, ajo, pollo'), ['pollo', 'limon', 'ajo']);
  const recipes = [
    { id: '1', nombre: 'Sopa', ingredientes: '1 l de agua\nsal' },
    { id: '2', nombre: 'Pollo al limón', ingredientes: '500 g de pollo\n2 limones\n1 diente de ajo' },
    { id: '3', nombre: 'Arroz', ingredientes: '200 g de arroz\n1 diente de ajo' }
  ];
  assert.equal(App.pantryMatchCount(recipes[1], ['pollo', 'limon', 'ajo']), 3);
  const ranked = App.rankByPantry(recipes, 'pollo, limón, ajo');
  eq(ranked.map(x => x.recipe.id), ['2', '3']);
  eq(ranked.map(x => x.matches), [3, 1]);
  eq(App.rankByPantry(recipes, '').map(x => x.recipe.id), ['1', '2', '3']);
});

test('compras por pasillo: clasificación y grupos en orden', () => {
  assert.equal(App.aisleFor('2 limones'), 'Frutas y verduras');
  assert.equal(App.aisleFor('500 g de pollo'), 'Carnes y pescados');
  assert.equal(App.aisleFor('1 litro de leche'), 'Lácteos y huevos');
  assert.equal(App.aisleFor('6 huevos'), 'Lácteos y huevos');
  assert.equal(App.aisleFor('1 pan baguette'), 'Panadería');
  assert.equal(App.aisleFor('200 g de harina'), 'Despensa');
  assert.equal(App.aisleFor('1 helado de vainilla'), 'Congelados');
  assert.equal(App.aisleFor('velas de cumpleaños'), 'Otros');
  const groups = App.groupShoppingByAisle([
    { texto: '200 g de harina' }, { texto: '2 limones' },
    { texto: '1 cebolla' }, { texto: '500 g de pollo' }
  ]);
  eq(groups.map(g => g.aisle),
    ['Frutas y verduras', 'Carnes y pescados', 'Despensa']);
  eq(groups[0].items.map(i => i.texto), ['2 limones', '1 cebolla']);
});

test('repetir plan: semana ISO anterior desde el historial', () => {
  assert.equal(App.isoWeekKey(new Date(2026, 11, 27)), '2026-W52');
  const plan = { lunes: [{ recipeId: 'r1', porciones: 2 }], martes: [] };
  const history = { '2026-W51': plan };
  const prev = App.previousWeekPlan(history, new Date(2026, 11, 27));
  eq(prev.lunes, [{ recipeId: 'r1', porciones: 2 }]);
  prev.lunes[0].porciones = 9;
  assert.equal(history['2026-W51'].lunes[0].porciones, 2);
  assert.equal(App.previousWeekPlan({}, new Date(2026, 11, 27)), null);
  assert.equal(App.previousWeekPlan({ '2026-W51': { lunes: [] } },
    new Date(2026, 11, 27)), null);
});

test('nube opcional: apagada por defecto y solo en Ajustes', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal(App.cloud.signedIn(), false);
  assert.match(src, /Nube \(opcional\)/);
  assert.match(src, /drive\.appdata/);
  assert.match(src, /appDataFolder/);
  assert.match(src, /mi-recetario-backup\.json/);
  // El script de Google solo se carga al iniciar sesión o renovar la
  // sesión recordada, nunca para quien no activó la nube.
  assert.equal((src.match(/accounts\.google\.com\/gsi\/client/g) || []).length, 1);
  assert.doesNotMatch(src, /localStorage\.setItem\([^)]*token/i);
  assert.doesNotMatch(src, /lsSet\([^)]*token/i);
});

test('nube: Client ID integrado por defecto y override propio', () => {
  assert.equal(App.defaultCloudClientId,
    '386539458898-orbeg52m1dprsckun7fbad8pb6ervmh9.apps.googleusercontent.com');
  assert.equal(App.cloud.customClientId(), '');
  assert.equal(App.cloud.clientId(), App.defaultCloudClientId);
  assert.equal(App.cloud.configured(), true);
});

test('nube: recordar sesión guarda solo el correo, nunca tokens', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal(App.cloud.remember(), false);
  assert.equal(App.cloud.hint(), '');
  App.cloud.email = 'persona@example.com';
  App.cloud.setRemember(true);
  assert.equal(App.cloud.remember(), true);
  assert.equal(App.cloud.hint(), 'persona@example.com');
  App.cloud.setRemember(false);
  assert.equal(App.cloud.hint(), '');
  App.cloud.email = '';
  assert.match(src, /mr_cloud_remember/);
  assert.match(src, /mr_cloud_hint/);
  assert.match(src, /trySilentSignIn/);
  assert.match(src, /openid email/);
});

test('nube: guardado automático apagado por defecto, con debounce', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal(App.cloud.autoEnabled(), false);
  assert.equal(App.cloud.AUTO_DELAY_MS, 8000);
  // Sin activar o sin sesión, programar no hace nada.
  assert.equal(App.cloud.scheduleAutoSave(), false);
  App.cloud.setAuto(true);
  assert.equal(App.cloud.autoEnabled(), true);
  assert.equal(App.cloud.scheduleAutoSave(), false); // sigue sin sesión
  App.cloud.setAuto(false);
  assert.equal(App.cloud.autoEnabled(), false);
  assert.match(src, /Guardado automático en la nube/);
  assert.match(src, /Mantener sesión iniciada/);
  assert.match(src, /onDataSaved = \(\) => CloudDrive\.scheduleAutoSave\(\)/);
});

test('privacidad: la nube nunca muestra el correo y enlaza la política', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Sesión iniciada' \+ \(CloudDrive\.email/);
  assert.doesNotMatch(src, /' \(' \+ this\.email/);
  assert.doesNotMatch(src, /Sesión restaurada \('/);
  assert.match(src, /'Sesión iniciada\. '/);
  assert.ok((src.match(/privacidad\.html/g) || []).length >= 2);
  const page = readFileSync(new URL('../privacidad.html', import.meta.url), 'utf8');
  assert.match(page, /appDataFolder/);
  assert.match(page, /drive\.appdata/);
  assert.match(page, /myaccount\.google\.com\/permissions/);
  assert.match(page, /correo de contacto de la app/);
  assert.doesNotMatch(page, /gutydev85@gmail\.com/);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /privacidad\.html/);
});

test('la meta de verificación de Google sigue publicada', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /name="google-site-verification"/);
});

test('personalización: color e interfaz en Ajustes', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /data-action="set-palette"/);
  assert.match(src, /data-action="set-ui"/);
  assert.match(src, /palette: 'durazno', uiStyle: 'redondeada'/);
});

test('más personalización: color propio, tipografía, fondo, tarjetas y animaciones', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const a of ['set-font','set-bg','set-card-size','clear-custom-color','customColor','animations'])
    assert.match(src, new RegExp(a));
});

test('personalización avanzada: inicio, vista inicial, foto, texto al cocinar y sombras', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const a of ['homeSections','set-start-view','set-photo-shape','set-cook-text','shadows'])
    assert.match(src, new RegExp(a));
});

test('errores e ideas desde Ajustes, sin envío automático', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /Errores e ideas/);
  assert.match(src, /feedback-email/);
  assert.match(src, /mi-recetario-app@googlegroups\.com/);
  assert.match(src, /issues\/new/);
});

test('reporte también por Gmail web y copiando el texto', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /feedback-gmail/);
  assert.match(src, /mail\.google\.com/);
  assert.match(src, /feedback-copy/);
});

test('busca actualización al abrir y con botón en Acerca de', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /reg\.update\(\)/);
  assert.match(src, /check-update/);
  assert.match(src, /Buscar actualización/);
});

test('sección de tutoriales con guías paso a paso', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /viewTutorials/);
  assert.match(src, /tutorials: 'tutoriales'/);
  assert.match(src, /Primeros pasos/);
  assert.match(src, /Cocinar paso a paso/);
});

test('tutoriales: dos pistas, videos con créditos y progreso', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /Usa la app/);
  assert.match(src, /Aprende a cocinar/);
  assert.match(src, /youtube-nocookie\.com\/embed/);
  assert.match(src, /tutorial-credits/);
  assert.match(src, /Video próximamente/);
  assert.match(src, /tutorialsDone/);
  assert.match(src, /nIZIkktPw3s/);
});

test('foquita animada, tour guiado y tutoriales en navegación opcional', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /const Mascot = \{/);
  assert.match(src, /const Tour = \{/);
  assert.match(src, /showTutorialsNav: false/);
  assert.match(src, /start-tour/);
});

test('tutoriales con búsqueda/filtros y foquita arrastrable que celebra', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /tutSearch/);
  assert.match(src, /tutorial-continue/);
  assert.match(src, /bindDrag/);
  assert.match(src, /celebrate\(\)/);
  assert.match(src, /MASCOT_CONTEXT/);
});

test('foquita reacciona a acciones y tutoriales tienen logros', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /reactFor/);
  assert.match(src, /tutorialAchievements/);
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.mascot\{left:auto;right:14px/);
});

test('76 tutoriales y video que se detiene al cerrar', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal((src.match(/id:'(cocina|app)-/g) || []).length, 76);
  assert.match(src, /stopTutorialVideo/);
  assert.match(src, /mascot-whisk/);
});

test('repostería como apartado propio', () => {
  const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /id: 'reposteria'/);
  assert.ok((src.match(/track:'reposteria'/g) || []).length >= 10);
});
