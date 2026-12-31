import { prisma } from "../config/db.js";

export async function create(data, db = prisma) {
  return db.article_notes.create({ data });
}

export async function findByArticleId(articleId, db = prisma) {
  return db.article_notes.findMany({
    where: { article_id: articleId },
    orderBy: { created_at: "asc" },
  });
}
