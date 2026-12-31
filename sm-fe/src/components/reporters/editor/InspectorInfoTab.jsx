import { useEffect, useMemo, useRef, useState } from "react";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import StatusBadge from "../../common/StatusBadge.jsx";
import { IMAGE_UPLOAD_RULES } from "../../../constants/apiConfig.js";
import {
  ARTICLE_PRIORITIES,
  EDITOR_STATUS_LABELS,
} from "../../../constants/editorData.js";
import { uploadArticleMedia, listArticleMedia } from "../../../services/mediaService.js";
import { extractImagesFromHtml } from "../../../utils/articleValidator.js";

export default function InspectorInfoTab({
  article,
  categories,
  isReadOnly,
  metrics,
  onUpdateField,
  onUpdateCategory,
  onUpdateCoverImage,
  onUpdateAuthor,
}) {
  const fileInputRef = useRef(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [library, setLibrary] = useState([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const statusMeta = EDITOR_STATUS_LABELS[article.status] ?? EDITOR_STATUS_LABELS.draft;
  const activeCat = categories.find((c) => c.id === article.categoryId) ?? categories[0];
  const progressPct = Math.round((metrics.completedCount / metrics.checklist.length) * 100);
  const inlineImages = useMemo(
    () => extractImagesFromHtml(article.contentHtml),
    [article.contentHtml]
  );

  useEffect(() => {
    if (!showLibrary) return undefined;
    const controller = new AbortController();
    setIsLoadingLibrary(true);
    listArticleMedia({ page: 1, pageSize: 12, signal: controller.signal })
      .then((res) => {
        const items = Array.isArray(res?.items) ? res.items : [];
        setLibrary(
          items.map((item) => ({
            mediaId: item.mediaId,
            url: item.url,
            caption: item.originalName || "",
            credit: "",
            alt: item.originalName || "Ảnh kho tư liệu",
          }))
        );
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setUploadError(err?.message || "Không thể tải kho ảnh");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingLibrary(false);
      });
    return () => controller.abort();
  }, [showLibrary]);

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    setIsUploading(true);
    try {
      const uploaded = await uploadArticleMedia(file);
      onUpdateCoverImage({
        mediaId: uploaded.mediaId,
        url: uploaded.url,
        caption: article.coverImage?.caption || "",
        credit: article.coverImage?.credit || "",
        alt: article.coverImage?.alt || article.title || file.name.replace(/\.[^.]+$/, ""),
      });
      setShowLibrary(false);
    } catch (err) {
      setUploadError(err?.message || "Không thể tải ảnh đại diện lên máy chủ");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCoverField = (field, value) => {
    if (!article.coverImage) return;
    onUpdateCoverImage({ ...article.coverImage, [field]: value });
  };

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-cms-line space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] leading-4 text-cms-muted">Trạng thái</span>
          <div className="flex items-center gap-2.5">
            <StatusBadge variant={statusMeta.badgeVariant}>{statusMeta.label}</StatusBadge>
          </div>
        </div>
        <div className="flex items-center justify-between text-[12px] leading-4 text-cms-muted">
          <span>Độ dài</span>
          <span className="font-mono text-cms-ink-2 tabular-nums">
            {metrics.totalWords} từ · {metrics.readingMinutes} phút đọc
          </span>
        </div>
      </div>

      <div className="pb-4 border-b border-cms-line space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[13px] leading-5 font-medium text-cms-ink">
            Ảnh đại diện (16:9)
          </label>
          {!isReadOnly && article.coverImage?.url && (
            <button
              type="button"
              onClick={() => onUpdateCoverImage(null)}
              className="text-[12px] leading-4 text-cms-muted hover:text-cms-accent transition-colors cms-focus rounded px-1"
            >
              Gỡ ảnh
            </button>
          )}
        </div>

        {article.coverImage?.url ? (
          <div className="space-y-2">
            <img
              src={article.coverImage.url}
              alt={article.coverImage.alt || "Ảnh đại diện"}
              className="w-full aspect-video object-cover rounded-lg border border-cms-line block"
            />
            <input
              type="text"
              disabled={isReadOnly}
              value={article.coverImage.caption || ""}
              onChange={(e) => handleCoverField("caption", e.target.value)}
              placeholder="Chú thích ảnh..."
              className="w-full h-8 px-3 rounded-lg bg-cms-surface border border-cms-line text-[12px] leading-4 text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none disabled:opacity-60"
            />
            <input
              type="text"
              disabled={isReadOnly}
              value={article.coverImage.credit || ""}
              onChange={(e) => handleCoverField("credit", e.target.value)}
              placeholder="Nguồn ảnh (vd: Ảnh: TTXVN)"
              className="w-full h-8 px-3 rounded-lg bg-cms-surface border border-cms-line text-[12px] leading-4 text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none disabled:opacity-60"
            />
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-cms-line-strong bg-cms-surface p-4 text-center space-y-3">
            <p className="text-[12px] leading-4 text-cms-muted">
              Ảnh hiển thị trên thẻ bài trang chủ &amp; chuyên mục (tối đa 5MB)
            </p>
            {!isReadOnly && (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised disabled:opacity-60 text-[12px] font-medium text-cms-ink cms-btn cms-focus"
                >
                  <MaterialIcon name="upload" className="text-[16px] text-cms-muted" />
                  <span>{isUploading ? "Đang tải..." : "Từ máy"}</span>
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => setShowLibrary((v) => !v)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised text-[12px] font-medium text-cms-ink-2 hover:text-cms-ink cms-btn cms-focus"
                >
                  <MaterialIcon name="photo_library" className="text-[16px] text-cms-muted" />
                  <span>Kho ảnh</span>
                </button>
              </div>
            )}
          </div>
        )}

        {uploadError && (
          <p role="alert" className="text-[12px] text-cms-accent font-medium">
            {uploadError}
          </p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_UPLOAD_RULES.ACCEPT_ATTR}
          onChange={handleCoverFileChange}
          className="hidden"
        />

        {!isReadOnly && inlineImages.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px] leading-4">
              <span className="font-medium text-cms-ink-2">Chọn nhanh từ ảnh trong bài</span>
              <span className="font-mono text-cms-muted tabular-nums">{inlineImages.length}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {inlineImages.map((img) => {
                const isSelected = article.coverImage?.url === img.url;
                return (
                  <button
                    key={img.url}
                    type="button"
                    title="Đặt làm ảnh đại diện thẻ bài"
                    onClick={() => {
                      setUploadError("");
                      onUpdateCoverImage({ ...img });
                    }}
                    className={`overflow-hidden rounded-md border transition-colors cms-focus ${
                      isSelected
                        ? "border-cms-accent ring-2 ring-cms-accent/25"
                        : "border-cms-line hover:border-cms-accent"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="w-full aspect-video object-cover block"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!isReadOnly && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-[12px] leading-4">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="text-cms-ink-2 hover:text-cms-ink underline underline-offset-2 cms-focus rounded disabled:opacity-60"
              >
                {isUploading
                  ? "Đang tải ảnh mới..."
                  : article.coverImage?.url
                    ? "Tải ảnh khác"
                    : "Tải ảnh lên"}
              </button>
              <span className="text-cms-muted">·</span>
              <button
                type="button"
                onClick={() => setShowLibrary((v) => !v)}
                className="text-cms-ink-2 hover:text-cms-ink underline underline-offset-2 cms-focus rounded"
              >
                {showLibrary ? "Ẩn kho ảnh" : "Chọn từ kho ảnh"}
              </button>
            </div>

            {showLibrary && (
              <div className="pt-1">
                {isLoadingLibrary ? (
                  <p className="text-[12px] text-cms-muted py-2">Đang tải kho ảnh…</p>
                ) : library.length === 0 ? (
                  <p className="text-[12px] text-cms-muted py-2">
                    Kho ảnh của bạn đang trống. Hãy tải ảnh lên trước.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {library.map((item) => (
                      <button
                        key={item.mediaId}
                        type="button"
                        onClick={() => {
                          setUploadError("");
                          onUpdateCoverImage({ ...item });
                          setShowLibrary(false);
                        }}
                        className="overflow-hidden rounded-md border border-cms-line hover:border-cms-accent transition-colors cms-focus"
                      >
                        <img
                          src={item.url}
                          alt={item.alt}
                          className="w-full aspect-video object-cover block"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pb-4 border-b border-cms-line space-y-2.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] leading-5 font-medium text-cms-ink">
            Kiểm tra trước khi gửi
          </span>
          <span className="font-mono text-[12px] leading-4 text-cms-muted tabular-nums">
            {metrics.completedCount}/{metrics.checklist.length}
          </span>
        </div>

        <div className="h-[3px] w-full rounded-full bg-cms-raised overflow-hidden">
          <div
            className={`h-full transition-[width,background-color] duration-200 ${
              metrics.completedCount === metrics.checklist.length
                ? "bg-cms-positive"
                : "bg-cms-accent"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <ul className="space-y-2 pt-1">
          {metrics.checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 text-[12px] leading-4"
            >
              <span className="flex items-center gap-2 min-w-0">
                <MaterialIcon
                  name={item.done ? "check" : "radio_button_unchecked"}
                  className={`text-[16px] shrink-0 ${
                    item.done ? "text-cms-muted" : "text-cms-accent"
                  }`}
                />
                <span className={item.done ? "text-cms-ink-2 truncate" : "text-cms-ink font-medium truncate"}>
                  {item.label}
                </span>
              </span>
              <span className="font-mono text-[12px] leading-4 text-cms-muted tabular-nums shrink-0">
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pb-4 border-b border-cms-line space-y-3">
        <div>
          <label
            htmlFor="editor-category"
            className="block text-[12px] leading-4 font-medium text-cms-ink-2 mb-1.5"
          >
            Chuyên mục chính
          </label>
          <select
            id="editor-category"
            disabled={isReadOnly}
            value={article.categoryId}
            onChange={(e) => onUpdateCategory(e.target.value, null, categories)}
            className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none disabled:opacity-60"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="editor-subcategory"
            className="block text-[12px] leading-4 font-medium text-cms-ink-2 mb-1.5"
          >
            Tiểu mục
          </label>
          <select
            id="editor-subcategory"
            disabled={isReadOnly}
            value={article.subCategoryId}
            onChange={(e) => onUpdateCategory(article.categoryId, e.target.value, categories)}
            className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none disabled:opacity-60"
          >
            {(activeCat?.subCategories ?? []).map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="editor-penname"
            className="block text-[12px] leading-4 font-medium text-cms-ink-2 mb-1.5"
          >
            Bút danh tác giả
          </label>
          <input
            id="editor-penname"
            type="text"
            disabled={isReadOnly}
            value={article.author?.penName || ""}
            onChange={(e) => onUpdateAuthor("penName", e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink focus:border-cms-accent focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="editor-coauthors"
            className="block text-[12px] leading-4 font-medium text-cms-ink-2 mb-1.5"
          >
            Đồng tác giả / Cộng tác viên
          </label>
          <input
            id="editor-coauthors"
            type="text"
            disabled={isReadOnly}
            value={article.author?.coAuthors || ""}
            onChange={(e) => onUpdateAuthor("coAuthors", e.target.value)}
            placeholder="Nhập tên, cách nhau bằng dấu phẩy"
            className="w-full h-9 px-3 rounded-lg bg-cms-surface border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <span className="block text-[12px] leading-4 font-medium text-cms-ink-2 mb-1.5">
            Đề xuất mức ưu tiên
          </span>
          <div className="space-y-2">
            {ARTICLE_PRIORITIES.map((p) => {
              const selected = article.priority === p.id;
              return (
                <label
                  key={p.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selected
                      ? "bg-cms-surface border-cms-line-strong"
                      : "bg-transparent border-cms-line hover:bg-cms-surface/60"
                  } ${isReadOnly ? "opacity-60 pointer-events-none" : ""}`}
                >
                  <input
                    type="radio"
                    name="article-priority"
                    value={p.id}
                    checked={selected}
                    disabled={isReadOnly}
                    onChange={() => onUpdateField("priority", p.id)}
                    className="mt-0.5 accent-cms-accent"
                  />
                  <div className="min-w-0">
                    <span className="block text-[13px] leading-5 font-medium text-cms-ink">
                      {p.label}
                    </span>
                    <span className="block text-[12px] leading-4 text-cms-muted mt-0.5">
                      {p.hint}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
