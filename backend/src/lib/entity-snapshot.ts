import type { Prisma, PrismaClient } from '../generated/prisma/client.js'
import { sexOrNull } from './person-sex.js'

type Db = PrismaClient | Prisma.TransactionClient

export const SNAPSHOT_ENTITY_TYPES = new Set(['person', 'union', 'parent_child_link'])

// État actuel d'une personne, union ou lien, tel qu'on le montre à la relecture. null : introuvable dans l'arbre.
export async function snapshotEntity(
  db: Db,
  treeId: string,
  entityType: string,
  entityId: string,
): Promise<Record<string, unknown> | null> {
  if (entityType === 'person') {
    const current = await db.person.findFirst({
      where: { id: entityId, treeId, deletedAt: null },
      select: {
        firstName: true,
        lastName: true,
        birthName: true,
        apellido1: true,
        apellido2: true,
        nickname: true,
        birthDate: true,
        deathDate: true,
        isDeceased: true,
        toVerify: true,
        birthPlace: true,
        birthLat: true,
        birthLng: true,
        deathPlace: true,
        profession: true,
        region: true,
        nationality: true,
        sex: true,
        notes: true,
      },
    })
    if (!current) return null
    return {
      ...current,
      birthDate: current.birthDate?.toISOString().slice(0, 10) ?? null,
      deathDate: current.deathDate?.toISOString().slice(0, 10) ?? null,
      sex: sexOrNull(current.sex),
    }
  }

  if (entityType === 'union') {
    const current = await db.union.findFirst({
      where: { id: entityId, treeId, deletedAt: null },
      select: { partner1PersonId: true, partner2PersonId: true, unionType: true, startDate: true, endDate: true, endDatePrecision: true, endReason: true, displayOrder: true },
    })
    if (!current) return null
    return {
      ...current,
      startDate: current.startDate?.toISOString().slice(0, 10) ?? null,
      endDate: current.endDate?.toISOString().slice(0, 10) ?? null,
    }
  }

  if (entityType === 'parent_child_link') {
    const current = await db.parentChildLink.findFirst({
      where: { id: entityId, treeId, deletedAt: null },
      select: { parentPersonId: true, childPersonId: true, viaUnionId: true, parentageType: true, displayOrder: true },
    })
    return current ? { ...current } : null
  }

  return null
}
