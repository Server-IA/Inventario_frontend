# Skills del frontend

Instrucciones para tareas repetitivas del frontend en el formato abierto [Agent Skills](https://agentskills.io): cada carpeta tiene un `SKILL.md` (encabezado con `name` y `description` más instrucciones en Markdown) y, si hace falta, scripts en Node sin dependencias.

Las reglas generales están en la guía técnica del frontend (`guia_reglas_frontend_para_desarrolladores.md`); las skills las aplican a una tarea concreta. Son apoyo para que el developer prepare entregas completas y verificables: no aprueban PRs ni reemplazan la revisión de QA.

| Skill | Para qué | Script |
| --- | --- | --- |
| `revisar-cambios` | Preflight del developer antes de pedir revisión de un PR | `revisar-cambios.mjs` |
| `detectar-codigo-muerto` | Listar candidatos a código sin uso para revisarlos antes de retirarlos | `detectar-codigo-muerto.mjs` |
| `extraer-traducciones` | Pasar textos fijos de un módulo a i18n y verificar claves | `verificar-claves.mjs` |
| `pruebas-desde-rf` | Convertir criterios Given/When/Then de un RF en pruebas | |
| `describir-pr` | Preparar el título y el body del PR como paquete de entrega | |

## Compatibilidad entre herramientas

El formato `SKILL.md` es el mismo para todas, pero cada herramienta busca las skills en rutas distintas. Esta tabla separa lo documentado por cada fabricante de lo verificado en este repo.

| Herramienta | Ruta del repo que descubre | ¿Lee `.agents/skills` sin configurar nada? | Qué hace falta | Verificado en este repo |
| --- | --- | --- | --- | --- |
| GitHub Copilot (cloud agent, CLI, modo agente) | `.github/skills`, `.claude/skills` o `.agents/skills` ([documentación](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills)) | Sí | Nada | No |
| OpenAI Codex | `.agents/skills`, desde el directorio actual hasta la raíz del repo ([documentación](https://developers.openai.com/codex/skills)) | Sí | Nada | No |
| Claude Code | `.claude/skills/<skill>/SKILL.md` ([documentación](https://code.claude.com/docs/en/skills)) | No | Un enlace simbólico por skill desde `.claude/skills/<skill>` hacia `.agents/skills/<skill>` (Claude Code sigue enlaces simbólicos), o una copia. En Windows, crear enlaces simbólicos puede requerir el modo de desarrollador | No |
| Otras herramientas | Según su documentación | Sin verificar | Revisar su documentación antes de usarlas | No |

Mientras una herramienta no esté configurada y probada en este repo, no se da por compatible. Cuando alguien la verifique, actualizar la última columna en el mismo PR.

Los scripts son independientes de la herramienta de IA: necesitan Node 18 o superior y git, funcionan en Windows, macOS y Linux, y se pueden correr sin ninguna IA.

## Rutas de los scripts

Los scripts no dependen de su propia ubicación: trabajan sobre el directorio desde el que se ejecutan (la raíz del repo) o sobre el que se indique con `--root`. Los comandos de los `SKILL.md` usan la ruta de este repo (`.agents/skills/<skill>/scripts/...`). Si la skill se instala en otra ruta, por ejemplo `.claude/skills/`, se cambia solo esa parte del comando:

```bash
node .agents/skills/revisar-cambios/scripts/revisar-cambios.mjs --base origin/test --desde origin/develop
node <otra-ruta>/revisar-cambios/scripts/revisar-cambios.mjs --root <ruta-del-repo> --base origin/test --desde origin/develop
```

## Usarlas

- Con un agente compatible: pedir la tarea normalmente ("revisa mis cambios antes de pedir revisión") o nombrar la skill (`/revisar-cambios`). El agente decide cuándo cargarla según su `description`.
- Sin IA: correr los scripts directamente, como en el ejemplo anterior.

## Pruebas de los scripts

```bash
npm run test:skills
```

Usan el corredor de pruebas de Node (`node:test`) y crean repositorios y archivos temporales como fixtures; no tocan el repo real. Cubren códigos de salida, falsos positivos y falsos negativos conocidos. Están excluidas de `npm test` (Vitest) porque no son pruebas de la aplicación. Ningún script debería usarse como control obligatorio del flujo sin que sus pruebas pasen.

## Mantenerlas

- Entran y cambian por PR, como el código, y sus scripts llevan pruebas.
- Si un PR cambia una convención, la estructura o un componente de `common/`, ese PR actualiza la guía y las skills afectadas.
- Antes de agregar una skill externa: leer su `SKILL.md` y sus scripts, preferir fuentes oficiales, revisar la licencia y no instalar paquetes remotos sin autorización ni versión fijada.
