import ArticleEditorialBody from "../../common/ArticleEditorialBody.jsx";
import useCurrentUser from "../../../hooks/useCurrentUser.js";

export default function ArticlePreviewCanvas({ article, metrics }) {
  const { user, dateLabel } = useCurrentUser();

  const byline = [article.author?.penName || user?.displayName || "", article.author?.coAuthors]
    .filter(Boolean)
    .join(" — ");

  const tags = article.seo?.tags ?? [];

  return (
    <article className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl px-5 sm:px-10 py-8 sm:py-10 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
      <div className="max-w-[680px] mx-auto">
        <div className="flex items-center gap-2 text-[13px] text-cms-muted mb-4">
          <span>Trang chủ</span>
          <span>/</span>
          <span className="text-cms-accent font-medium">
            {article.categoryName || "Chưa chọn chuyên mục"}
          </span>
          {article.subCategoryName && (
            <>
              <span>/</span>
              <span>{article.subCategoryName}</span>
            </>
          )}
        </div>

        <ArticleEditorialBody
          title={article.title}
          sapo={article.sapo}
          byline={byline}
          metaText={`${dateLabel} · ${metrics.readingMinutes} phút đọc`}
          contentHtml={article.contentHtml}
          tags={tags}
          headingTag="h1"
          showSignature
        />
      </div>
    </article>
  );
}
