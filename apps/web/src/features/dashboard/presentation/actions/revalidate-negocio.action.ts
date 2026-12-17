'use server';

import { revalidatePath } from 'next/cache';

/** Purges the cached public profile page so edits appear immediately without a manual reload. */
export async function revalidateNegocioPublico(slug: string): Promise<void> {
  if (!slug) return;
  revalidatePath(`/comercio/${slug}`);
}
