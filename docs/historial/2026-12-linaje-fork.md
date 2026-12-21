# 2026-12 — Linaje: fork de Parenthèse

## Resultado

- `toloDev87/parenthese` ya era un fork (`isFork: true`, padre `IliesAllali/parenthese`,
  público), con `origin` y `upstream` configurados. No hubo que crear nada.
- Nombre elegido: **Linaje**. Libre como repo y en npm; `linaje.es` no resuelve en DNS
  (comprobar en registrador). Descartados: Alcurnia, Estirpe, Madeja, Savia, Parientes
  (usuario de GitHub cogido o dominio con DNS), Cepa y Solar (colisión semántica).
- `main` local = `upstream/main` (ea4f35b, 17 dic 2026). 816 commits de IliesAllali, 36 de
  dependabot, resto contribuciones. Cero commits propios.

## Decisiones

- Renombrar la marca en un commit aparte y antes de tocar nada más, para que los merges de
  upstream no se peleen (160 ficheros contienen "parenthese": 38 en frontend, 12 en backend).
- Mantener el aviso `Required Notice: Copyright Ilies Allali` y la licencia PolyForm
  Noncommercial 1.0.0: obliga a distribuir los términos con el software. El nombre y el logo
  de Parenthèse son del autor original, de ahí el renombrado.
- Flujo con upstream: `git fetch upstream` → revisar → merge o cherry-pick adaptando.

## Hallazgos útiles

- La app modela nombres a la francesa: `lastName` + `birthName` (`schema.prisma:368-369`).
  `kinNamePrefill` (`frontend/src/utils/kinForm.js:50`) precarga el apellido del padre para
  hijos y hermanos y lo deja vacío para la madre; en el formulario de madre el campo extra es
  "Nom d'usage" y al guardar se convierte en `lastName` (`AddPersonPanel.jsx:200-206`).
  No hay segundo apellido ni derivación padre+madre.
- `birthName` no se exporta a GEDCOM (0 referencias en `backend/src/routes/gedcom.ts`).
- No hay locale `es` (`frontend/src/i18n/index.js`: fr, en, de, zh, it). 1.547 entradas en el
  diccionario inglés; lo que falte cae a inglés y luego a francés.
- `findLikelyDuplicates` (`frontend/src/utils/duplicates.js:7`) solo avisa al añadir; no hay
  pantalla de fusión. `galaxy/pathfinding.js` ya calcula el camino más corto entre dos
  personas para iluminar el árbol (`Galaxy.jsx:1066`).
- `geoMedia.js` proyecta Mercator y lo usa `MediaViewer` para fotos con GPS.
- Sin manifest ni service worker (no hay PWA); sin `window.print` ni `@media print`.
- `docs/immich-memories.md`: falta validar contra una instancia Immich real antes de desplegar.
- Ramas de upstream sin mergear: `feat/google-recupere-compte` (4 dic, 27 ficheros, +583
  líneas) y `deps/cross-spawn` (obsoleta: main ya tiene cross-spawn 7.1.2 en el lock).

## Renombrado (21 dic 2026)

- Directorio `~/Projects/web/parenthese` → `~/Projects/web/linaje`; repo `toloDev87/parenthese`
  → `toloDev87/linaje` (sigue siendo fork); `origin` actualizado. 149 ficheros con la marca.
- Icono: árbol pixel-art (`.icns` de Descargas, 1024 px con antialiasing → se incrusta como PNG
  en `linaje-icon.svg`; no se vectoriza limpio). Lockup `linaje-logo.svg`: icono + "Linaje" en
  Newsreader 400, contornos extraídos con fontTools (`newsreader-latin.woff2`, wght 400, opsz 18).
- `PzMark` pasa de dibujar las paréntesis a mostrar el icono; se borra `pzMarkPaths.js` y las
  reglas CSS `.pz-mark-par/-c/-p/-s`.
- El `og:image` de `index.html` es relativo y `routes/public.ts` lo reescribe con el origen real
  (también en la rama de árbol desconocido); el test de `apercu-lien` espera ahora
  `https://app.exemple.fr/og-image.png`.
- No se tocaron: `LICENSE`, `parenthese.io`, el HKDF de `sealed-secret.ts` (`'parenthese'` es
  dominio de cifrado: cambiarlo invalida secretos), el `appId` de WikiTree, las URLs de upstream.
- Trampa: el reemplazo masivo de `parenthese` alcanzó `IliesAllali/parenthese` en workflows,
  README y `brandUrl`; se corrigió a `toloDev87/linaje` y `PARENTHESE_*` → `LINAJE_*`.
- Verde: lint (0 hard-coded), frontend 829/829, backend 501 (145 skipped sin BD), build,
  design-system check.

## Versión y Actions (21 dic 2026)

- El repo es fork (`isFork: true`, padre `IliesAllali/parenthese`) y GitBoard no ofrece versión
  en forks: `VersionSource.offersRepoVersion` (`ProjectVersion.swift:17`) exige `!isFork`, y
  `RepoItem.isFork` también es cierto por tener remoto `upstream`. No hay `package.json` en la
  raíz, así que la versión solo puede vivir en la etiqueta y en `CHANGELOG.md`.
- Numeración propia con prefijo: `linaje-v0.1.0`, etiqueta anotada sobre el commit que cierra
  `## Unreleased` → `## 0.1.0 (2026-12-21)`. Las `v1.5.5`–`v1.8.0` son del autor original y
  están idénticas en `origin` y `upstream`: usar `v1.9.0` habría chocado al hacer
  `git fetch upstream --tags`. Nunca `git push upstream --tags`.
- Actions: solo **CI** activado (sin secretos, `contents: read`). Los otros cuatro siguen
  desactivados: `Images` publica en `ghcr.io/iliesallali/*`, el namespace del autor original; `Deploy Hostinger` pide secretos
  `HOSTINGER_*` y `SSH_KNOWN_HOSTS` que no existen en el fork; `Storybook sur GitHub Pages` no
  tiene Pages configurado (la API da 404); `Fresh install` clona `IliesAllali/parenthese` y
  luego hace `cd linaje`, que no existe tras ese clone (desajuste del renombrado).
- `main` no está protegida: sin CI, cualquier push entra directo.
