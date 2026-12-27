# Contribuir a Mi Recetario

Gracias por tu interés. Es una PWA en JavaScript puro, sin frameworks ni paso de compilación.

## Probar en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
npm run check
```

## Reglas del proyecto

- Sin backend y sin cuentas obligatorias: los datos viven en el dispositivo; la nube es opcional.
- No romper el formato de respaldo 5.4 ni perder datos existentes al actualizar.
- Nada de datos personales, recetas reales ni secretos en el repositorio.
- Cada cambio de lógica crítica lleva su prueba en `tests/app.test.mjs`.
