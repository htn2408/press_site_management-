import { prisma } from "../config/db.js";

const DETAIL_INCLUDE = {
  categories_articles_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  categories_articles_sub_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  article_tags: {
    include: {
      tags: { select: { id: true, name: true, slug: true } },
    },
  },
  article_notes: {
    orderBy: { created_at: "asc" },
  },
  article_revisions: {
    orderBy: { version_no: "desc" },
  },
  article_corrections: {
    orderBy: { created_at: "desc" },
  },
  article_edit_requests: {
    orderBy: { created_at: "desc" },
  },
};

const LIST_INCLUDE = {
  categories_articles_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  categories_articles_sub_category_idTocategories: {
    select: { id: true, name: true, slug: true },
  },
  article_notes: {
    orderBy: { created_at: "asc" },
  },
};

export async function findManyByAuthor(
  { authorId, status, categoryId, search, sortBy },
  db = prisma
) {
  const where = { author_id: authorId };

  if (status && status !== "all") {
    where.status = status;
  }
  if (categoryId && categoryId !== "all") {
    where.category_id = categoryId;
  }
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { sapo: { contains: search } },
    ];
  }

  let orderBy = { updated_at: "desc" };
  if (sortBy === "oldest") orderBy = { updated_at: "asc" };
  if (sortBy === "views") orderBy = [{ view_count: "desc" }, { updated_at: "desc" }];

  return db.articles.findMany({
    where,
    include: LIST_INCLUDE,
    orderBy,
  });
}

export async function countGroupByStatus(authorId, db = prisma) {
  return db.articles.groupBy({
    by: ["status"],
    where: { author_id: authorId },
    _count: { _all: true },
  });
}

export async function findDetailById(id, db = prisma) {
  return db.articles.findUnique({
    where: { id },
    include: DETAIL_INCLUDE,
  });
}

export async function findBasicById(id, db = prisma) {
  return db.articles.findUnique({
    where: { id },
    select: {
      id: true,
      author_id: true,
      status: true,
      version: true,
      title: true,
      slug: true,
      sapo: true,
      category_id: true,
      cover_image: true,
      content_json: true,
      content_html: true,
      pen_name: true,
      updated_at: true,
    },
  });
}

export async function existsBySlug(slug, excludeId = null, db = prisma) {
  const found = await db.articles.findFirst({
    where: {
      slug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  return Boolean(found);
}

export async function create(data, db = prisma) {
  return db.articles.create({ data });
}

export async function updateWhere(
  { id, authorId, allowedStatuses, expectedVersion = null },
  data,
  db = prisma
) {
  const where = { id, author_id: authorId };
  if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
    where.status = { in: allowedStatuses };
  }
  if (expectedVersion !== null && expectedVersion !== undefined) {
    where.version = expectedVersion;
  }

  return db.articles.updateMany({
    where,
    data,
  });
}

export async function deleteDraftWhere({ id, authorId }, db = prisma) {
  return db.articles.deleteMany({
    where: {
      id,
      author_id: authorId,
      status: "draft",
    },
  });
}

const EDITOR_LIST_INCLUDE = {
  ...LIST_INCLUDE,
  users_articles_author_idTousers: {
    select: { id: true, full_name: true, pen_name: true, role: true },
  },
};

export async function findManyForEditor(
  { status, categoryId, search, sortBy, since = null, allowedCategoryIds = null },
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
    if (categoryId && categoryId !== "all") {
      if (!allowedCategoryIds.includes(categoryId)) return [];
      where.category_id = categoryId;
    } else {
      where.category_id = { in: allowedCategoryIds };
    }
  } else if (categoryId && categoryId !== "all") {
    where.category_id = categoryId;
  }
  if (search) {
    where.OR = [{ title: { contains: search } }, { sapo: { contains: search } }];
  }
  if (since) {
    where.updated_at = { gte: new Date(since) };
  }

  let orderBy = { updated_at: "desc" };
  if (sortBy === "oldest") orderBy = { updated_at: "asc" };
  if (sortBy === "views") orderBy = [{ view_count: "desc" }, { updated_at: "desc" }];

  return db.articles.findMany({
    where,
    include: EDITOR_LIST_INCLUDE,
    orderBy,
  });
}

export async function countGroupByStatusForEditor(allowedCategoryIds = null, db = prisma) {
  if (Array.isArray(allowedCategoryIds) && allowedCategoryIds.length === 0) {
    return [];
  }
  const where = Array.isArray(allowedCategoryIds)
    ? { category_id: { in: allowedCategoryIds } }
    : undefined;

  return db.articles.groupBy({
    by: ["status"],
    ...(where ? { where } : {}),
    _count: { _all: true },
  });
}

export async function updateWhereForEditor(
  { id, allowedStatuses = null, expectedVersion = null },
  data,
  db = prisma
) {
  const where = { id };
  if (Array.isArray(allowedStatuses) && allowedStatuses.length > 0) {
    where.status = { in: allowedStatuses };
  }
  if (expectedVersion !== null && expectedVersion !== undefined) {
    where.version = expectedVersion;
  }

  return db.articles.updateMany({ where, data });
}
