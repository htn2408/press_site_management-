import { RECOVERY_STORAGE_PREFIX } from "../constants/apiConfig.js";

function buildRecoveryKey(userId, articleId) {
  const u = String(userId || "anon").trim();
  const a = articleId ? String(articleId).trim() : "new";
  return `${RECOVERY_STORAGE_PREFIX}_${u}_${a}`;
}

export function saveRecoveryDraft(userId, articleId, article) {
  if (!article) return false;
  try {
    const key = buildRecoveryKey(userId, articleId);
    const snapshot = {
      userId: String(userId || "anon"),
      articleId: articleId ?? null,
      baseVersion: article.version ?? 1,
      savedAt: Date.now(),
      article: {
        ...article,
        coverImage:
          article.coverImage?.url && !article.coverImage.url.startsWith("blob:")
            ? article.coverImage
            : null,
      },
    };
    window.localStorage.setItem(key, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function readRecoveryDraft(userId, articleId) {
  try {
    const key = buildRecoveryKey(userId, articleId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.userId !== String(userId || "anon") || !parsed.article) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearRecoveryDraft(userId, articleId) {
  try {
    const key = buildRecoveryKey(userId, articleId);
    window.localStorage.removeItem(key);
  } catch {
  }
}

export function hasRecoverableChanges(recovery, serverArticle) {
  if (!recovery?.article) return false;
  const r = recovery.article;
  const hasContent = Boolean(
    String(r.title || "").trim() ||
      String(r.sapo || "").trim() ||
      String(r.contentHtml || "").replace(/<p><\/p>/g, "").trim()
  );
  if (!hasContent) return false;

  if (!serverArticle?.id) return true;

  return (
    (r.title ?? "") !== (serverArticle.title ?? "") ||
    (r.sapo ?? "") !== (serverArticle.sapo ?? "") ||
    (r.contentHtml ?? "") !== (serverArticle.contentHtml ?? "")
  );
}
