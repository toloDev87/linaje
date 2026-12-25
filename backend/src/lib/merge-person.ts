// Fusión de dos personas duplicadas: todo lo de la duplicada pasa a la que se queda (uniones, filiaciones, medios,
// etiquetas, momentos, peticiones, raíz del árbol) y la duplicada se marca como borrada. Los datos que falten en la
// que se queda se copian de la duplicada.

import { Prisma, type Person, type PrismaClient } from '../generated/prisma/client.js'
import { snapshotEntity } from './entity-snapshot.js'
import { avatarThumbnailPath } from './photo-thumbnail.js'

type Db = PrismaClient | Prisma.TransactionClient

export type MergeResult = {
  unions: number
  links: number
  medias: number
  tags: number
  events: number
  filePaths: string[]
}

const FILLABLE = [
  'birthName', 'apellido1', 'apellido2', 'nickname', 'birthPlace', 'deathPlace', 'profession', 'region',
  'nationality', 'sex', 'immichPersonId',
] as const

// La duplicada aporta la fecha si falta, o si la tiene al día y la otra solo aproximada (el 1 de enero es « solo el año »)
function bringsBetterDate(date: Date | null, precision: string | null, other: Date | null, otherPrecision: string | null): boolean {
  if (!other) return false
  if (!date) return true
  return Boolean(precision) && !otherPrecision && !other.toISOString().includes('-01-01T')
}

const isEmpty = (value: unknown) => value === null || value === undefined || value === ''

function missingData(keep: Person, drop: Person): Prisma.PersonUncheckedUpdateInput {
  const fill: Record<string, unknown> = {}
  for (const field of FILLABLE) {
    if (isEmpty(keep[field]) && !isEmpty(drop[field])) fill[field] = drop[field]
  }
  // Una fecha viaja con su precisión: sin ella, «hacia 1900» pasaría a ser una fecha exacta
  if (bringsBetterDate(keep.birthDate, keep.birthDatePrecision, drop.birthDate, drop.birthDatePrecision)) {
    Object.assign(fill, { birthDate: drop.birthDate, birthDatePrecision: drop.birthDatePrecision, birthDateEnd: drop.birthDateEnd })
  }
  if (bringsBetterDate(keep.deathDate, keep.deathDatePrecision, drop.deathDate, drop.deathDatePrecision)) {
    Object.assign(fill, { deathDate: drop.deathDate, deathDatePrecision: drop.deathDatePrecision, deathDateEnd: drop.deathDateEnd, isDeceased: false })
  } else if (!keep.deathDate && !keep.isDeceased && drop.isDeceased) {
    fill.isDeceased = true
  }
  const samePlace = isEmpty(keep.birthPlace) || keep.birthPlace === drop.birthPlace
  if (keep.birthLat === null && keep.birthLng === null && drop.birthLat !== null && drop.birthLng !== null && samePlace) {
    Object.assign(fill, { birthLat: drop.birthLat, birthLng: drop.birthLng })
  }
  if (!keep.avatarPath && drop.avatarPath) {
    Object.assign(fill, {
      avatarPath: drop.avatarPath,
      avatarMimeType: drop.avatarMimeType,
      avatarCrop: drop.avatarCrop ?? Prisma.DbNull,
      avatarBlurhash: drop.avatarBlurhash,
    })
  }
  if (!keep.familyView && drop.familyView === 'discreet') fill.familyView = 'discreet'
  if (drop.notes && drop.notes !== keep.notes) fill.notes = keep.notes ? `${keep.notes}\n\n${drop.notes}` : drop.notes
  return fill
}

async function areRelated(db: Db, treeId: string, a: string, b: string): Promise<boolean> {
  const union = await db.union.findFirst({
    where: {
      treeId,
      deletedAt: null,
      OR: [{ partner1PersonId: a, partner2PersonId: b }, { partner1PersonId: b, partner2PersonId: a }],
    },
    select: { id: true },
  })
  if (union) return true

  const links = await db.parentChildLink.findMany({
    where: { treeId, deletedAt: null },
    select: { parentPersonId: true, childPersonId: true },
  })
  const parentsOf = new Map<string, string[]>()
  for (const link of links) {
    parentsOf.set(link.childPersonId, [...(parentsOf.get(link.childPersonId) ?? []), link.parentPersonId])
  }
  const descendsFrom = (person: string, ancestor: string) => {
    const seen = new Set([person])
    const pending = [person]
    while (pending.length > 0) {
      for (const parent of parentsOf.get(pending.pop()!) ?? []) {
        if (parent === ancestor) return true
        if (seen.has(parent)) continue
        seen.add(parent)
        pending.push(parent)
      }
    }
    return false
  }
  return descendsFrom(a, b) || descendsFrom(b, a)
}

// Nacimiento, fallecimiento y matrimonio existen una sola vez por persona o unión: el segundo se vuelca en el primero
async function foldSingleEvents(db: Db, treeId: string, owner: { personId: string } | { unionId: string }, types: string[], movedIds: Set<string>, now: Date) {
  const events = await db.lifeEvent.findMany({ where: { treeId, deletedAt: null, type: { in: types }, ...owner } })
  for (const type of types) {
    const survivor = events.find((event) => event.type === type && !movedIds.has(event.id))
    if (!survivor) continue
    for (const event of events.filter((other) => other.type === type && movedIds.has(other.id))) {
      await db.lifeEvent.update({
        where: { id: survivor.id },
        data: {
          ...(!survivor.notes && event.notes ? { notes: event.notes } : {}),
          ...(!survivor.sources && event.sources ? { sources: event.sources, sourceList: event.sourceList ?? Prisma.DbNull } : {}),
        },
      })
      await db.mediaItem.updateMany({ where: { treeId, lifeEventId: event.id }, data: { lifeEventId: survivor.id } })
      await db.lifeEvent.update({ where: { id: event.id }, data: { deletedAt: now } })
    }
  }
}

async function moveUnions(db: Db, treeId: string, keepId: string, dropId: string, now: Date): Promise<number> {
  const ofPerson = (personId: string) => db.union.findMany({
    where: { treeId, deletedAt: null, OR: [{ partner1PersonId: personId }, { partner2PersonId: personId }] },
  })
  const [kept, moved] = [await ofPerson(keepId), await ofPerson(dropId)]
  const partnerOf = (union: (typeof kept)[number], personId: string) => (
    union.partner1PersonId === personId ? union.partner2PersonId : union.partner1PersonId
  )

  for (const union of moved) {
    const partner = partnerOf(union, dropId)
    const same = partner ? kept.find((other) => partnerOf(other, keepId) === partner) : undefined
    if (!same) {
      await db.union.update({
        where: { id: union.id },
        data: union.partner1PersonId === dropId ? { partner1PersonId: keepId } : { partner2PersonId: keepId },
      })
      continue
    }
    await db.union.update({
      where: { id: same.id },
      data: {
        ...(!same.unionType && union.unionType ? { unionType: union.unionType } : {}),
        ...(!same.startDate && union.startDate ? { startDate: union.startDate, startDatePrecision: union.startDatePrecision } : {}),
        ...(!same.endDate && union.endDate ? { endDate: union.endDate, endDatePrecision: union.endDatePrecision } : {}),
        ...(!same.startPlace && union.startPlace ? { startPlace: union.startPlace } : {}),
        ...(!same.endReason && union.endReason ? { endReason: union.endReason } : {}),
      },
    })
    await db.parentChildLink.updateMany({ where: { treeId, viaUnionId: union.id }, data: { viaUnionId: same.id } })
    const events = await db.lifeEvent.findMany({ where: { treeId, deletedAt: null, unionId: union.id }, select: { id: true } })
    await db.lifeEvent.updateMany({ where: { treeId, deletedAt: null, unionId: union.id }, data: { unionId: same.id } })
    await foldSingleEvents(db, treeId, { unionId: same.id }, ['marriage'], new Set(events.map((event) => event.id)), now)
    await db.union.update({ where: { id: union.id }, data: { deletedAt: now } })
  }
  return moved.length
}

async function moveLinks(db: Db, treeId: string, keepId: string, dropId: string, now: Date): Promise<number> {
  const ofPerson = (personId: string) => db.parentChildLink.findMany({
    where: { treeId, deletedAt: null, OR: [{ parentPersonId: personId }, { childPersonId: personId }] },
  })
  const [kept, moved] = [await ofPerson(keepId), await ofPerson(dropId)]
  for (const link of moved) {
    const parentPersonId = link.parentPersonId === dropId ? keepId : link.parentPersonId
    const childPersonId = link.childPersonId === dropId ? keepId : link.childPersonId
    const same = kept.find((other) => other.parentPersonId === parentPersonId && other.childPersonId === childPersonId)
    if (!same) {
      await db.parentChildLink.update({ where: { id: link.id }, data: { parentPersonId, childPersonId } })
      continue
    }
    if (!same.viaUnionId && link.viaUnionId) {
      await db.parentChildLink.update({ where: { id: same.id }, data: { viaUnionId: link.viaUnionId } })
    }
    await db.parentChildLink.update({ where: { id: link.id }, data: { deletedAt: now } })
  }
  return moved.length
}

async function moveAsks(db: Db, treeId: string, keepId: string, dropId: string) {
  await db.familyAsk.updateMany({ where: { treeId, recipientPersonId: dropId }, data: { recipientPersonId: keepId } })
  await db.familyAsk.updateMany({ where: { treeId, askerPersonId: dropId }, data: { askerPersonId: keepId } })
  const asks = await db.familyAsk.findMany({ where: { treeId, aboutPersonIds: { has: dropId } }, select: { id: true, aboutPersonIds: true } })
  for (const ask of asks) {
    const aboutPersonIds = [...new Set(ask.aboutPersonIds.map((id) => (id === dropId ? keepId : id)))]
    await db.familyAsk.update({ where: { id: ask.id }, data: { aboutPersonIds } })
  }
}

const CHANGE_PERSON_REFS = ['partner1PersonId', 'partner2PersonId', 'parentPersonId', 'childPersonId'] as const

// Las propuestas pendientes sobre la duplicada pasan a la que se queda; sin esto ya no se podrían aprobar.
// Un borrado propuesto no se mueve (aprobarlo borraría a la persona que se queda), ni una relación entre las dos.
async function movePendingChanges(db: Db, treeId: string, keepId: string, dropId: string) {
  const session = { treeId, status: 'pending' as const }
  const kept = await snapshotEntity(db, treeId, 'person', keepId)
  await db.contributionChange.updateMany({
    where: { session, entityType: 'person', action: 'update', entityId: dropId },
    data: { entityId: keepId, beforeJson: (kept ?? Prisma.DbNull) as Prisma.InputJsonObject },
  })
  const relations = await db.contributionChange.findMany({
    where: { session, entityType: { in: ['union', 'parent_child_link'] }, action: { in: ['create', 'update'] } },
    select: { id: true, beforeJson: true, afterJson: true },
  })
  for (const { id, beforeJson, afterJson } of relations) {
    const before = withKeptPerson(beforeJson, keepId, dropId)
    const after = withKeptPerson(afterJson, keepId, dropId)
    if (before || after) await db.contributionChange.update({ where: { id }, data: { ...(before && { beforeJson: before }), ...(after && { afterJson: after }) } })
  }
}

function withKeptPerson(json: Prisma.JsonValue, keepId: string, dropId: string): Prisma.InputJsonObject | null {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null
  const refs = CHANGE_PERSON_REFS.filter((field) => json[field] === dropId)
  if (refs.length === 0 || CHANGE_PERSON_REFS.some((field) => json[field] === keepId)) return null
  return { ...json, ...Object.fromEntries(refs.map((field) => [field, keepId])) } as Prisma.InputJsonObject
}

// Devuelve null si falta una de las dos, y 'related' si son pareja o una desciende de la otra: padre e hijo con el
// mismo nombre no son un duplicado, y fusionarlos dejaría a alguien como antepasado de sí mismo.
export async function mergePersonInto(
  db: Db,
  treeId: string,
  keepId: string,
  dropId: string,
  actorUserId: string | null,
  now = new Date(),
): Promise<MergeResult | 'related' | null> {
  if (keepId === dropId) return null
  const [keep, drop] = [
    await db.person.findFirst({ where: { id: keepId, treeId, deletedAt: null } }),
    await db.person.findFirst({ where: { id: dropId, treeId, deletedAt: null } }),
  ]
  if (!keep || !drop) return null
  if (await areRelated(db, treeId, keepId, dropId)) return 'related'

  const fill = missingData(keep, drop)
  if (Object.keys(fill).length > 0) {
    await db.person.update({ where: { id: keepId }, data: { ...fill, updatedBy: actorUserId } })
  }

  const unions = await moveUnions(db, treeId, keepId, dropId, now)
  const links = await moveLinks(db, treeId, keepId, dropId, now)

  const medias = await db.mediaItem.updateMany({
    where: { treeId, deletedAt: null, personId: dropId },
    data: { personId: keepId },
  })

  // Una persona solo puede estar etiquetada una vez por foto
  const keptTags = await db.mediaPersonTag.findMany({ where: { treeId, personId: keepId }, select: { mediaId: true } })
  await db.mediaPersonTag.deleteMany({
    where: { treeId, personId: dropId, mediaId: { in: keptTags.map((tag) => tag.mediaId) } },
  })
  const tags = await db.mediaPersonTag.updateMany({ where: { treeId, personId: dropId }, data: { personId: keepId } })

  const movedEvents = await db.lifeEvent.findMany({ where: { treeId, deletedAt: null, personId: dropId }, select: { id: true } })
  const events = await db.lifeEvent.updateMany({
    where: { treeId, deletedAt: null, personId: dropId },
    data: { personId: keepId },
  })
  await foldSingleEvents(db, treeId, { personId: keepId }, ['birth', 'death'], new Set(movedEvents.map((event) => event.id)), now)

  await moveAsks(db, treeId, keepId, dropId)
  await movePendingChanges(db, treeId, keepId, dropId)
  await db.tree.updateMany({ where: { id: treeId, rootPersonId: dropId }, data: { rootPersonId: keepId } })

  await db.person.updateMany({
    where: { id: dropId, treeId, deletedAt: null },
    data: { deletedAt: now, updatedBy: actorUserId, avatarPath: null, avatarMimeType: null, avatarCrop: Prisma.DbNull, avatarBlurhash: null, immichPersonId: null },
  })

  const orphanAvatar = keep.avatarPath && drop.avatarPath && drop.avatarPath !== keep.avatarPath ? drop.avatarPath : null
  return {
    unions,
    links,
    medias: medias.count,
    tags: tags.count,
    events: events.count,
    filePaths: orphanAvatar && !/^https?:\/\//.test(orphanAvatar) ? [orphanAvatar, avatarThumbnailPath(orphanAvatar)] : [],
  }
}
