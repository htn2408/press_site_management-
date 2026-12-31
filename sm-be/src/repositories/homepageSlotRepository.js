import { prisma } from "../config/db.js";

const ARTICLE_CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  sapo: true,
  status: true,
  category_id: true,
  sub_category_id: true,
  cover_image: true,
  published_at: true,
  updated_at: true,
  view_count: true,
  categories_articles_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  categories_articles_sub_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  users_articles_author_idTousers: {
    select: { id: true, full_name: true, pen_name: true },
  },
};

export async function findAllSlots(db = prisma) {
  return db.homepage_slots.findMany({
    include: {
      articles: {
        select: ARTICLE_CARD_SELECT,
      },
    },
    orderBy: { slot_key: "asc" },
  });
}

export async function findPublishedArticles(db = prisma, { limit = 150 } = {}) {
  return db.articles.findMany({
    where: { status: "published" },
    select: ARTICLE_CARD_SELECT,
    orderBy: [{ published_at: "desc" }, { updated_at: "desc" }],
    take: limit,
  });
}

export async function findMostReadPublished(db = prisma, limit = 6) {
  return db.articles.findMany({
    where: { status: "published" },
    select: ARTICLE_CARD_SELECT,
    orderBy: [{ view_count: "desc" }, { published_at: "desc" }],
    take: limit,
  });
}

export async function findArticlesByIds(ids, db = prisma) {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  return db.articles.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      title: true,
      status: true,
      category_id: true,
      categories_articles_category_idTocategories: {
        select: { id: true, name: true },
      },
    },
  });
}

export async function upsertSlot(
  { slotKey, sectionId, categoryId, articleId, updatedBy },
  db = prisma
) {
  return db.homepage_slots.upsert({
    where: { slot_key: slotKey },
    create: {
      slot_key: slotKey,
      section_id: sectionId,
      category_id: categoryId ?? null,
      article_id: articleId ?? null,
      updated_by: updatedBy ?? null,
    },
    update: {
      section_id: sectionId,
      category_id: categoryId ?? null,
      article_id: articleId ?? null,
      updated_by: updatedBy ?? null,
    },
  });
}

export async function deleteSlotsByKeys(slotKeys, db = prisma) {
  if (!Array.isArray(slotKeys) || slotKeys.length === 0) return;
  await db.homepage_slots.deleteMany({
    where: { slot_key: { in: slotKeys } },
  });
}
