# Linaje — Estado actual

> Solo el presente. Fork de [Parenthèse](https://github.com/IliesAllali/parenthese) con licencia
> PolyForm Noncommercial 1.0.0: el aviso `Required Notice: Copyright Ilies Allali` y el texto de
> la licencia no se tocan. El nombre y el logo de Parenthèse son del autor original.

---

## Estado

`toloDev87/linaje`, directorio `~/Projects/web/linaje`. `origin` = `toloDev87/linaje`,
`upstream` = `IliesAllali/parenthese`. La versión vive en `CHANGELOG.md` y en etiquetas
`linaje-vX.Y.Z` (prefijo propio, para no chocar con las `vX.Y.Z` del autor original).

Todo lo que había en la lista está hecho y subido: locale `es`, apellidos a la española, PWA,
matrimonio religioso, estadísticas, fusión de duplicados, mapa de la familia, libro de fichas,
dictado por voz, fuentes estructuradas, impresión de la ficha y recordatorios de aniversario.
Verde: lint, 849 tests de frontend, 504 de backend, build, design-system y CI (6/6 jobs).

## Siguiente paso

Nada pendiente de la lista. Lo que queda son cosas fuera del código.

## Pendientes

- PWA: probar la instalación en un móvil real (los criterios de instalabilidad ya están
  verificados con el build servido).
- `docs/immich-memories.md`: falta validar contra una instancia Immich real.
- `linaje.es` no resuelve en DNS: comprobar en un registrador.

## Actions

Solo **CI** está activo y en verde. Los otros cuatro siguen desactivados a propósito: `Images`
publica en `ghcr.io/iliesallali/*` (namespace del autor original); `Deploy Hostinger` necesita
secretos que no existen en el fork; `Storybook sur GitHub Pages` no tiene Pages configurado;
`Fresh install` ya clona `toloDev87/linaje`, pero sigue desactivado hasta que se decida si se usa.

## Flujo con upstream

`git fetch upstream` → revisar novedades → merge o cherry-pick adaptando. Sin mergear:
`feat/google-recupere-compte` (4 dic) y `deps/cross-spawn` (obsoleta).

## CI

CI se dispara con los push a `main` y está en verde (6/6 jobs). En un fork, GitHub no dispara
los workflows con `push` hasta que el archivo se quita y se vuelve a poner (workaround conocido:
`git rm .github/workflows/ci.yml`, commit, push, restaurar, commit, push). Pasó el 21 dic y
después funciona solo. `workflow_dispatch` añadido para lanzarlo a mano.
