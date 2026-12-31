import { prisma } from "../config/db.js";

export async function findById(id, db = prisma) {
  return db.users.findUnique({
    where: { id },
    select: {
      id: true,
      full_name: true,
      pen_name: true,
      email: true,
      role: true,
      is_active: true,
      avatar_url: true,
    },
  });
}

export async function findAuthByEmail(email, db = prisma) {
  return db.users.findUnique({
    where: { email },
    select: {
      id: true,
      full_name: true,
      pen_name: true,
      email: true,
      password_hash: true,
      role: true,
      is_active: true,
      avatar_url: true,
    },
  });
}

export async function findAssignedCategories(userId, db = prisma) {
  const rows = await db.editor_categories.findMany({
    where: { user_id: userId },
    include: {
      categories: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { categories: { sort_order: "asc" } },
  });
  return rows.map((r) => r.categories).filter(Boolean);
}
