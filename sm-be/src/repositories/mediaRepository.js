import { prisma } from "../config/db.js";

export async function create(data, db = prisma) {
  return db.media_assets.create({ data });
}

export async function findManyByUploader({ uploadedBy, skip, take }, db = prisma) {
  return db.media_assets.findMany({
    where: { uploaded_by: uploadedBy },
    orderBy: { created_at: "desc" },
    skip,
    take,
  });
}

export async function countByUploader(uploadedBy, db = prisma) {
  return db.media_assets.count({
    where: { uploaded_by: uploadedBy },
  });
}
