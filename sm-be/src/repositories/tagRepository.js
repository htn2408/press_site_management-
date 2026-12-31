import { prisma } from "../config/db.js";

export async function upsertBySlug({ id, name, slug }, db = prisma) {
  return db.tags.upsert({
    where: { slug },
    update: { name },
    create: { id, name, slug },
  });
}

export async function replaceArticleTags(articleId, tagIds, db = prisma) {
  await db.article_tags.deleteMany({
    where: { article_id: articleId },
  });

  if (tagIds.length > 0) {
    await db.article_tags.createMany({
      data: tagIds.map((tagId) => ({
        article_id: articleId,
        tag_id: tagId,
      })),
      skipDuplicates: true,
    });
  }
}
