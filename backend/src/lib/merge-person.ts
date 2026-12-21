// Fusión de dos personas duplicadas: todo lo de la duplicada pasa a la que se queda
// (uniones, filiaciones, medios, etiquetas de medios, momentos, peticiones) y la duplicada
// se marca como borrada. Los datos que falten en la que se queda se copian de la duplicada.

import { Prisma, type PrismaClient } from '../generated/prisma/client.js'

type Db = PrismaClient | Prisma.TransactionClient

export type MergeResult = {
  unions: number
  links: number
  medias: number
  tags: number
  events: number
}

// Campos que se copian cuando la que se queda los tiene vacíos
const FILLABLE = [
  'birthName', 'apellido1', 'apellido2', 'nickname', 'birthDate', 'deathDate', 'birthPlace',
  'deathPlace', 'profession', 'region', 'nationality', 'notes', 'avatarPath', 'avatarMimeType',
  'avatarCrop', 'avatarBlurhash', 'sex',
] as const

export async function mergePersonInto(
  db: Db,
  treeId: string,
  keepId: string,
  dropId: string,
  actorUserId: string | null,
  now = new Date(),
): Promise<MergeResult | null> {
  if (keepId === dropId) return null
  const [keep, drop] = await Promise.all([
    db.person.findFirst({ where: { id: keepId, treeId, deletedAt: null } }),
    db.person.findFirst({ where: { id: dropId, treeId, deletedAt: null } }),
  ])
  if (!keep || !drop) return null

  const fill: Record<string, unknown> = {}
  for (const field of FILLABLE) {
    const value = (keep as Record<string, unknown>)[field]
    const other = (drop as Record<string, unknown>)[field]
    if ((value === null || value === undefined || value === '') && other !== null && other !== undefined) {
      fill[field] = other
    }
  }
  if (Object.keys(fill).length > 0) {
    await db.person.update({ where: { id: keepId }, data: { ...fill, updatedBy: actorUserId } })
  }

  const unions = await db.union.updateMany({
    where: { treeId, deletedAt: null, partner1PersonId: dropId },
    data: { partner1PersonId: keepId },
  })
  // partner2 es opcional: se reasigna aparte para no tocar el partner1 de las demás
  const unions2 = await db.union.updateMany({
    where: { treeId, deletedAt: null, partner2PersonId: dropId },
    data: { partner2PersonId: keepId },
  })

  const links = await db.parentChildLink.updateMany({
    where: { treeId, deletedAt: null, parentPersonId: dropId },
    data: { parentPersonId: keepId },
  })
  const links2 = await db.parentChildLink.updateMany({
    where: { treeId, deletedAt: null, childPersonId: dropId },
    data: { childPersonId: keepId },
  })

  const medias = await db.mediaItem.updateMany({
    where: { treeId, deletedAt: null, personId: dropId },
    data: { personId: keepId },
  })

  const tags = await db.mediaPersonTag.updateMany({
    where: { treeId, personId: dropId },
    data: { personId: keepId },
  })

  const events = await db.lifeEvent.updateMany({
    where: { treeId, deletedAt: null, personId: dropId },
    data: { personId: keepId },
  })

  await db.person.updateMany({
    where: { id: dropId, treeId, deletedAt: null },
    data: { deletedAt: now, updatedBy: actorUserId, avatarPath: null, avatarMimeType: null, avatarCrop: Prisma.DbNull, avatarBlurhash: null, immichPersonId: null },
  })

  return {
    unions: unions.count + unions2.count,
    links: links.count + links2.count,
    medias: medias.count,
    tags: tags.count,
    events: events.count,
  }
}
