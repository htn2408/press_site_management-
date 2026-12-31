import { useEffect, useState, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import NewsImage from "../../../utils/tiptapNewsImage.js";
import MaterialIcon from "../../common/MaterialIcon.jsx";
import { IMAGE_UPLOAD_RULES } from "../../../constants/apiConfig.js";
import { uploadArticleMedia, listArticleMedia } from "../../../services/mediaService.js";
import { containsBase64Image } from "../../../utils/articleValidator.js";

export default function WritingCanvas({
  article,
  editorResetKey,
  isReadOnly,
  isPendingLocked,
  isApprovedLocked,
  metrics,
  onChangeTitle,
  onChangeSapo,
  onChangeBody,
  onCompositionStart,
  onCompositionEnd,
  onOpenCoverPicker,
  onNotify,
}) {
  const [activePopover, setActivePopover] = useState(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [imgForm, setImgForm] = useState({ src: "", caption: "", credit: "" });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [mediaLibrary, setMediaLibrary] = useState([]);

  const titleRef = useRef(null);
  const sapoRef = useRef(null);
  const fileInputRef = useRef(null);
  const isReadOnlyRef = useRef(isReadOnly);
  isReadOnlyRef.current = isReadOnly;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
      Placeholder.configure({
        placeholder:
          "VHO - Bắt đầu viết nội dung bài báo tại đây (gõ ## để tạo tiêu đề mục, > để tạo trích dẫn)...",
      }),
      NewsImage,
    ],
    content: article.contentJson || article.contentHtml || "",
    editable: !isReadOnly,
    editorProps: {
      attributes: {
        class: "cms-prose min-h-[380px] focus:outline-none",
      },
      handleDOMEvents: {
        compositionstart: () => {
          onCompositionStart?.();
          return false;
        },
        compositionend: () => {
          onCompositionEnd?.();
          return false;
        },
      },
      handlePaste: (_view, event) => {
        if (isReadOnlyRef.current) return true;
        const clipboard = event.clipboardData;
        if (!clipboard) return false;

        const imageFile = Array.from(clipboard.files || []).find((f) => f.type.startsWith("image/"));
        if (imageFile) {
          event.preventDefault();
          uploadAndInsertClipboardImage(imageFile);
          return true;
        }

        const html = clipboard.getData("text/html") || "";
        if (containsBase64Image(html)) {
          event.preventDefault();
          onNotify?.("Không hỗ trợ dán ảnh base64 trực tiếp, vui lòng dùng nút Chèn ảnh để tải lên");
          return true;
        }
        return false;
      },
      handleDrop: (_view, event) => {
        if (isReadOnlyRef.current) return true;
        const file = Array.from(event.dataTransfer?.files || []).find((f) =>
          f.type.startsWith("image/")
        );
        if (file) {
          event.preventDefault();
          uploadAndInsertClipboardImage(file);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChangeBody({
        contentJson: ed.getJSON(),
        contentHtml: ed.getHTML(),
      });
    },
  });

  async function uploadAndInsertClipboardImage(file) {
    setIsUploadingImage(true);
    try {
      const uploaded = await uploadArticleMedia(file);
      editor
        ?.chain()
        .focus()
        .insertNewsImage({
          src: uploaded.url,
          caption: "",
          credit: "",
          alt: uploaded.originalName?.replace(/\.[^.]+$/, "") || "Ảnh minh họa bài viết",
        })
        .run();
      onNotify?.("Đã tải ảnh lên kho tư liệu và chèn vào bài");
    } catch (err) {
      onNotify?.(err?.message || "Không thể tải ảnh từ clipboard");
    } finally {
      setIsUploadingImage(false);
    }
  }

  useEffect(() => {
    if (activePopover !== "image") return undefined;
    const controller = new AbortController();
    listArticleMedia({ page: 1, pageSize: 8, signal: controller.signal })
      .then((res) => {
        const items = Array.isArray(res?.items) ? res.items : [];
        setMediaLibrary(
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
        setMediaLibrary([]);
      });
    return () => controller.abort();
  }, [activePopover]);

  useEffect(() => {
    if (!editor) return;
    const targetContent = article.contentJson || article.contentHtml || "";
    if (editor.getHTML() !== (article.contentHtml || "")) {
      editor.commands.setContent(targetContent, { emitUpdate: false });
    }
  }, [editor, editorResetKey]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!isReadOnly);
  }, [editor, isReadOnly]);

  useEffect(() => {
    const syncHeights = () => {
      [titleRef.current, sapoRef.current].forEach((el) => {
        if (!el) return;
        el.style.height = "0px";
        el.style.height = `${el.scrollHeight + 2}px`;
      });
    };

    syncHeights();
    let rafId = null;
    const scheduleSync = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncHeights);
    };
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleSync) : null;
    if (observer) {
      if (titleRef.current) observer.observe(titleRef.current);
      if (sapoRef.current) observer.observe(sapoRef.current);
    }
    window.addEventListener("resize", scheduleSync);
    document.fonts?.ready?.then(scheduleSync);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", scheduleSync);
    };
  }, [article.title, article.sapo]);

  const handleApplyLink = (e) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
    } else {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
    }
    setLinkUrl("");
    setActivePopover(null);
  };

  const handleInsertImage = (e) => {
    e.preventDefault();
    if (!editor || !imgForm.src.trim()) return;
    if (containsBase64Image(imgForm.src)) {
      setUploadError("Không hỗ trợ URL ảnh base64, vui lòng tải ảnh lên từ máy");
      return;
    }
    editor
      .chain()
      .focus()
      .insertNewsImage({
        src: imgForm.src.trim(),
        caption: imgForm.caption.trim(),
        credit: imgForm.credit.trim(),
        alt: imgForm.caption.trim() || "Ảnh minh họa bài viết",
      })
      .run();
    setImgForm({ src: "", caption: "", credit: "" });
    setUploadError("");
    setActivePopover(null);
  };

  const handleLocalImagePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    setIsUploadingImage(true);
    try {
      const uploaded = await uploadArticleMedia(file);
      setImgForm((prev) => ({
        ...prev,
        src: uploaded.url,
        caption: prev.caption || file.name.replace(/\.[^.]+$/, ""),
      }));
    } catch (err) {
      setUploadError(err?.message || "Không thể tải ảnh lên kho tư liệu");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const openLinkPopover = () => {
    if (!editor) return;
    const currentHref = editor.getAttributes("link").href || "";
    setLinkUrl(currentHref);
    setActivePopover((cur) => (cur === "link" ? null : "link"));
  };

  const titleOverLimit = metrics.titleChars > 90;
  const sapoOverLimit = metrics.sapoWords > 50;

  return (
    <div className="max-w-[760px] mx-auto bg-cms-surface border border-cms-line rounded-xl px-4 sm:px-10 py-6 sm:py-8 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
      <div className="max-w-[680px] mx-auto">
        {isReadOnly && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-cms-raised/80 border border-cms-line flex items-center gap-3 text-[13px] text-cms-ink-2">
            <MaterialIcon name="lock" className="text-[18px] text-cms-muted shrink-0" />
            <span>
              {isPendingLocked ? (
                <>
                  Bài viết đã gửi <strong className="font-medium text-cms-ink">chờ Ban biên tập duyệt</strong>{" "}
                  nên đã khóa chỉnh sửa. Nếu cần điều chỉnh nội dung, hãy bấm{" "}
                  <strong className="font-medium text-cms-ink">Đề nghị sửa</strong> để gửi yêu cầu tới
                  Ban biên tập.
                </>
              ) : isApprovedLocked ? (
                <>
                  Bài viết đã được <strong className="font-medium text-cms-ink">Ban biên tập duyệt</strong>{" "}
                  nên chỉ Ban biên tập mới có quyền chỉnh sửa. Nếu cần điều chỉnh nội dung, hãy bấm{" "}
                  <strong className="font-medium text-cms-ink">Đề nghị sửa</strong> để gửi ghi chú.
                </>
              ) : (
                <>
                  Bài viết đã xuất bản trên trang báo. Để chỉnh sửa hoặc đính chính, hãy bấm{" "}
                  <strong className="font-medium text-cms-ink">Đề nghị sửa</strong> để gửi ghi chú cho
                  Ban biên tập.
                </>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-2 text-[13px] leading-5 text-cms-ink-2">
            <span className="font-medium text-cms-accent">
              {article.categoryName || "Chưa chọn chuyên mục"}
            </span>
            {article.subCategoryName && (
              <>
                <span className="text-cms-muted">/</span>
                <span>{article.subCategoryName}</span>
              </>
            )}
          </div>

          {!isReadOnly && onOpenCoverPicker && (
            <button
              type="button"
              onClick={onOpenCoverPicker}
              className="inline-flex items-center gap-1.5 text-[12px] leading-4 font-medium text-cms-muted hover:text-cms-ink transition-colors duration-150 rounded px-2 py-1 hover:bg-cms-raised/60 cms-focus"
            >
              <MaterialIcon name="image" className="text-[16px]" />
              <span>{article.coverImage?.url ? "Đã gắn ảnh đại diện" : "Thêm ảnh đại diện"}</span>
            </button>
          )}
        </div>

        <div>
          <textarea
            ref={titleRef}
            rows={1}
            readOnly={isReadOnly}
            value={article.title}
            onChange={(e) => onChangeTitle(e.target.value)}
            onCompositionStart={onCompositionStart}
            onCompositionEnd={onCompositionEnd}
            placeholder="Nhập tiêu đề bài báo..."
            aria-label="Tiêu đề bài báo"
            className="w-full resize-none overflow-hidden bg-transparent border-0 p-0 font-source-serif text-[26px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] font-medium text-cms-ink placeholder:text-cms-muted/55 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-[12px] leading-4">
            <span className="text-cms-muted">Tiêu đề</span>
            <span
              className={`font-mono tabular-nums ${
                titleOverLimit ? "text-cms-warning font-medium" : "text-cms-muted"
              }`}
            >
              {metrics.titleChars}/90 ký tự
            </span>
          </div>
        </div>

        <div className="mt-4">
          <textarea
            ref={sapoRef}
            rows={2}
            readOnly={isReadOnly}
            value={article.sapo}
            onChange={(e) => onChangeSapo(e.target.value)}
            onCompositionStart={onCompositionStart}
            onCompositionEnd={onCompositionEnd}
            placeholder="Nhập Sapo (2–3 câu tóm tắt nội dung cốt lõi của bài viết)..."
            aria-label="Sapo bài viết"
            className="w-full resize-none overflow-hidden bg-transparent border-0 p-0 font-source-serif text-[17px] sm:text-[18px] leading-[1.55] font-medium text-cms-ink-2 placeholder:text-cms-muted/55 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-[12px] leading-4">
            <span className="text-cms-muted">Sapo mở bài</span>
            <span
              className={`font-mono tabular-nums ${
                sapoOverLimit ? "text-cms-warning font-medium" : "text-cms-muted"
              }`}
            >
              {metrics.sapoWords}/50 từ
            </span>
          </div>
        </div>

        {!isReadOnly && editor && (
          <div className="my-6 border-y border-cms-line py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                <ToolbarButton
                  icon="format_bold"
                  label="In đậm (Ctrl+B)"
                  active={editor.isActive("bold")}
                  onClick={() => editor.chain().focus().toggleBold().run()}
                />
                <ToolbarButton
                  icon="format_italic"
                  label="In nghiêng (Ctrl+I)"
                  active={editor.isActive("italic")}
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                />
                <ToolbarButton
                  icon="format_underlined"
                  label="Gạch chân (Ctrl+U)"
                  active={editor.isActive("underline")}
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                />

                <span aria-hidden="true" className="w-px h-4 bg-cms-line mx-1 shrink-0" />

                <ToolbarButton
                  text="H2"
                  label="Tiêu đề mục H2"
                  active={editor.isActive("heading", { level: 2 })}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                />
                <ToolbarButton
                  text="H3"
                  label="Tiêu đề nhỏ H3"
                  active={editor.isActive("heading", { level: 3 })}
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                />
                <ToolbarButton
                  icon="format_quote"
                  label="Trích dẫn nổi bật (Pull-quote)"
                  active={editor.isActive("blockquote")}
                  onClick={() => editor.chain().focus().toggleBlockquote().run()}
                />
                <ToolbarButton
                  icon="format_list_bulleted"
                  label="Danh sách gạch đầu dòng"
                  active={editor.isActive("bulletList")}
                  onClick={() => editor.chain().focus().toggleBulletList().run()}
                />
                <ToolbarButton
                  icon="format_list_numbered"
                  label="Danh sách đánh số"
                  active={editor.isActive("orderedList")}
                  onClick={() => editor.chain().focus().toggleOrderedList().run()}
                />

                <span aria-hidden="true" className="w-px h-4 bg-cms-line mx-1 shrink-0" />

                <ToolbarButton
                  icon="link"
                  label="Chèn đường dẫn"
                  active={editor.isActive("link") || activePopover === "link"}
                  onClick={openLinkPopover}
                />
                <ToolbarButton
                  icon="add_photo_alternate"
                  label="Chèn khối ảnh báo chí"
                  active={activePopover === "image"}
                  onClick={() => setActivePopover((cur) => (cur === "image" ? null : "image"))}
                />

                <span aria-hidden="true" className="w-px h-4 bg-cms-line mx-1 shrink-0" />

                <ToolbarButton
                  icon="undo"
                  label="Hoàn tác (Ctrl+Z)"
                  disabled={!editor.can().undo()}
                  onClick={() => editor.chain().focus().undo().run()}
                />
                <ToolbarButton
                  icon="redo"
                  label="Làm lại (Ctrl+Y)"
                  disabled={!editor.can().redo()}
                  onClick={() => editor.chain().focus().redo().run()}
                />
              </div>

              <span className="hidden sm:inline font-mono text-[12px] leading-4 text-cms-muted tabular-nums shrink-0">
                {metrics.totalWords} từ · {metrics.readingMinutes} phút
              </span>
            </div>

            {activePopover === "link" && (
              <form
                onSubmit={handleApplyLink}
                className="mt-3 pt-3 border-t border-cms-line flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="Nhập đường dẫn (vd: https://baovanhoa.vn/...)"
                  className="flex-1 min-w-[200px] h-8 px-3 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover text-white text-[12px] font-medium cms-btn cms-focus"
                >
                  Áp dụng
                </button>
                <button
                  type="button"
                  onClick={() => setActivePopover(null)}
                  className="h-8 px-3 rounded-lg border border-cms-line text-cms-ink-2 hover:text-cms-ink text-[12px] cms-focus"
                >
                  Đóng
                </button>
              </form>
            )}

            {activePopover === "image" && (
              <form
                onSubmit={handleInsertImage}
                className="mt-3 pt-3 border-t border-cms-line space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] leading-4 font-medium text-cms-ink">
                    Chèn ảnh vào bài viết (tối đa 5MB · JPG, PNG, WebP)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={IMAGE_UPLOAD_RULES.ACCEPT_ATTR}
                      onChange={handleLocalImagePick}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised disabled:opacity-60 text-[12px] text-cms-ink cms-focus"
                    >
                      <MaterialIcon name="upload" className="text-[16px] text-cms-muted" />
                      <span>{isUploadingImage ? "Đang tải lên..." : "Tải từ máy"}</span>
                    </button>
                  </div>
                </div>

                {uploadError && (
                  <p role="alert" className="text-[12px] text-cms-accent font-medium">
                    {uploadError}
                  </p>
                )}

                <div className="grid grid-cols-4 gap-2">
                  {mediaLibrary.map((item) => (
                    <button
                      key={item.mediaId || item.url}
                      type="button"
                      onClick={() => {
                        setUploadError("");
                        setImgForm({
                          src: item.url,
                          caption: item.caption || "",
                          credit: item.credit || "",
                        });
                      }}
                      className={`overflow-hidden rounded border transition-colors cms-focus ${
                        imgForm.src === item.url
                          ? "border-cms-accent ring-1 ring-cms-accent"
                          : "border-cms-line hover:border-cms-line-strong"
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.alt || "Ảnh tư liệu"}
                        className="w-full aspect-video object-cover block"
                      />
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={imgForm.src}
                  onChange={(e) => setImgForm((prev) => ({ ...prev, src: e.target.value }))}
                  placeholder="Hoặc dán URL ảnh (https://...)"
                  className="w-full h-8 px-3 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-2">
                  <input
                    type="text"
                    value={imgForm.caption}
                    onChange={(e) => setImgForm((prev) => ({ ...prev, caption: e.target.value }))}
                    placeholder="Chú thích ảnh..."
                    className="h-8 px-3 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    value={imgForm.credit}
                    onChange={(e) => setImgForm((prev) => ({ ...prev, credit: e.target.value }))}
                    placeholder="Nguồn (vd: Ảnh: TTXVN)"
                    className="h-8 px-3 rounded-lg bg-cms-bg border border-cms-line text-[13px] text-cms-ink placeholder:text-cms-muted focus:border-cms-accent focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePopover(null)}
                    className="h-8 px-3 rounded-lg border border-cms-line text-cms-ink-2 hover:text-cms-ink text-[12px] cms-focus"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={!imgForm.src.trim() || isUploadingImage}
                    className="h-8 px-3 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-45 text-white text-[12px] font-medium cms-btn cms-focus"
                  >
                    Chèn vào bài
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="mt-4">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}

function ToolbarButton({ icon, text, label, active = false, disabled = false, onClick }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`w-8 h-8 rounded-md inline-flex items-center justify-center shrink-0 transition-colors duration-150 cms-focus disabled:opacity-35 ${
        active
          ? "bg-cms-accent-soft text-cms-accent font-medium"
          : "text-cms-ink-2 hover:text-cms-ink hover:bg-cms-raised/80"
      }`}
    >
      {icon ? (
        <MaterialIcon name={icon} className="text-[18px]" />
      ) : (
        <span className="font-mono text-[12px] leading-none font-medium">{text}</span>
      )}
    </button>
  );
}
