'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { authenticatedAction } from '@/lib/auth';
import { ENTITY_SCHEMAS } from '@/lib/entity-form';
import { deleteEntity, ENTITY_TYPES, entityTable, isEntityCurrent, saveEntity, type EntityType } from '@/lib/entity-store';

const typeSchema = z.enum(ENTITY_TYPES);
const idSchema = z.string().uuid();

function refreshPages(type: EntityType) {
  revalidateTag('portfolio');
  revalidatePath('/');
  revalidatePath('/projects/[slug]', 'page');
  revalidatePath(`/admin/${type}`);
}

export async function saveEntityAction(type: string, data: unknown) {
  const entity = typeSchema.parse(type);
  return authenticatedAction(ENTITY_SCHEMAS[entity], data, async (validated) => {
    const id = await saveEntity(entity, validated);
    refreshPages(entity);
    return { success: true, id };
  });
}

export async function deleteEntityAction(type: string, id: string) {
  return authenticatedAction(z.object({ type: typeSchema, id: idSchema }), { type: type as EntityType, id }, async (val) => {
    await deleteEntity(val.type, val.id);
    refreshPages(val.type);
    return { success: true };
  });
}

export async function reorderEntitiesAction(type: string, ids: string[]) {
  return authenticatedAction(z.object({ type: typeSchema, ids: z.array(idSchema).min(1) }), { type: type as EntityType, ids }, async (val) => {
    const table = entityTable(val.type);
    await Promise.all(
      val.ids.map((id, index) => db.update(table).set({ displayOrder: index + 1 }).where(eq(table.id, id)))
    );
    refreshPages(val.type);
    return { success: true };
  });
}

/** False when the entry was saved or deleted elsewhere after a form was opened. */
export async function isEntityCurrentAction(type: string, id: string, updatedAt: string) {
  return authenticatedAction(
    z.object({ type: typeSchema, id: idSchema, updatedAt: z.string().datetime() }),
    { type: type as EntityType, id, updatedAt },
    (val) => isEntityCurrent(val.type, val.id, val.updatedAt)
  );
}
