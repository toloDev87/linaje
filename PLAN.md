# Linaje — Estado actual

> Solo el presente. Fork de [Parenthèse](https://github.com/IliesAllali/parenthese) con licencia
> PolyForm Noncommercial 1.0.0: el aviso `Required Notice: Copyright Ilies Allali` y el texto de
> la licencia no se tocan. El nombre y el logo de Parenthèse son del autor original.

---

## Estado

`toloDev87/linaje`, directorio `~/Projects/web/linaje`. `origin` = `toloDev87/linaje`,
`upstream` = `IliesAllali/parenthese`. La versión vive en `CHANGELOG.md` y en etiquetas
`linaje-vX.Y.Z` (prefijo propio, para no chocar con las `vX.Y.Z` del autor original).

Probados en el navegador con una base real: apellidos a la española (también en propuestas de
familiares), fusión de duplicados, mapa de la familia, libro de fichas, impresión de la ficha,
aniversario de boda y apertura sin red. También están el locale `es`, el matrimonio religioso y las
estadísticas.
Verde en local: lint, pruebas de frontend y de backend (con PostgreSQL), build y design-system.

## Siguiente paso

Desplegar y recargar nginx con la nueva cabecera (`microphone=(self)`), y probar en un móvil real el
dictado (en local, solo con un micrófono simulado) y la respuesta de voz de un familiar (sin probar).

## Pendientes: código

- **GEDCOM:** las coordenadas (`birthLat` / `birthLng`) no se exportan ni se importan (`PLAC` → `MAP`).
- **Apellidos:** al cambiar `lastName` en la ficha, `apellido1` y `apellido2` no se actualizan, ni al revés.
- **Fuentes:** `sourceList` se guarda, pero nada la lee todavía.
- **Prueba inestable:** `miniature-youtube.db.test.ts` puede fallar con el equipo cargado: si la miniatura se
  guarda entre dos lecturas, `ensureYoutubeThumbnail` la pide otra vez. Inofensivo; viene del proyecto original.
- **Dependencias:** `npm audit` avisa de `mysql2`, que llega con la herramienta `prisma`. La app usa
  PostgreSQL y no lo carga; esperar a una versión de Prisma que lo actualice.
