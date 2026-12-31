import { prisma } from "../config/db.js";

export async function create(data, db = prisma) {
  return db.article_corrections.create({ data });
}

export async function findByArticleId(articleId, db = prisma) {
  return db.article_corrections.findMany({
    where: { article_id: articleId },
    orderBy: { created_at: "desc" },
  });
}
