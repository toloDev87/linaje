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

Locale `es` hecho: diccionario completo en `frontend/src/i18n/es/` (1.469 entradas), nombres de
parentesco en `frontend/src/utils/kinship/es.js`, plantillas de correo en `backend/src/lib/`
y `es` en `LANGUAGES` y `MAIL_LOCALES`. Verde: lint, 834 tests de frontend, 501 de backend,
build y design-system check.

## Siguiente paso

Mapa de la familia (`geoMedia.js` ya proyecta Mercator) o estadísticas del árbol.

## Pendientes

- Apellidos a la española: hecho lo básico (`apellido1`/`apellido2` en el schema, herencia padre+madre
  al añadir un hijo, `SURN` en GEDCOM). Falta editar los dos apellidos en la ficha de una persona
  existente y usarlos en búsqueda y duplicados.
- PWA: hecho el manifest y el service worker (página y archivos del build; la API nunca se guarda).
  Falta probar la instalación en un móvil real.
- Mapa de la familia (`geoMedia.js` ya proyecta Mercator); estadísticas del árbol;
  fusión de duplicados; "¿cómo estamos emparentados?" (el camino y la etiqueta ya salen al pasar
  el ratón, `galaxy/pathfinding.js`).
- Bautismo y matrimonio religioso; fuentes estructuradas por hecho; libro PDF; entrevistas
  guiadas; recordatorios de aniversarios; dictado por voz.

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
- CI está `active` pero no se dispara con los push a `main` (dos push y ningún run en
  `actions/runs`; el workflow no tiene `workflow_dispatch`, así que tampoco se puede lanzar a
  mano). Los tests se pasan en local. Investigar antes de confiar en CI.
- `docs/immich-memories.md`: falta validar contra una instancia Immich real.
