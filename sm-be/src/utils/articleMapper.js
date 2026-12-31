import { evaluateChecklistCount } from "./slugify.js";

export function mapNote(note) {
  return {
    id: note.id,
    articleId: note.article_id,
    authorId: note.author_id ?? null,
    authorName: note.author_name,
    authorRole: note.author_role,
    isEditorial: Boolean(note.is_editorial),
    content: note.content,
    createdAt: note.created_at instanceof Date ? note.created_at.toISOString() : note.created_at,
  };
}

export function mapRevision(rev) {
  const snapshot = rev.snapshot && typeof rev.snapshot === "object" ? rev.snapshot : {};
  return {
    id: rev.id,
    articleId: rev.article_id,
    versionNo: rev.version_no,
    saveType: rev.save_type,
    savedById: rev.saved_by ?? null,
    savedBy: rev.saved_by_name,
    wordCount: rev.word_count,
    title: snapshot.title ?? "",
    sapo: snapshot.sapo ?? "",
    contentJson: snapshot.contentJson ?? null,
    contentHtml: snapshot.contentHtml ?? "",
    createdAt: rev.created_at instanceof Date ? rev.created_at.toISOString() : rev.created_at,
  };
}

export function mapCorrection(row) {
  return {
    id: row.id,
    articleId: row.article_id,
    articleVersion: row.article_version,
    content: row.content,
    createdById: row.created_by ?? null,
    createdBy: row.created_by_name,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function mapEditRequest(row) {
  const article = row.articles ?? null;
  const category = article?.categories_articles_category_idTocategories ?? null;
  const subCategory = article?.categories_articles_sub_category_idTocategories ?? null;

  return {
    id: row.id,
    articleId: row.article_id,
    articleStatusAtRequest: row.article_status_at_request,
    requestedById: row.requested_by ?? null,
    requestedBy: row.requested_by_name,
    reason: row.reason,
    status: row.status,
    resolvedById: row.resolved_by ?? null,
    resolvedBy: row.resolved_by_name ?? null,
    resolutionNote: row.resolution_note ?? "",
    resolvedAt:
      row.resolved_at instanceof Date ? row.resolved_at.toISOString() : row.resolved_at ?? null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
    ...(article
      ? {
          article: {
            id: article.id,
            title: article.title || "(Bài viết chưa đặt tiêu đề)",
            status: article.status,
            version: article.version ?? 1,
            priority: article.priority ?? "normal",
            penName: article.pen_name ?? "",
            category: category?.name ?? "Chưa phân loại",
            subCategory: subCategory?.name ?? "",
          },
        }
      : {}),
  };
}

export function mapMediaAsset(asset) {
  return {
    mediaId: asset.id,
    url: asset.url,
    originalName: asset.original_name ?? "",
    mimeType: asset.mime_type ?? "",
    width: asset.width ?? null,
    height: asset.height ?? null,
    uploadedBy: asset.uploaded_by ?? null,
    createdAt:
      asset.created_at instanceof Date ? asset.created_at.toISOString() : asset.created_at,
  };
}

export function mapArticleToListItem(row) {
  const notes = Array.isArray(row.article_notes) ? row.article_notes.map(mapNote) : [];
  const editorialNotes = notes.filter((n) => n.isEditorial);
  const latestEditorialNote = editorialNotes[editorialNotes.length - 1] ?? null;
  const coverImage =
    row.cover_image && typeof row.cover_image === "object" ? row.cover_image : null;

  const category = row.categories_articles_category_idTocategories;
  const subCategory = row.categories_articles_sub_category_idTocategories;

  return {
    id: row.id,
    status: row.status,
    version: row.version ?? 1,
    priority: row.priority,
    title: row.title || "(Bài viết chưa đặt tiêu đề)",
    slug: row.slug,
    sapo: row.sapo || "",
    categoryId: row.category_id ?? "",
    category: category?.name ?? "Chưa phân loại",
    subCategoryId: row.sub_category_id ?? "",
    subCategory: subCategory?.name ?? "",
    coverImageUrl: coverImage?.url ?? "",
    wordCount: row.word_count ?? 0,
    readingMinutes: row.reading_minutes ?? 1,
    viewCount: Number(row.view_count ?? 0),
    checklistDone: evaluateChecklistCount({
      title: row.title,
      sapo: row.sapo,
      categoryId: row.category_id,
      coverImage,
    }),
    checklistTotal: 4,
    noteCount: notes.length,
    internalNotes: notes,
    latestEditorialNote,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function mapArticleToDetail(row) {
  const category = row.categories_articles_category_idTocategories;
  const subCategory = row.categories_articles_sub_category_idTocategories;
  const coverImage =
    row.cover_image && typeof row.cover_image === "object" ? row.cover_image : null;
  const rawSeo = row.seo && typeof row.seo === "object" ? row.seo : {};
  const tags = Array.isArray(row.article_tags)
    ? row.article_tags.map((at) => at.tags?.name).filter(Boolean)
    : [];

  return {
    id: row.id,
    status: row.status,
    version: row.version ?? 1,
    priority: row.priority,
    title: row.title ?? "",
    slug: row.slug ?? "",
    sapo: row.sapo ?? "",
    categoryId: row.category_id ?? "",
    categoryName: category?.name ?? "",
    subCategoryId: row.sub_category_id ?? "",
    subCategoryName: subCategory?.name ?? "",
    coverImage,
    author: {
      authorId: row.author_id,
      penName: row.pen_name,
      coAuthors: row.co_authors ?? "",
    },
    contentJson: row.content_json ?? null,
    contentHtml: row.content_html ?? "",
    seo: {
      metaTitle: rawSeo.metaTitle ?? "",
      metaDescription: rawSeo.metaDescription ?? "",
      ogImageUrl: rawSeo.ogImageUrl ?? null,
      tags,
    },
    metrics: {
      wordCount: row.word_count ?? 0,
      readingMinutes: row.reading_minutes ?? 1,
      checklistDone: evaluateChecklistCount({
        title: row.title,
        sapo: row.sapo,
        categoryId: row.category_id,
        coverImage,
      }),
      checklistTotal: 4,
    },
    viewCount: Number(row.view_count ?? 0),
    reviewedBy: row.reviewed_by ?? null,
    publishedAt:
      row.published_at instanceof Date ? row.published_at.toISOString() : row.published_at ?? null,
    internalNotes: Array.isArray(row.article_notes) ? row.article_notes.map(mapNote) : [],
    revisions: Array.isArray(row.article_revisions) ? row.article_revisions.map(mapRevision) : [],
    corrections: Array.isArray(row.article_corrections)
      ? row.article_corrections.map(mapCorrection)
      : [],
    editRequests: Array.isArray(row.article_edit_requests)
      ? row.article_edit_requests.map(mapEditRequest)
      : [],
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export function mapArticleToEditorListItem(row) {
  const base = mapArticleToListItem(row);
  const author = row.users_articles_author_idTousers;

  return {
    ...base,
    author: {
      authorId: row.author_id,
      fullName: author?.full_name ?? "",
      penName: row.pen_name || author?.pen_name || author?.full_name || "",
      coAuthors: row.co_authors ?? "",
      role: author?.role ?? "reporter",
    },
  };
}
