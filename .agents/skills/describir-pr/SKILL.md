---
name: describir-pr
description: Prepara el título y la descripción de un pull request del frontend como un paquete de entrega trazable (tarea, HU, qué se implementó, decisiones, impacto técnico, validación real y evidencia), a partir de los commits y el diff de la rama. Usar al pedir la descripción de un PR o el resumen de entrega de una rama. Solo redacta, no publica.
---

# Describir un PR

Lee primero la guía técnica del frontend (`guia_reglas_frontend_para_desarrolladores.md`), sección 11 (ramas, commits, push y pull request).

Esta skill solo redacta y prepara. Puede proponer el título y el body y listar lo que falta, pero no hace push, no crea ni actualiza el PR, no asigna reviewers y no publica nada sin autorización explícita de la persona.

## 1. Definir el rango

Hay que saber de dónde nació la rama y a dónde apunta el PR:

| Tipo de tarea | La rama nace de | El PR apunta a |
| --- | --- | --- |
| Independiente | `develop` | `test` |
| Dependiente de otra rama o PR | la rama padre | la rama padre |

- Si el PR ya existe, usar su base real y su HEAD actual tal como los muestra GitHub (o `gh pr view --json baseRefName,headRefOid` si `gh` está instalado).
- Si no se puede determinar la base de forma inequívoca, o `git merge-base --all <origen> HEAD` devuelve más de un commit, detenerse y preguntar a la persona. No elegir una base en silencio.
- Verificar que la rama esté actualizada con un merge commit desde `test` o desde la rama padre. Si no lo está, anotarlo como pendiente.

Con el rango claro (por ejemplo, tarea independiente):

```bash
git fetch
git log --oneline origin/develop..HEAD
git diff --stat origin/develop...HEAD
git diff origin/develop...HEAD
```

Sacar las referencias del nombre de la rama y de los commits. Según la guía, la rama sigue el formato `tipo/referenciaTaiga-historiaDeUsuario-descripcion` (por ejemplo `fix/321-hu-037-usuarios-filtro-estado`: Taiga 321, HU-037). Si falta alguna referencia, preguntarla; no inventarla.

Si la skill `revisar-cambios` está disponible, correr su preflight y usar el resultado real en la validación.

## 2. Título

El título del PR usa las referencias de la tarea, no el mensaje del commit:

```text
[HU-042][T-124] Agregar formulario de creación de usuario
```

Los commits conservan Conventional Commits (`feat(usuario): agregar formulario de creación`), pero ese texto no se reutiliza como título del PR.

## 3. Body

Generar como mínimo esta estructura:

```md
## Tarea y HU
- Taiga:
- HU:
- RF:
- Tipo:

## Qué se implementó
- <comportamiento funcional entregado>

### Componentes principales afectados
- <módulo o componente>: <qué cambió y por qué>

## Por qué se decidió así
- <decisión técnica o patrón reutilizado>
- Si no hubo una decisión nueva, indicar qué patrón existente se siguió.

## Contrato o impacto técnico
- Pantalla o módulo:
- Endpoint(s):
- Request/response relevante:
- Roles o permisos:
- Traducciones:
- Dependencias:
- Cambios de configuración:

## Validación de desarrollo

### Automática
- [ ] `npm ci`
- [ ] `npm run build`
- [ ] `npm test` — <resultado real>
- [ ] Preflight `revisar-cambios` — <resultado real>
- [ ] E2E aislado — <archivo y resultado> | No aplica: <motivo>

### Manual
- [ ] <paso concreto ejecutado>
- [ ] <resultado comprobado>

## Evidencia de desarrollo
- Captura de la funcionalidad ejecutada:
- Captura de validación o error, cuando aplique:
- Evidencia completa:
- CI:

## Dependencias / fuera de alcance
- Dependencia:
- Tarea o PR relacionado:
- Fuera de alcance:

## Notas para el revisor
- <riesgos, dudas o aspectos que deben verificarse>
```

`Componentes principales afectados` y `Notas para el revisor` se pueden omitir cuando de verdad no aporten información. Nunca se omiten las referencias, el comportamiento implementado, la decisión, el impacto técnico, la validación ni las dependencias.

## 4. Reglas de contenido

- Resultados reales: solo se marca una casilla si la prueba se ejecutó y pasó. Si no se ejecutó, dejarla sin marcar y escribir "pendiente" (`- [ ] npm test — pendiente`). Nunca marcar algo como aprobado por inferencia.
- E2E: solo cuenta si se ejecutó en un ambiente aislado y con confirmación de la persona (ver la skill `pruebas-desde-rf`). Si no, "No aplica" o "pendiente" con el motivo.
- Evidencia: las capturas muestran los estados relevantes de la funcionalidad (pantalla o flujo ejecutado, formulario o acción, validación o error cuando aplique y resultado final). El formato "antes / después" aplica sobre todo a correcciones visuales.
- No listar archivos que solo cambian saltos de línea. Si el PR mezcla temas, decirlo en las notas.

## 5. Entrega

Entregar a la persona el título y el body propuestos, más una lista de pendientes (capturas, pruebas sin correr, referencias faltantes, rama desactualizada). La persona decide si publica, cuándo y a quién asigna como reviewers (según la guía, QA y el líder del proyecto).

## 6. Fila del control de cambios (opcional)

Solo si la persona lo pide explícitamente, proponer además la fila para `Control_de_Cambios.xlsx` (repo `documentacion_inventario`, carpeta `entrega/`), con las columnas de la primera hoja:

| Versión | Fecha | Descripción del cambio | Autor | Módulo/Servicio impactado | Tipo de cambio | Descripción | Comentarios adicionales |
| --- | --- | --- | --- | --- | --- | --- | --- |

- Autor: la persona real que hizo el cambio, nunca una herramienta de IA ni un nombre fijo.
- Versión: la vigente según la política del proyecto (preguntarla si no se conoce); no asumir un valor fijo.
- Fecha: la fecha real del cambio, en formato AAAA-MM-DD.
- Módulo y tipo de cambio (`feature`, `fix`, `refactor`...) según lo que realmente cambió.

Entregarla como tabla para copiar; no editar el .xlsx salvo que la persona lo pida. Esta salida podría separarse más adelante en una skill propia para el control de cambios.
