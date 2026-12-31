import { HOMEPAGE_SECTIONS, SLOT_DEFINITION_MAP } from "../constants/homepageLayout.js";
import * as homepageSlotRepo from "../repositories/homepageSlotRepository.js";
import { validateSaveSlotsPayload } from "../validation/homepageSlotValidation.js";
import { BadRequestError, NotFoundError } from "../errors/AppErrors.js";
import { withTransaction } from "../config/db.js";

function formatArticleCard(row) {
  if (!row) return null;
  const cat = row.categories_articles_category_idTocategories;
  const subCat = row.categories_articles_sub_category_idTocategories;
  const author = row.users_articles_author_idTousers;
  const cover =
    row.cover_image && typeof row.cover_image === "object" ? row.cover_image : null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    sapo: row.sapo || "",
    categoryId: row.category_id || null,
    categoryName: cat?.name || "Chưa phân loại",
    categorySlug: cat?.slug || "",
    subCategoryName: subCat?.name || "",
    coverImageUrl: cover?.url || "",
    coverImageAlt: cover?.alt || row.title || "",
    authorName: author?.pen_name || author?.full_name || "",
    publishedAt: row.published_at ? row.published_at.toISOString() : null,
    updatedAt: row.updated_at ? row.updated_at.toISOString() : null,
    viewCount: Number(row.view_count ?? 0),
  };
}

function buildHybridSections(slotRows, publishedRows) {
  const pinnedBySlotKey = new Map();
  for (const row of slotRows) {
    if (row.article_id && row.articles && row.articles.status === "published") {
      pinnedBySlotKey.set(row.slot_key, formatArticleCard(row.articles));
    }
  }

  const publishedCards = publishedRows.map(formatArticleCard);

  let totalSlots = 0;
  let pinnedCount = 0;
  let autoFilledCount = 0;
  let emptyCount = 0;

  const sections = HOMEPAGE_SECTIONS.map((section) => {
    const usedInSection = new Set();

    for (const slotDef of section.slots) {
      const pinned = pinnedBySlotKey.get(slotDef.slotKey);
      if (pinned) {
        usedInSection.add(pinned.id);
      }
    }

    const candidates = publishedCards.filter((art) =>
      section.categoryId ? art.categoryId === section.categoryId : true
    );
    let candidateIdx = 0;
    const pickNextAuto = () => {
      while (candidateIdx < candidates.length) {
        const candidate = candidates[candidateIdx++];
        if (!usedInSection.has(candidate.id)) {
          usedInSection.add(candidate.id);
          return candidate;
        }
      }
      return null;
    };

    const resolvedSlots = section.slots.map((slotDef) => {
      totalSlots += 1;
      const pinnedArticle = pinnedBySlotKey.get(slotDef.slotKey) || null;
      if (pinnedArticle) {
        pinnedCount += 1;
        return {
          slotKey: slotDef.slotKey,
          label: slotDef.label,
          kind: slotDef.kind,
          categoryId: section.categoryId,
          source: "pinned",
          pinnedArticle,
          autoArticle: null,
          article: pinnedArticle,
        };
      }

      const autoArticle = pickNextAuto();
      if (autoArticle) {
        autoFilledCount += 1;
        return {
          slotKey: slotDef.slotKey,
          label: slotDef.label,
          kind: slotDef.kind,
          categoryId: section.categoryId,
          source: "auto",
          pinnedArticle: null,
          autoArticle,
          article: autoArticle,
        };
      }

      emptyCount += 1;
      return {
        slotKey: slotDef.slotKey,
        label: slotDef.label,
        kind: slotDef.kind,
        categoryId: section.categoryId,
        source: "empty",
        pinnedArticle: null,
        autoArticle: null,
        article: null,
      };
    });

    return {
      id: section.id,
      name: section.name,
      categoryId: section.categoryId,
      categoryName: section.categoryName,
      layout: section.layout,
      hint: section.hint,
      slots: resolvedSlots,
    };
  });

  return {
    sections,
    publishedPool: publishedCards,
    stats: {
      totalSlots,
      pinnedCount,
      autoFilledCount,
      emptyCount,
    },
  };
}

export async function getAdminHomepageSlots() {
  const [slotRows, publishedRows] = await Promise.all([
    homepageSlotRepo.findAllSlots(),
    homepageSlotRepo.findPublishedArticles(),
  ]);

  return buildHybridSections(slotRows, publishedRows);
}

export async function saveAdminHomepageSlots(body, user) {
  const normalizedSlots = validateSaveSlotsPayload(body);

  const requestedArticleIds = Array.from(
    new Set(normalizedSlots.map((s) => s.articleId).filter(Boolean))
  );
  const articleRows = await homepageSlotRepo.findArticlesByIds(requestedArticleIds);
  const articleById = new Map(articleRows.map((a) => [a.id, a]));

  const existingRows = await homepageSlotRepo.findAllSlots();
  const effectiveAssignment = new Map();
  for (const row of existingRows) {
    if (row.article_id) {
      effectiveAssignment.set(row.slot_key, row.article_id);
    }
  }
  for (const item of normalizedSlots) {
    if (item.articleId) {
      effectiveAssignment.set(item.slotKey, item.articleId);
    } else {
      effectiveAssignment.delete(item.slotKey);
    }
  }

  for (const item of normalizedSlots) {
    if (!item.articleId) continue;

    const slotDef = SLOT_DEFINITION_MAP.get(item.slotKey);
    const article = articleById.get(item.articleId);

    if (!article) {
      throw new NotFoundError(`Không tìm thấy bài viết được chọn cho ô "${slotDef.sectionName} · ${slotDef.label}"`);
    }
    if (article.status !== "published") {
      throw new BadRequestError(
        `Chỉ bài viết đã xuất bản mới được xếp lên trang chủ (bài "${article.title}" đang ở trạng thái ${article.status})`
      );
    }
    if (slotDef.categoryId && article.category_id !== slotDef.categoryId) {
      const actualCat =
        article.categories_articles_category_idTocategories?.name || "Chưa phân loại";
      throw new BadRequestError(
        `Bài "${article.title}" thuộc chuyên mục "${actualCat}", không khớp với mục "${slotDef.sectionName}"`
      );
    }
  }

  const seenBySection = new Map();
  for (const [slotKey, articleId] of effectiveAssignment.entries()) {
    const slotDef = SLOT_DEFINITION_MAP.get(slotKey);
    if (!slotDef) continue;
    if (!seenBySection.has(slotDef.sectionId)) {
      seenBySection.set(slotDef.sectionId, new Set());
    }
    const sectionSet = seenBySection.get(slotDef.sectionId);
    if (sectionSet.has(articleId)) {
      throw new BadRequestError(
        `Một bài viết không thể xuất hiện hai lần trong cùng mục "${slotDef.sectionName}"`
      );
    }
    sectionSet.add(articleId);
  }

  const keysToDelete = [];
  const rowsToUpsert = [];
  for (const item of normalizedSlots) {
    const slotDef = SLOT_DEFINITION_MAP.get(item.slotKey);
    if (!item.articleId) {
      keysToDelete.push(item.slotKey);
    } else {
      rowsToUpsert.push({
        slotKey: item.slotKey,
        sectionId: slotDef.sectionId,
        categoryId: slotDef.categoryId,
        articleId: item.articleId,
        updatedBy: user?.id ?? null,
      });
    }
  }

  await withTransaction(async (tx) => {
    if (keysToDelete.length > 0) {
      await homepageSlotRepo.deleteSlotsByKeys(keysToDelete, tx);
    }
    for (const row of rowsToUpsert) {
      await homepageSlotRepo.upsertSlot(row, tx);
    }
  });

  return getAdminHomepageSlots();
}

export async function getPublicHomepage() {
  const [slotRows, publishedRows, mostReadRows] = await Promise.all([
    homepageSlotRepo.findAllSlots(),
    homepageSlotRepo.findPublishedArticles(),
    homepageSlotRepo.findMostReadPublished(undefined, 6),
  ]);

  const { sections } = buildHybridSections(slotRows, publishedRows);

  const sectionsById = {};
  for (const section of sections) {
    sectionsById[section.id] = {
      id: section.id,
      name: section.name,
      categoryId: section.categoryId,
      articles: section.slots.map((slot) => ({
        slotKey: slot.slotKey,
        kind: slot.kind,
        source: slot.source,
        article: slot.article,
      })),
    };
  }

  return {
    generatedAt: new Date().toISOString(),
    sections: sectionsById,
    mostRead: mostReadRows.map(formatArticleCard),
  };
}
