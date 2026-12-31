import { prisma } from "../config/db.js";

export async function findById(id, db = prisma) {
  return db.categories.findUnique({
    where: { id },
    select: {
      id: true,
      parent_id: true,
      name: true,
      slug: true,
      is_active: true,
    },
  });
}

export async function findAllActive(db = prisma) {
  return db.categories.findMany({
    where: { is_active: true },
    orderBy: [{ sort_order: "asc" }, { name: "asc" }],
    select: {
      id: true,
      parent_id: true,
      name: true,
      slug: true,
      sort_order: true,
    },
  });
}
