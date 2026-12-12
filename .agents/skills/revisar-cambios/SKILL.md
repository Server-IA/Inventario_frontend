---
name: revisar-cambios
description: Preflight del developer antes de pedir revisión de un PR del frontend - revisa los cambios de la rama contra la guía técnica del frontend. Usar al pedir revisar cambios antes del PR, validar antes de hacer commit o preguntar si algo cumple las reglas del proyecto. No aprueba PRs ni reemplaza la revisión de QA.
---

# Revisar cambios (preflight del developer)

Esta skill es el chequeo que hace el developer antes de solicitar revisión. Solo lee y reporta: no modifica archivos salvo que la persona lo pida después de ver el reporte, y su resultado no es una aprobación de QA ni sustituye la revisión independiente.

Lee primero la guía técnica del frontend (`guia_reglas_frontend_para_desarrolladores.md`): es la fuente de las reglas. El checklist final de la guía (sección 16) es la base de esta revisión.

## 1. Definir el rango antes de revisar

Hay que distinguir de dónde nació la rama y a dónde apunta el PR:

| Tipo de tarea | La rama nace de | El PR apunta a | Parámetros |
| --- | --- | --- | --- |
| Independiente | `develop` | `test` | `--base origin/test --desde origin/develop` |
| Dependiente de otra rama o PR | la rama padre | la rama padre | `--base origin/<rama-padre>` |

- Si el PR ya existe, `--base` es la base real que muestra GitHub para ese PR. Si no se pasa `--base` y está instalada la CLI `gh`, el script la lee del PR de la rama actual y avisa si el HEAD local no coincide con el del PR.
- Si el script no puede determinar el rango de forma inequívoca (la base no existe, no hay PR, o hay varias bases de merge posibles, como pasa entre `test` y `develop`), se detiene con código 2 y pide los datos. No se elige una base en silencio: preguntar a la persona cuál corresponde.
- Antes de entregar, la rama debe estar actualizada con un merge commit desde `test` o desde la rama padre, según el caso. El script avisa si la base tiene commits que la rama no tiene.
- Hacer `git fetch` antes, para que las ramas remotas estén al día.

## 2. Chequeos automáticos

Desde la raíz del repo, con la ruta donde esté instalada la skill (en este repo, `.agents/skills/revisar-cambios`):

```bash
node .agents/skills/revisar-cambios/scripts/revisar-cambios.mjs --base origin/test --desde origin/develop
```

El script no depende de su propia ubicación: trabaja sobre el directorio actual o sobre `--root <ruta-del-repo>`. Otras opciones:

- `--head origin/<rama>` para revisar una rama sin cambiarse a ella. Sin `--head` revisa el árbol de trabajo, incluidos los cambios sin commit y los archivos nuevos.
- `--json` para salida estructurada.

Revisa todo el código que cambió en la rama (`src/`, scripts, pruebas, configuración), excepto `node_modules/`, `dist/`, `docs/` y `coverage/`. Las reglas propias de la aplicación (encabezado de control de cambios, `axios`, estilos, textos sin `t()`) se aplican solo a `src/`.

Niveles de hallazgo:

- `error`: corregir antes de pedir revisión. Archivos con solo cambios de saltos de línea, `docs/` modificado, `.env`, `axios` importado directo, URL local o IP en el código, tildes dañadas, archivo nuevo de `src/` sin encabezado, una herramienta de IA como autor del control de cambios.
- `aviso`: probablemente hay que corregirlo. Rama desactualizada o HEAD distinto al del PR, URLs de otros dominios escritas en el código (si son de un backend o servicio deben venir de variables de entorno), fila del control de cambios sin agregar, `style={{}}`, colores fijos, `console.log`, supresiones de ESLint, cambios de dependencias, traducción en un solo idioma, código de `src/` sin pruebas.
- `revisar`: posibles textos sin `t()`. Son heurísticos; confirmar cada uno leyendo el archivo.

Código de salida: 0 sin errores, 1 con errores, 2 si no pudo determinar el rango o analizar. Las pruebas del script se corren con `npm run test:skills`.

## 3. Revisión de criterio

El script no entiende el código. Después de correrlo, leer el diff del rango y revisar:

1. Componentes: ¿usa `SectionHeader`, `GridActionBar`, `AppDataGrid`, `CrudFilterModal`, `SearchableSelect` donde aplican, o crea variantes nuevas sin necesidad? Comparar con los módulos de referencia de la guía: `almacen/Almacen.jsx`, `EmpresaRol/EmpresaRol.jsx`, `Usuario/Usuario.jsx`. Botones adicionales van por `extraActions` o `rightActions`, no en una barra paralela.
2. Textos: todo texto visible pasa por `t()` y la clave existe en `src/locales/es` y `src/locales/en`.
3. Experiencia de usuario: eliminar o cambiar estado pide confirmación; los errores que ve el usuario son entendibles (no `err.message` de Axios).
4. Backend: usa los campos que entrega el contrato real, lee bien la paginación (`data.page` en los contratos V2) y no repite peticiones (efectos que se disparan dos veces, catálogos que cargan con el modal cerrado, recargas innecesarias).
5. Formularios: sigue la sección 7.5 de la guía (estado `formData` / `errors` / `saving`, `validate()`, validaciones por tipo de campo reutilizando las de `Usuario`, `buildPayload()`, cerrar solo después de guardar bien, `reloadData()`).
6. Alcance: el PR hace una sola cosa. Si mezcla refactor, estilos y funcionalidad, sugerir dividirlo.
7. Navegación: no adelanta la migración de módulos a rutas (RNF-003) ni toca `App.jsx` o `Navigator2.jsx` más allá de registrar un módulo.
8. Pruebas: si cambia comportamiento, hay prueba nueva o ajustada (`src/components/__tests__/` o `tests/e2e/`).

## 4. Formato del reporte

Responder en español, corto y concreto. El resumen nunca dice "aprobado":

```
Preflight: <listo para pedir revisión | requiere cambios> · <n> errores, <n> avisos
Rango: cambios desde <rama de origen> · PR hacia <rama destino>

Corregir antes de pedir revisión
- <archivo>:<línea> · <qué pasa> · <cómo arreglarlo>

Sugerencias
- ...

Revisado sin hallazgos
- <reglas que se revisaron y están bien>
```

No inventar números de línea: si no se sabe la línea exacta, dar el archivo y el fragmento. Si el script no pudo correr, decir por qué y hacer solo la revisión de criterio, indicando que el preflight automático quedó pendiente.
