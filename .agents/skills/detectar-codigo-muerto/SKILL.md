---
name: detectar-codigo-muerto
description: Lista candidatos a código muerto del frontend (archivos que ningún import alcanza desde la app) para revisarlos uno por uno antes de proponer su retiro. Usar al pedir limpiar código, buscar archivos sin uso o huérfanos, avanzar la Fase 02 de la reestructuración, o antes de mover carpetas.
---

# Detectar código muerto

Lee primero la guía técnica del frontend (`guia_reglas_frontend_para_desarrolladores.md`), en especial la sección 14 (no reintroducir módulos legacy eliminados).

## 1. Correr el análisis

Desde la raíz del repo, con la ruta donde esté instalada la skill (en este repo, `.agents/skills/detectar-codigo-muerto`):

```bash
node .agents/skills/detectar-codigo-muerto/scripts/detectar-codigo-muerto.mjs
```

El script no depende de su propia ubicación: trabaja sobre el directorio actual o sobre `--root <ruta-del-repo>`. Opciones: `--json` para salida en JSON y `--entry src/main.jsx,src/otro.jsx` si hay más de un punto de entrada. Termina con código 0 al completar el análisis y 2 si no pudo analizar. Sus pruebas se corren con `npm run test:skills`.

El script recorre desde `src/main.jsx` los imports estáticos y dinámicos, `export ... from`, `require`, el alias `@/` y los patrones de `import.meta.glob` (incluidas las exclusiones con `!`). Ignora los sufijos de Vite (`?raw`, `?url`, `?inline`...) y los imports escritos dentro de comentarios. Devuelve tres listas:

- Candidatos sin imports: ningún archivo de la app ni de pruebas los importa.
- Candidatos usados solo por pruebas: el archivo vive solo porque una prueba lo usa.
- Pruebas con imports rotos: pruebas que apuntan a archivos que ya no existen.

Todo lo que entrega son candidatos para revisión, nunca archivos seguros para borrar. Presentarlos siempre así a la persona.

## 2. Revisar cada candidato antes de borrar

El script trabaja con imports y no ve todo. Por cada archivo de la lista:

1. Buscar su nombre en todo el repo (`git grep -n "<NombreArchivo>"`), incluidos `index.html`, `vite.config.js` y `tests/e2e/`. Un archivo cargado por nombre en texto no aparece como import.
2. Revisar si está en `documentacion/proyecto/reestructuracion inventario.md` (repo `documentacion_inventario`). Si el plan lo marca como decisión pendiente (por ejemplo `criterio_evaluacion/`), no se borra: se reporta.
3. Revisar el historial (`git log --oneline -- <archivo>`). Si se tocó en las últimas semanas, preguntar a quien lo hizo; puede ser trabajo a medio integrar.

## 3. Lo que el script NO detecta

- Módulos importados en el registro de `components` de `Navigator2.jsx` cuyo id ya no envía el menú del backend. Para el script están vivos porque se importan. Para confirmarlos hay que comparar las claves de `components` con los ids del menú (`/v1/menu` o `/v2/menu`) o preguntar al equipo de backend.
- Exportaciones sin uso dentro de un archivo que sí se usa.
- Claves de traducción sin uso en `src/locales`.
- Imágenes de `public/` sin referencia.
- Imports construidos con variables (`` import(`./${nombre}.jsx`) ``) o rutas que no empiezan por `.` o `@/`.

## 4. Proponer el retiro

- Entregar primero la lista agrupada (carpeta o dominio) como candidatos, con el motivo de cada uno y lo que quedó en duda.
- La eliminación siempre requiere confirmación humana, archivo por archivo o grupo por grupo. Sin esa confirmación no se borra nada.
- Al borrar: rama `fix/<referenciaTaiga>-<hu>-<descripcion>` (o la que indique el equipo) creada desde `origin/develop` actualizado, `git rm` de los archivos (con su prueba si estaba en "solo los importan pruebas"), y quitar claves huérfanas que dejen en `Navigator2.jsx` o `App.jsx`.
- Verificar: `npm run build`, `npm test` y volver a correr el script. La lista debe quedar vacía o solo con lo que se decidió conservar.
- Un PR por grupo pequeño de archivos, sin mezclar con cambios de funcionalidad. Commit sugerido: `refactor(<dominio>): retirar <grupo> sin uso`.
- No hacer `push` ni abrir el PR sin que la persona lo pida (guía, sección 11.4).
