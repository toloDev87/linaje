# Linaje — Estado actual

> Solo el presente. Fork de [Parenthèse](https://github.com/IliesAllali/parenthese) con licencia
> PolyForm Noncommercial 1.0.0: el aviso `Required Notice: Copyright Ilies Allali` y el texto de
> la licencia no se tocan. El nombre y el logo de Parenthèse son del autor original.

---

## Estado

`toloDev87/linaje`, directorio `~/Projects/web/linaje`. `main` = `upstream/main` (ea4f35b) más
el renombrado de la marca, ya subido a `origin/main`. `origin` = `toloDev87/linaje`,
`upstream` = `IliesAllali/parenthese`. La versión vive en `CHANGELOG.md` y en etiquetas
`linaje-vX.Y.Z` (prefijo propio, para no chocar con las `vX.Y.Z` del autor original).

Hecho en esta sesión: locale `es` completo (diccionario, parentescos, correos), apellidos a la
 española (`apellido1`/`apellido2`, herencia, ficha, búsqueda, duplicados, GEDCOM), PWA
(manifest y service worker), matrimonio religioso como momento, estadísticas del árbol,
fusión de duplicados, impresión de la ficha, recordatorio de aniversario de boda y el arreglo
de `fresh-install.yml`.
Verde: lint, 842 tests de frontend, 504 de backend, build y design-system check.

## Siguiente paso

Mapa de la familia: `geoMedia.js` ya proyecta Mercator, pero falta guardar coordenadas en las
personas (hoy solo hay `birthPlace`/`deathPlace` como texto).

## Pendientes

- Mapa de la familia: hace falta un campo de coordenadas o geocodificar los lugares.
- Fuentes estructuradas por hecho: hoy son texto libre en los momentos (`sources`).
- Libro PDF: hecho imprimir la ficha; falta un libro con varias fichas.
- Entrevistas guiadas: ya existen las demandas familiares (`FamilyAsk`).
- Dictado por voz: ya existe grabar audio en `FamilyAsk`; falta transcribir.
- PWA: probar la instalación en un móvil real.
- Fusión de duplicados: el botón de la ficha fusiona con el primer candidato y pide
  confirmación; falta poder elegir entre varios candidatos.

## Actions

Solo **CI** está activo. Los otros cuatro siguen desactivados a propósito: `Images` publica en
`ghcr.io/iliesallali/*` (namespace del autor original); `Deploy Hostinger` necesita secretos
que no existen en el fork; `Storybook sur GitHub Pages` no tiene Pages configurado;
`Fresh install` ya clona `toloDev87/linaje` (arreglado), pero sigue desactivado hasta que se
decida si se usa.

## Flujo con upstream

`git fetch upstream` → revisar novedades → merge o cherry-pick adaptando. Sin mergear:
`feat/google-recupere-compte` (4 dic) y `deps/cross-spawn` (obsoleta).

## Bloqueos

- `linaje.es` no resuelve en DNS: comprobar en un registrador.
- CI está `active` pero no se dispara con los push a `main` (varios push y ningún run en
  `actions/runs`; el workflow no tiene `workflow_dispatch`, así que tampoco se puede lanzar a
  mano). Los tests se pasan en local. Investigar antes de confiar en CI.
- `docs/immich-memories.md`: falta validar contra una instancia Immich real.
