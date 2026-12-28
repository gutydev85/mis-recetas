<div align="center">

<img src="icon-512.png" alt="Mi Recetario — la foca chef" width="128" height="128">

# Mi Recetario

**Tu recetario personal en el navegador: cocina paso a paso, con voz, sin cuentas y sin perder tus recetas.**

[![Abrir la app](https://img.shields.io/badge/Abrir_la_app-gutydev85.github.io-b04a58?style=for-the-badge)](https://gutydev85.github.io/mis-recetas/)
[![Versión](https://img.shields.io/badge/versi%C3%B3n-7.9.0-8a5a2b?style=flat-square)](https://github.com/gutydev85/mis-recetas/releases)
[![PWA](https://img.shields.io/badge/PWA-instalable_y_offline-527a4a?style=flat-square)](https://gutydev85.github.io/mis-recetas/)
[![Privacidad](https://img.shields.io/badge/privacidad-local_por_defecto-7e8a90?style=flat-square)](privacidad.html)
[![Hecho con IA](https://img.shields.io/badge/hecho_con_IA-Muse-c94f6d?style=flat-square)](#cr%C3%A9ditos)

[Usar la app](https://gutydev85.github.io/mis-recetas/) · [Privacidad](privacidad.html) · [Cambios](CHANGELOG.md) · [Contribuir](CONTRIBUTING.md) · [Reportar un error o idea](https://github.com/gutydev85/mis-recetas/issues/new/choose)

</div>

Guarda tus recetas, ajusta las porciones con fracciones exactas, planifica la semana, arma la lista de compras por pasillo y cocina paso a paso con temporizadores y comandos de voz. Funciona **sin conexión** y **local por defecto**: todo vive en tu dispositivo, con una **nube opcional** en tu propio Google Drive si tú la activas en Ajustes.

> La primera instalación viene vacía (solo las categorías Desayunos, Comidas y Postres). Si ya tienes un respaldo JSON de una versión anterior, impórtalo desde **Ajustes → Importar respaldo** y recuperas todo.

## Lo esencial

|  |  |
|---|---|
| 🍳 **Modo cocinar** | Pasos grandes, temporizadores detectados en el texto, lectura en voz alta y comandos de voz opcionales |
| 🛒 **Compras que se suman** | Cantidades compatibles se juntan solas y la lista se ordena por pasillo |
| 📅 **Plan semanal** | Asigna recetas por día, repite la semana anterior y genera su compra |
| 🔒 **Privado por defecto** | Sin cuentas ni analíticas; nube opcional en tu propio Drive |
| 📱 **PWA offline** | Se instala en el celular y funciona sin internet |
| 🎓 **Tutoriales** | Guías paso a paso dentro de la app |

## Funciones

- **Inicio tipo dashboard**: receta destacada, «Sorpréndeme», recientes, favoritas, rápidas y estadísticas.
- **Recetas con foto o video**, categorías, etiquetas y dificultad. Búsqueda que ignora acentos («cafe» encuentra «café»), filtros con chips, orden y vista en cuadrícula o lista.
- **Porciones ajustables** con ×½, ×2 y ×3 y escalado exacto de fracciones (3 1/3 yemas a la mitad son 1 2/3, no 1,67). Ingredientes tachables.
- **Modo cocinar inmersivo**: mise en place tachable, pasos en tipografía grande, deslizar para avanzar, ingredientes del paso resaltados, temporizadores detectados en el texto («hornea 30 minutos» o «reposa 1 hora y 30 minutos» → botón de temporizador), varios temporizadores a la vez con pausa, sonido y vibración, lectura en voz alta, comandos de voz opcionales (se activan en Ajustes tras comprobar la conexión; en línea usan el servicio de tu navegador y, si hay paquete en español, el reconocimiento en tu dispositivo) con transcripción visible en pantalla («siguiente», «temporizador de diez minutos», «ingredientes», «ayuda»…), pantalla que no se apaga y sesión guardada para continuar donde ibas.
- **Lista de compras que se suma**: ingredientes de varias recetas en una sola lista; las cantidades compatibles se suman solas (200 g + 300 g de harina = 500 g; 1 kg + 500 g = 1 1/2 kg), tachables, con artículos a mano y opción de compartir lo que falta. Regenerar la compra del plan reemplaza lo pendiente, nunca lo duplica.
- **Planificador semanal**: asigna recetas a cada día y genera la compra de toda la semana.
- **Editor completo** con vista previa en vivo, pegado de recetas desde texto, foto por paso y cronómetros de la receta. El borrador se guarda solo en tu dispositivo: si cierras o recargas a mitad de escribir, al volver sigues donde ibas.
- **Intentos**: registra cómo te quedó cada receta, con foto, calificación y notas; el promedio aparece en la tarjeta.
- **Diario** de notas de cocina, **conversor** (°C ⇄ °F, tazas ⇄ gramos por ingrediente, cucharadas ⇄ ml, gramos ⇄ onzas) y **estadísticas**.
- **Apariencia**: identidad de la foca chef del icono (durazno, crema, cacao y rosa del tazón), tema claro, oscuro o del sistema, **color principal a elegir** (durazno, rosa, menta, cielo, lavanda o cacao), **interfaz redondeada, clásica o compacta**, **color propio**, tipografía, fondo, tamaño de tarjetas, animaciones y tamaño de texto ajustable y tu nombre para el saludo del inicio («Buenas tardes, Nombre, ¿qué cocinamos hoy?»).
- **Papelera de 30 días**: borrar una receta la manda a la papelera (Ajustes → Papelera) con deshacer inmediato; puedes restaurarla intacta o borrarla definitivo. Pasados 30 días se elimina sola, y la papelera viaja en tu respaldo.
- **Recordatorio de respaldo**: si tienes recetas y nunca exportaste o pasaron 30 días, el inicio te lo recuerda con botón para exportar o posponerlo una semana.
- **«¿Qué puedo cocinar con…?»**: en Recetas escribes los ingredientes que tienes (pollo, limón, ajo) y la app ordena tus recetas por cuántos de esos usan, sin importar acentos.
- **Compras por pasillo**: la lista se agrupa sola en frutas y verduras, carnes y pescados, lácteos y huevos, panadería, despensa, congelados y otros; compartir también va agrupado.
- **Repetir la semana anterior**: el planificador guarda cada semana y con un botón copias la anterior a la actual, lista para generar su compra.
- **Nube opcional (Google Drive)**: solo aparece en Ajustes y viene apagada. La app ya trae el Client ID integrado, así que solo inicias sesión con **tu** cuenta de Google: tu respaldo se guarda en la carpeta privada `appDataFolder` de **tu** Drive para sincronizar celular y computadora. El proyecto de Google Cloud solo identifica a la app; cada persona usa su propia cuenta y su propio Drive, y nadie ve las recetas de nadie. Quien quiera puede pegar su propio Client ID en Ajustes. Con **«Mantener sesión iniciada»** la app intenta recuperar tu sesión al abrir, como YouTube (solo guarda tu correo en el dispositivo, nunca tu contraseña ni tu sesión). Con **«Guardado automático en la nube»** cada cambio se sube solo unos segundos después; si otro dispositivo cambió la copia, no la sobrescribe y te pide sincronizar manualmente. Sin activarla no se carga nada de Google y todo sigue local.
- **PWA instalable**: se añade a la pantalla de inicio, funciona offline y avisa cuando hay una versión nueva (solo actualiza si tú aceptas).
- **Navegación de verdad**: el botón atrás del celular vuelve a la vista anterior, recargar conserva dónde estabas y cada receta tiene su enlace (`#/receta/…`). Las tarjetas se ven compactas en celular (dos por fila) y en computadora, y toda la tarjeta es tocable.

## Privacidad: tus datos no salen de aquí (salvo que tú actives la nube)

Política completa: [privacidad.html](privacidad.html). Cada persona usa su propia cuenta de Google y su propio Drive; el desarrollador no puede ver recetas ni correos de los usuarios, y la app nunca muestra tu correo.

- Sin anuncios ni analíticas. Las recetas, fotos, intentos y notas se guardan en el navegador de tu dispositivo (IndexedDB) o, si lo activas en computadora, en una carpeta que tú elijas.
- La nube es **opcional y apagada por defecto**: solo existe en Ajustes → «Nube (opcional)». Si inicias sesión con tu cuenta de Google, el respaldo (formato 5.4, con papelera e historial de plan en `extras`) se sube a la carpeta privada `appDataFolder` de tu propio Google Drive; el Client ID integrado solo identifica a la app y cada persona usa su cuenta y su Drive. El token de sesión vive solo en memoria y nunca se guarda en el dispositivo; «Mantener sesión iniciada» guarda únicamente tu correo para intentar renovar la sesión en silencio al abrir (depende de la sesión de Google de tu navegador).
- Este repositorio es público y **no contiene datos personales de nadie**: el código viene sin recetas. Tu respaldo se importa manualmente en tu dispositivo.
- La única conexión externa es la descarga de las tipografías de Google Fonts la primera vez (después quedan en caché para uso offline). Si un respaldo trae fotos enlazadas por HTTPS, esas imágenes se cargan de su servidor sin enviar tu dirección de la app (referrer desactivado).

## Respaldo: importar y exportar

En **Ajustes → Tus datos**:

- **Exportar respaldo** descarga un archivo JSON (formato **5.4**, compatible con las versiones anteriores) con categorías, recetas (incluidas fotos, porciones y ajuste), intentos y diario. La v7.0.1 añade además un campo `extras` opcional con el plan semanal, la lista de compras y tus preferencias (incluido tu nombre para el saludo); las versiones anteriores lo ignoran sin romperse.
- **Importar respaldo** valida el archivo antes de tocar nada: si algo está dañado, tus datos quedan como estaban. Si el respaldo no trae intentos o diario, los tuyos se conservan.
- Actualizar desde la v5.4 o la v6.0 **no pierde datos**: la app reconoce el almacenamiento de las versiones anteriores (localStorage e IndexedDB) y lo migra solo.

Consejo: exporta un respaldo de vez en cuando (la app te lo recuerda cada 30 días) o activa la nube opcional en Ajustes. Si cambias de teléfono, importa ese archivo y listo.

## Cómo se usa

1. Abre la página (GitHub Pages) en tu navegador. Para instalarla, usa «Instalar app» o «Añadir a pantalla de inicio».
2. Crea tu primera receta con el botón **+**, pégala desde texto, o importa tu respaldo.
3. Escribe los ingredientes **uno por línea, cantidad primero** (`183 g de mantequilla`, `3 1/3 yemas`): así el ajuste de porciones escala perfecto. Los encabezados terminados en «:» (como `Para la masa:`) no se escalan.
4. Escribe **un paso por línea**. Si un paso dice «deja reposar 30 minutos», el modo cocinar te ofrecerá el temporizador.
5. Toca **Cocinar** y sigue los pasos deslizando o con los botones grandes.

## Desarrollo

Sin frameworks ni paso de compilación: `index.html`, `styles.css` y `app.js` en JavaScript puro, `sw.js` como service worker y `manifest.json` para la PWA. Rutas relativas, así que funciona igual en la raíz que en una subcarpeta de GitHub Pages.

```bash
# Servir en local para probar
python3 -m http.server 8000
# y abrir http://localhost:8000

# Pruebas de la lógica crítica (escalado, temporizadores, compras, rutas)
npm run check
```

---

✦ Hecho con IA · Muse · Mi Recetario v7.9.0

## Créditos

✦ **Hecho con IA · Muse** — esta app fue construida con ayuda de inteligencia artificial (Muse), con la identidad visual de la foca chef de su icono.

## Errores e ideas 🐞💡

¿Algo falló o se te ocurrió una mejora? Desde **Ajustes → Errores e ideas** en la app puedes enviarlo por correo o abrirlo en GitHub, o directamente aquí: [nuevo reporte](https://github.com/gutydev85/mis-recetas/issues/new/choose). No incluyas contraseñas ni datos personales.
