import * as categoryRepository from "../repositories/categoryRepository.js";

export async function listCategoryTree() {
  const rows = await categoryRepository.findAllActive();
  const roots = [];
  const childrenByParent = new Map();

  for (const row of rows) {
    if (!row.parent_id) {
      roots.push({
        id: row.id,
        name: row.name,
        slug: row.slug,
        sortOrder: row.sort_order,
        subCategories: [],
      });
    } else {
      const list = childrenByParent.get(row.parent_id) ?? [];
      list.push({
        id: row.id,
        name: row.name,
        slug: row.slug,
        sortOrder: row.sort_order,
      });
      childrenByParent.set(row.parent_id, list);
    }
  }

  for (const root of roots) {
    root.subCategories = childrenByParent.get(root.id) ?? [];
  }

  return roots;
}
