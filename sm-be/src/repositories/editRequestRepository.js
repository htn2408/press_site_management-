import { prisma } from "../config/db.js";

const EDITOR_LIST_INCLUDE = {
  articles: {
    select: {
      id: true,
      title: true,
      status: true,
      version: true,
      priority: true,
      pen_name: true,
      category_id: true,
      categories_articles_category_idTocategories: {
        select: { id: true, name: true, slug: true },
      },
      categories_articles_sub_category_idTocategories: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
};

export async function create(data, db = prisma) {
  return db.article_edit_requests.create({ data });
}

export async function findById(id, db = prisma) {
  return db.article_edit_requests.findUnique({
    where: { id },
    include: EDITOR_LIST_INCLUDE,
  });
}

export async function findManyForEditor(
  { status = "open", search = "", allowedCategoryIds = null } = {},
  db = prisma
) {
  if (Array.isArray(allowedCategoryIds) && allowedCategoryIds.length === 0) {
    return [];
  }

  const where = {};

  if (status && status !== "all") {
    where.status = status;
  }
  if (Array.isArray(allowedCategoryIds)) {
    where.articles = { category_id: { in: allowedCategoryIds } };
  }
  if (search) {
    where.OR = [
      { reason: { contains: search } },
      { requested_by_name: { contains: search } },
      { articles: { title: { contains: search } } },
    ];
  }

  return db.article_edit_requests.findMany({
    where,
    include: EDITOR_LIST_INCLUDE,
    orderBy: [{ status: "asc" }, { created_at: "desc" }],
  });
}

export async function countOpen(allowedCategoryIds = null, db = prisma) {
  if (Array.isArray(allowedCategoryIds) && allowedCategoryIds.length === 0) {
    return 0;
  }
  const where = { status: "open" };
  if (Array.isArray(allowedCategoryIds)) {
    where.articles = { category_id: { in: allowedCategoryIds } };
  }
  return db.article_edit_requests.count({ where });
}

export async function resolveWhereOpen(id, data, db = prisma) {
  return db.article_edit_requests.updateMany({
    where: { id, status: "open" },
    data,
  });
}
