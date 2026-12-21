# Linaje — Estado actual

> Solo el presente. Fork de [Parenthèse](https://github.com/IliesAllali/parenthese) con licencia
> PolyForm Noncommercial 1.0.0: el aviso `Required Notice: Copyright Ilies Allali` y el texto de
> la licencia no se tocan. El nombre y el logo de Parenthèse son del autor original.

---

## Estado

`toloDev87/linaje`, directorio `~/Projects/web/linaje`. `main` = `upstream/main` (ea4f35b) más
el renombrado de la marca, ya hecho y en staging. `origin` = `toloDev87/linaje`,
`upstream` = `IliesAllali/parenthese`.

Renombrado: `Parenthèse` → `Linaje` en 149 ficheros, icono nuevo (árbol pixel-art) y lockup con
el wordmark en Newsreader, favicon, símbolo de carga, Storybook, GEDCOM (`1 SOUR Linaje`),
cookies `linaje_*`, localStorage y variables `LINAJE_*`. El `og:image` genérico lo escribe ahora
el servidor con el origen de la instancia. No se tocaron: `LICENSE`, el dominio `parenthese.io`,
el HKDF de `sealed-secret.ts`, el `appId` de WikiTree ni las URLs de upstream.

## Siguiente paso

Commitear y subir el renombrado (mensaje propuesto: `Renombra el proyecto a Linaje con su
icono`). Después, el locale `es`.

## Pendientes

- Locale `es`: diccionario en `frontend/src/i18n/`, nombres de parentesco en `utils/kinship/`.
- Apellidos a la española: `apellido1` (padre) + `apellido2` (madre) y herencia en el alta de un
  hijo. Toca schema + migración, formulario, prefill (`kinForm.js`), GEDCOM, búsqueda y
  duplicados. Hoy hay `lastName` + `birthName` con el "nom d'usage" francés.
- Mapa de la familia (`geoMedia.js` ya proyecta Mercator); estadísticas del árbol; PWA/offline;
  fusión de duplicados; "¿cómo estamos emparentados?" sobre `galaxy/pathfinding.js`.
- Bautismo y matrimonio religioso; fuentes estructuradas por hecho; libro PDF; entrevistas
  guiadas; recordatorios de aniversarios; dictado por voz.

## Flujo con upstream

`git fetch upstream` → revisar novedades → merge o cherry-pick adaptando. Sin mergear:
`feat/google-recupere-compte` (4 dic) y `deps/cross-spawn` (obsoleta).

## Bloqueos

- `linaje.es` no resuelve en DNS: comprobar en un registrador.
- `docs/immich-memories.md`: falta validar contra una instancia Immich real.
