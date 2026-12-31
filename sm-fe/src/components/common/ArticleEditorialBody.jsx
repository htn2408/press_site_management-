import StatusBadge from "./StatusBadge.jsx";

export default function ArticleEditorialBody({
  title,
  sapo,
  byline = "",
  metaText = "",
  contentHtml = "",
  isLoadingContent = false,
  tags = [],
  headingTag = "h1",
  showSignature = true,
}) {
  const Heading = headingTag;

  return (
    <div className="space-y-4">
      <Heading className="font-source-serif text-[28px] sm:text-[34px] leading-[1.18] tracking-[-0.015em] font-medium text-cms-ink">
        {title || "Tiêu đề bài báo sẽ hiển thị tại đây"}
      </Heading>

      {sapo && (
        <p className="font-inter text-[17px] sm:text-[18px] leading-[1.6] font-medium text-cms-ink-2">
          {sapo}
        </p>
      )}

      {(byline || metaText) && (
        <div className="pt-3 pb-3 border-t border-cms-ink border-b border-b-cms-line flex flex-wrap items-center justify-between gap-2 text-[13px] leading-5">
          <span className="font-medium text-cms-ink">{byline || "Chưa có bút danh"}</span>
          {metaText && (
            <span className="font-mono text-[12px] text-cms-muted tabular-nums">{metaText}</span>
          )}
        </div>
      )}

      {isLoadingContent ? (
        <p className="py-2 text-[13px] text-cms-muted">Đang tải nội dung bài viết…</p>
      ) : contentHtml ? (
        <div className="cms-prose pt-2" dangerouslySetInnerHTML={{ __html: contentHtml }} />
      ) : (
        <p className="pt-2 text-[15px] text-cms-muted">Chưa có nội dung thân bài</p>
      )}

      {showSignature && byline && contentHtml && (
        <p className="pt-4 text-right font-inter text-[14px] font-medium text-cms-ink">
          {byline}
        </p>
      )}

      {tags.length > 0 && (
        <div className="mt-6 pt-4 border-t border-cms-line flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-cms-muted mr-1">Chủ đề:</span>
          {tags.map((tag) => (
            <StatusBadge key={tag} variant="category">
              #{tag}
            </StatusBadge>
          ))}
        </div>
      )}
    </div>
  );
}
