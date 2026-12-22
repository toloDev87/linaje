# Linaje — Estado actual

> Solo el presente. Fork de [Parenthèse](https://github.com/IliesAllali/parenthese) con licencia
> PolyForm Noncommercial 1.0.0: el aviso `Required Notice: Copyright Ilies Allali` y el texto de
> la licencia no se tocan. El nombre y el logo de Parenthèse son del autor original.

---

## Estado

`toloDev87/linaje`, directorio `~/Projects/web/linaje`. `origin` = `toloDev87/linaje`,
`upstream` = `IliesAllali/parenthese`. La versión vive en `CHANGELOG.md` y en etiquetas
`linaje-vX.Y.Z` (prefijo propio, para no chocar con las `vX.Y.Z` del autor original).

Funcionan, probados en la app con una base real: apellidos a la española, fusión de duplicados,
mapa de la familia, libro de fichas e impresión de la ficha. También están el locale `es`, el
matrimonio religioso y las estadísticas. **No funcionan todavía** el aviso de aniversario de boda
ni, previsiblemente, el dictado (ver Pendientes).
Verde en local: lint, 856 tests de frontend, 655 de backend (con PostgreSQL), build y design-system.

## Siguiente paso

Hacer que las propuestas de familiares admitan apellidos y coordenadas (primer punto de la lista).

## Pendientes: código

- **Propuestas de familiares:** `routes/contributions.ts` no admite `apellido1`, `apellido2`,
  `birthLat` ni `birthLng`. Se pierden al aprobar, y una propuesta que solo cambie esos campos no se
  puede aprobar (`invalid_change_after`). Faltan también en `ProposalCard` y `ContributionPanel`.
- **Aniversario de boda:** no sale nunca, porque `loadGraphData` no copia `startDate` a las uniones.
  Al arreglarlo: saltar fechas aproximadas o de solo el año (`isYearOnly`), y uniones terminadas.
- **Dictado:** nginx manda `Permissions-Policy: microphone=()` (`deploy/nginx*.conf`). Falta también
  `onend` en `utils/dictation.js`: si el navegador corta, el botón se queda en «Parar».
- **Service worker:** guarda como página sin conexión la última visitada, sin mirar `response.ok` ni
  la ruta (un 502 o `/arbre/<slug>`). La caché `linaje-v1` nunca se vacía.
- **Coordenadas:** «40,4» con coma se convierte en `null` y borra el valor sin avisar.
- **Fusión:** elige el candidato con `window.prompt`; debería ser un `Dialog`.
- **Impresión de la ficha:** solo se ofrece en modo edición, y sale el formulario de la pestaña abierta.
- **Menores:** nada lee `sourceList`; `upcomingAnniversaries` no se usa; «Arrêter le dictée» es
  «la dictée»; `frontend/index.html` anuncia `linaje.app`, que no es un dominio propio.

## Pendientes: fuera del código

- PWA: probar la instalación en un móvil real (los criterios de instalabilidad ya están
  verificados con el build servido).
- `docs/immich-memories.md`: falta validar contra una instancia Immich real.
- `linaje.es` no resuelve en DNS: comprobar en un registrador.

## Actions

Solo **CI** está activo (se lanza con cada push o a mano; si dejara de dispararse, ver
`docs/historial/2026-12-linaje-fork.md`). Los otros cuatro siguen desactivados a propósito: `Images`
publica en `ghcr.io/iliesallali/*` (namespace del autor original); `Deploy Hostinger` necesita
secretos que no existen en el fork; `Storybook sur GitHub Pages` no tiene Pages configurado;
`Fresh install` ya clona `toloDev87/linaje`, pero sigue desactivado hasta que se decida si se usa.

## Flujo con upstream

`git fetch upstream` → revisar novedades → merge o cherry-pick adaptando. Sin mergear:
`feat/google-recupere-compte` (4 dic) y `deps/cross-spawn` (obsoleta).
