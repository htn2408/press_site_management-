import { prisma } from "../config/db.js";

export async function findLatestByArticleId(articleId, db = prisma) {
  return db.article_revisions.findFirst({
    where: { article_id: articleId },
    orderBy: { version_no: "desc" },
  });
}

export async function findByIdAndArticle(revisionId, articleId, db = prisma) {
  return db.article_revisions.findFirst({
    where: {
      id: revisionId,
      article_id: articleId,
    },
  });
}

export async function create(data, db = prisma) {
  return db.article_revisions.create({ data });
}

export async function pruneOldRevisions(articleId, maxKeep = 15, db = prisma) {
  const excess = await db.article_revisions.findMany({
    where: { article_id: articleId },
    orderBy: { version_no: "desc" },
    skip: maxKeep,
    select: { id: true },
  });

  if (excess.length > 0) {
    await db.article_revisions.deleteMany({
      where: {
        id: { in: excess.map((r) => r.id) },
      },
    });
  }
}
