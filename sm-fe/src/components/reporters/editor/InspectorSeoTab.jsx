import { useState } from "react";
import MaterialIcon from "../../common/MaterialIcon.jsx";

export default function InspectorSeoTab({
  article,
  isReadOnly,
  onUpdateSlug,
  onResetSlug,
  onUpdateSeo,
  onAddTag,
  onRemoveTag,
}) {
  const [tagDraft, setTagDraft] = useState("");
  const [previewChannel, setPreviewChannel] = useState("social");

  const effectiveTitle = article.seo?.metaTitle?.trim() || article.title || "Tiêu đề bài báo";
  const effectiveDesc =
    article.seo?.metaDescription?.trim() ||
    article.sapo ||
    "Đoạn mô tả ngắn sẽ tự động lấy từ Sapo khi bạn bỏ trống.";
  const effectiveSlug = article.slug || "duong-dan-bai-viet";
  const tags = article.seo?.tags ?? [];

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (tagDraft.trim()) {
        onAddTag(tagDraft);
        setTagDraft("");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-cms-line space-y-2.5">
        <label htmlFor="editor-tags" className="block text-[13px] font-medium text-cms-ink">
          Thẻ chủ đề (Tags)
        </label>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cms-surface border border-cms-line text-[12px] text-cms-ink-2"
              >
                <span>{tag}</span>
                {!isReadOnly && (
                  <button
                    type="button"
                    aria-label={`Xóa thẻ ${tag}`}
                    onClick={() => onRemoveTag(tag)}
                    className="text-cms-muted hover:text-cms-accent leading-none cms-focus rounded"
                  >
                    <MaterialIcon name="close" className="text-[13px]" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {!isReadOnly && (
          <input
            id="editor-tags"
            type="text"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Nhập từ khóa, nhấn Enter để thêm..."
            className="w-full h-9 px-2.5 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none"
          />
        )}
      </div>

      <div className="pb-4 border-b border-cms-line space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="editor-slug"
              className="text-[12px] leading-4 font-medium text-cms-ink-2"
            >
              Đường dẫn bài viết
            </label>
            {!isReadOnly && (
              <button
                type="button"
                onClick={onResetSlug}
                className="text-[12px] leading-4 text-cms-muted hover:text-cms-ink underline underline-offset-2 cms-focus rounded"
              >
                Lấy theo tiêu đề
              </button>
            )}
          </div>
          <div className="flex items-center rounded-lg bg-cms-surface border border-cms-line focus-within:border-cms-accent overflow-hidden">
            <span className="pl-3 pr-1 font-mono text-[12px] leading-4 text-cms-muted shrink-0">
              baovanhoa.vn/
            </span>
            <input
              id="editor-slug"
              type="text"
              disabled={isReadOnly}
              value={article.slug}
              onChange={(e) => onUpdateSlug(e.target.value)}
              placeholder="tu-dong-tao-tu-tieu-de"
              className="w-full h-9 pr-3 bg-transparent border-0 font-mono text-[12px] text-cms-ink placeholder:text-cms-muted focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="editor-seo-title"
              className="text-[12px] leading-4 font-medium text-cms-ink-2"
            >
              Tiêu đề chia sẻ / Google
            </label>
            <span
              className={`font-mono text-[12px] leading-4 tabular-nums ${
                effectiveTitle.length > 60 ? "text-cms-warning" : "text-cms-muted"
              }`}
            >
              {effectiveTitle.length}/60
            </span>
          </div>
          <input
            id="editor-seo-title"
            type="text"
            disabled={isReadOnly}
            value={article.seo?.metaTitle || ""}
            onChange={(e) => onUpdateSeo("metaTitle", e.target.value)}
            placeholder="Bỏ trống để tự lấy theo Tiêu đề bài"
            className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="editor-seo-desc"
              className="text-[12px] leading-4 font-medium text-cms-ink-2"
            >
              Mô tả hiển thị khi chia sẻ
            </label>
            <span
              className={`font-mono text-[12px] leading-4 tabular-nums ${
                effectiveDesc.length > 160 ? "text-cms-warning" : "text-cms-muted"
              }`}
            >
              {effectiveDesc.length}/160
            </span>
          </div>
          <textarea
            id="editor-seo-desc"
            rows={3}
            disabled={isReadOnly}
            value={article.seo?.metaDescription || ""}
            onChange={(e) => onUpdateSeo("metaDescription", e.target.value)}
            placeholder="Bỏ trống để tự lấy theo đoạn Sapo"
            className="w-full p-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] leading-snug text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none resize-none disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-5 font-medium text-cms-ink">Xem trước chia sẻ</span>
          <div className="inline-flex rounded-md border border-cms-line bg-cms-bg p-0.5 text-[12px] leading-4">
            {[
              { id: "social", label: "Zalo / FB" },
              { id: "google", label: "Google" },
            ].map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setPreviewChannel(ch.id)}
                className={`px-2 py-0.5 rounded transition-colors cms-focus ${
                  previewChannel === ch.id
                    ? "bg-cms-surface text-cms-ink font-medium shadow-[0_1px_1px_rgba(28,25,23,0.06)]"
                    : "text-cms-muted hover:text-cms-ink"
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        {previewChannel === "social" ? (
          <div className="rounded-lg border border-cms-line bg-cms-surface overflow-hidden">
            {article.coverImage?.url ? (
              <img
                src={article.coverImage.url}
                alt=""
                className="w-full aspect-[1.91/1] object-cover block border-b border-cms-line"
              />
            ) : (
              <div className="w-full aspect-[1.91/1] bg-cms-raised/60 border-b border-cms-line flex items-center justify-center text-[12px] text-cms-muted">
                Chưa có ảnh đại diện
              </div>
            )}
            <div className="p-3 space-y-1">
              <p className="font-mono text-[12px] leading-4 text-cms-muted">baovanhoa.vn</p>
              <p className="text-[13px] font-medium text-cms-ink leading-snug line-clamp-2">
                {effectiveTitle}
              </p>
              <p className="text-[12px] leading-4 text-cms-ink-2 line-clamp-2">{effectiveDesc}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-cms-line bg-cms-surface p-3 space-y-1">
            <p className="font-mono text-[12px] leading-4 text-cms-muted truncate">
              https://baovanhoa.vn/{effectiveSlug}
            </p>
            <p className="text-[14px] font-medium text-cms-accent underline underline-offset-2 leading-snug line-clamp-2">
              {effectiveTitle}
            </p>
            <p className="text-[12px] leading-4 text-cms-ink-2 line-clamp-2">{effectiveDesc}</p>
          </div>
        )}
      </div>
    </div>
  );
}
