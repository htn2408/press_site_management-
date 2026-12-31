import MaterialIcon from "../common/MaterialIcon.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { isArticleCompatibleWithSlot } from "../../hooks/useHomepageSlots.js";

function WireframeSlot({
  slot,
  size = "compact",
  isSelected,
  isJustAssigned,
  pickedArticle,
  onSlotClick,
  onUnpin,
}) {
  const isCompatible = pickedArticle ? isArticleCompatibleWithSlot(pickedArticle, slot) : true;
  const isDimmed = Boolean(pickedArticle) && !isCompatible;
  const isPinned = slot.source === "pinned";
  const isAuto = slot.source === "auto";
  const article = slot.article;

  const heightClass =
    size === "hero"
      ? "min-h-[164px]"
      : size === "banner"
        ? "min-h-[156px]"
        : size === "lead"
          ? "min-h-[212px]"
          : size === "tall"
            ? "min-h-[148px]"
            : "min-h-[82px]";

  const borderClass = isSelected
    ? "border-2 border-cms-accent bg-cms-accent-soft/60"
    : isJustAssigned || slot.isDirty
      ? "border border-cms-accent bg-cms-accent-soft/40"
      : isPinned
        ? "border border-cms-line-strong bg-cms-surface hover:border-cms-ink/40"
        : isAuto
          ? "border border-dashed border-cms-line-strong bg-cms-surface/85 hover:border-cms-accent"
          : "border border-dashed border-cms-line bg-cms-bg/70 hover:border-cms-accent";

  const showLargeThumb = size === "hero" || size === "lead" || size === "banner" || size === "tall";

  return (
    <div
      className={`relative rounded-lg transition-[border-color,background-color,opacity,box-shadow] duration-150 ${heightClass} ${borderClass} ${
        isDimmed
          ? "opacity-35 pointer-events-none select-none"
          : pickedArticle && isCompatible
            ? "ring-1 ring-cms-accent/30 hover:ring-cms-accent"
            : ""
      }`}
    >
      <button
        type="button"
        disabled={isDimmed}
        onClick={() => onSlotClick?.(slot)}
        className="w-full h-full p-2.5 text-left flex flex-col justify-between gap-2 rounded-lg cms-focus"
      >
        <div className="flex items-center justify-between gap-1.5 w-full">
          <span className="text-[11px] font-medium text-cms-muted truncate">
            {slot.label}
          </span>
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-medium ${
              isPinned
                ? "bg-cms-accent/10 text-cms-accent"
                : isAuto
                  ? "bg-cms-bg text-cms-muted border border-cms-line"
                  : "text-cms-muted"
            }`}
          >
            {isPinned ? "Đã ghim" : isAuto ? "Tự động" : "Trống"}
          </span>
        </div>

        {article ? (
          showLargeThumb ? (
            <div className="space-y-2 flex-1 flex flex-col">
              {article.coverImageUrl ? (
                <div
                  className={`w-full overflow-hidden rounded bg-cms-bg border border-cms-line/60 ${
                    size === "banner"
                      ? "aspect-[21/7]"
                      : size === "tall"
                        ? "aspect-[4/3]"
                        : "aspect-[16/9]"
                  }`}
                >
                  <img
                    src={article.coverImageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover block"
                    loading="lazy"
                  />
                </div>
              ) : null}
              <p
                className={`font-source-serif font-medium text-cms-ink leading-[1.35] ${
                  size === "lead" || size === "banner"
                    ? "text-[14.5px] line-clamp-3"
                    : "text-[13px] line-clamp-2"
                }`}
              >
                {article.title}
              </p>
              {article.categoryName && !slot.categoryId && (
                <span className="text-[11px] text-cms-muted mt-auto">{article.categoryName}</span>
              )}
            </div>
          ) : (
            <div className="flex items-start gap-2.5 flex-1">
              {article.coverImageUrl && (
                <img
                  src={article.coverImageUrl}
                  alt={article.title}
                  className="w-14 h-10 rounded object-cover shrink-0 bg-cms-bg border border-cms-line/60"
                  loading="lazy"
                />
              )}
              <p className="font-source-serif text-[13px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
                {article.title}
              </p>
            </div>
          )
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
            <span className="text-[12px] text-cms-muted">
              {pickedArticle && isCompatible
                ? "Bấm để ghim bài đang chọn"
                : isSelected
                  ? "Chọn một bài ở cột trái để ghim"
                  : "Chưa có bài xuất bản"}
            </span>
          </div>
        )}
      </button>

      {isPinned && !isDimmed && (
        <button
          type="button"
          title="Gỡ ghim (trả về tự động)"
          aria-label={`Gỡ ghim khỏi ${slot.label}`}
          onClick={(e) => {
            e.stopPropagation();
            onUnpin?.(slot.slotKey);
          }}
          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-cms-surface/95 border border-cms-line text-cms-muted hover:text-cms-accent hover:border-cms-accent flex items-center justify-center shadow-sm transition-colors duration-150"
        >
          <MaterialIcon name="close" className="text-[14px]" />
        </button>
      )}
    </div>
  );
}

export default function SlotMap({
  sections,
  selectedSlotKey,
  justAssignedKey,
  pickedArticle,
  dirtyCount,
  isSaving,
  isLoading,
  onSlotClick,
  onUnpin,
  onSave,
  onDiscard,
}) {
  const scrollToSection = (sectionId) => {
    const el = document.getElementById(`slot-section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (isLoading && sections.length === 0) {
    return (
      <div className="bg-cms-surface border border-cms-line rounded-xl p-10 text-center text-[13px] text-cms-muted">
        Đang tải sơ đồ trang chủ…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-cms-surface border border-cms-line rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-medium text-cms-ink">Sơ đồ trang chủ</h3>
            <p className="text-[12px] text-cms-muted mt-0.5">
              Ô ghim thủ công luôn ưu tiên hiển thị; ô để trống tự động lấp đầy bằng bài xuất bản mới nhất cùng chuyên mục.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-cms-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-[3px] border border-cms-line-strong bg-cms-surface" />
              Đã ghim
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-[3px] border border-dashed border-cms-line-strong" />
              Tự động
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-[3px] border border-cms-accent bg-cms-accent-soft" />
              Chưa lưu
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {sections.map((section) => {
            const pinnedInSec = section.slots.filter((s) => s.source === "pinned").length;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className="shrink-0 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-cms-line bg-cms-bg hover:bg-cms-raised text-[12px] text-cms-ink-2 hover:text-cms-ink transition-colors duration-150"
              >
                <span>{section.name}</span>
                {pinnedInSec > 0 && (
                  <span className="font-mono text-[10.5px] text-cms-accent font-medium">
                    {pinnedInSec}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          {sections.map((section) => {
            const [firstSlot, ...restSlots] = section.slots;
            const isSectionLocked = Boolean(section.categoryId);

            return (
              <section
                key={section.id}
                id={`slot-section-${section.id}`}
                className="scroll-mt-20 border border-cms-line rounded-xl p-4 bg-cms-bg space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="w-[3px] h-4 rounded-sm bg-cms-accent" />
                    <h4 className="text-[13px] font-semibold uppercase tracking-[0.4px] text-cms-ink">
                      {section.name}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-[11px] text-cms-muted px-2 py-0.5 rounded bg-cms-surface border border-cms-line">
                      <MaterialIcon
                        name={isSectionLocked ? "lock" : "public"}
                        className="text-[12px]"
                      />
                      {isSectionLocked ? `Chỉ bài ${section.categoryName}` : "Mọi chuyên mục"}
                    </span>
                  </div>
                  <span className="text-[12px] text-cms-muted">{section.hint}</span>
                </div>

                {section.layout === "hero-4" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                    {section.slots.map((slot) => (
                      <WireframeSlot
                        key={slot.slotKey}
                        slot={slot}
                        size="hero"
                        isSelected={selectedSlotKey === slot.slotKey}
                        isJustAssigned={justAssignedKey === slot.slotKey}
                        pickedArticle={pickedArticle}
                        onSlotClick={onSlotClick}
                        onUnpin={onUnpin}
                      />
                    ))}
                  </div>
                )}

                {section.layout === "lead-plus-3" && firstSlot && (
                  <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-2.5 items-stretch">
                    <WireframeSlot
                      slot={firstSlot}
                      size="lead"
                      isSelected={selectedSlotKey === firstSlot.slotKey}
                      isJustAssigned={justAssignedKey === firstSlot.slotKey}
                      pickedArticle={pickedArticle}
                      onSlotClick={onSlotClick}
                      onUnpin={onUnpin}
                    />
                    <div className="flex flex-col gap-2">
                      {restSlots.map((slot) => (
                        <WireframeSlot
                          key={slot.slotKey}
                          slot={slot}
                          size="compact"
                          isSelected={selectedSlotKey === slot.slotKey}
                          isJustAssigned={justAssignedKey === slot.slotKey}
                          pickedArticle={pickedArticle}
                          onSlotClick={onSlotClick}
                          onUnpin={onUnpin}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {section.layout === "editorial-overlap-4" && firstSlot && (
                  <div className="space-y-2.5">
                    <WireframeSlot
                      slot={firstSlot}
                      size="banner"
                      isSelected={selectedSlotKey === firstSlot.slotKey}
                      isJustAssigned={justAssignedKey === firstSlot.slotKey}
                      pickedArticle={pickedArticle}
                      onSlotClick={onSlotClick}
                      onUnpin={onUnpin}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                      {restSlots.map((slot) => (
                        <WireframeSlot
                          key={slot.slotKey}
                          slot={slot}
                          size="compact"
                          isSelected={selectedSlotKey === slot.slotKey}
                          isJustAssigned={justAssignedKey === slot.slotKey}
                          pickedArticle={pickedArticle}
                          onSlotClick={onSlotClick}
                          onUnpin={onUnpin}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {section.layout === "bento-1-plus-4" && firstSlot && (
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-2.5">
                    <WireframeSlot
                      slot={firstSlot}
                      size="lead"
                      isSelected={selectedSlotKey === firstSlot.slotKey}
                      isJustAssigned={justAssignedKey === firstSlot.slotKey}
                      pickedArticle={pickedArticle}
                      onSlotClick={onSlotClick}
                      onUnpin={onUnpin}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {restSlots.map((slot) => (
                        <WireframeSlot
                          key={slot.slotKey}
                          slot={slot}
                          size="tall"
                          isSelected={selectedSlotKey === slot.slotKey}
                          isJustAssigned={justAssignedKey === slot.slotKey}
                          pickedArticle={pickedArticle}
                          onSlotClick={onSlotClick}
                          onUnpin={onUnpin}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {section.layout === "banner-plus-4" && firstSlot && (
                  <div className="space-y-2.5">
                    <WireframeSlot
                      slot={firstSlot}
                      size="banner"
                      isSelected={selectedSlotKey === firstSlot.slotKey}
                      isJustAssigned={justAssignedKey === firstSlot.slotKey}
                      pickedArticle={pickedArticle}
                      onSlotClick={onSlotClick}
                      onUnpin={onUnpin}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                      {restSlots.map((slot) => (
                        <WireframeSlot
                          key={slot.slotKey}
                          slot={slot}
                          size="tall"
                          isSelected={selectedSlotKey === slot.slotKey}
                          isJustAssigned={justAssignedKey === slot.slotKey}
                          pickedArticle={pickedArticle}
                          onSlotClick={onSlotClick}
                          onUnpin={onUnpin}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {section.layout === "grid-4" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                    {section.slots.map((slot) => (
                      <WireframeSlot
                        key={slot.slotKey}
                        slot={slot}
                        size="tall"
                        isSelected={selectedSlotKey === slot.slotKey}
                        isJustAssigned={justAssignedKey === slot.slotKey}
                        pickedArticle={pickedArticle}
                        onSlotClick={onSlotClick}
                        onUnpin={onUnpin}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {dirtyCount > 0 && (
        <div className="sticky bottom-4 z-30 rounded-xl border border-cms-accent/40 bg-cms-surface px-4 py-3 shadow-[0_8px_28px_rgba(28,25,23,0.12)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-cms-ink">
            <span className="w-2 h-2 rounded-full bg-cms-accent shrink-0" />
            <span>
              Đang có <strong className="font-mono">{dirtyCount}</strong> thay đổi vị trí chưa lưu lên trang chủ.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onDiscard}
              className="h-9 px-3 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised text-[13px] text-cms-ink-2 transition-colors duration-150"
            >
              Hoàn tác
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={onSave}
              className="h-9 px-4 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-60 text-white text-[13px] font-medium cms-btn cms-focus"
            >
              {isSaving ? "Đang lưu…" : "Lưu & áp dụng lên trang chủ"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ApprovedPool({
  articles,
  totalCount = 0,
  pickedId,
  pinnedArticleIds,
  selectedSlot,
  searchQuery = "",
  onSearchChange,
  onClearSlotFilter,
  onPick,
}) {
  return (
    <div className="bg-cms-surface border border-cms-line rounded-xl overflow-hidden lg:sticky lg:top-20">
      <div className="px-4 py-3.5 border-b border-cms-line space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-medium text-cms-ink">
            Kho bài đã xuất bản ({articles.length}
            {totalCount > articles.length ? `/${totalCount}` : ""})
          </h3>
        </div>

        {selectedSlot && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-cms-accent-soft border border-cms-accent/25 text-[12px]">
            <span className="text-cms-ink truncate">
              Đang chọn: <strong>{selectedSlot.sectionName}</strong> · {selectedSlot.label}
            </span>
            <button
              type="button"
              onClick={onClearSlotFilter}
              className="text-cms-accent hover:underline shrink-0 font-medium"
            >
              Bỏ chọn
            </button>
          </div>
        )}

        <div className="relative">
          <MaterialIcon
            name="search"
            className="text-[16px] text-cms-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Tìm bài đã xuất bản…"
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-cms-bg border border-cms-line text-[12.5px] text-cms-ink placeholder:text-cms-muted focus:bg-cms-surface focus:border-cms-accent outline-none"
          />
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="p-6 text-center space-y-1.5">
          <p className="text-[13px] text-cms-muted">
            {selectedSlot?.categoryId
              ? `Chưa có bài đã xuất bản thuộc chuyên mục "${selectedSlot.sectionName}".`
              : "Chưa có bài đã xuất bản nào phù hợp."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-cms-line max-h-[68vh] overflow-y-auto">
          {articles.map((article) => {
            const isPicked = article.id === pickedId;
            const isPinnedSomewhere = pinnedArticleIds?.has(article.id);
            return (
              <button
                key={article.id}
                type="button"
                onClick={() => onPick?.(article)}
                aria-pressed={isPicked}
                className={`w-full text-left px-3.5 py-3 transition-colors duration-150 cms-focus border-l-2 flex items-start gap-2.5 ${
                  isPicked
                    ? "bg-cms-accent-soft border-l-cms-accent"
                    : "border-l-transparent hover:bg-cms-raised/50"
                }`}
              >
                {article.coverImageUrl && (
                  <img
                    src={article.coverImageUrl}
                    alt={article.title}
                    className="w-12 h-9 rounded object-cover shrink-0 bg-cms-bg border border-cms-line/60 mt-0.5"
                    loading="lazy"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <StatusBadge variant="category">{article.categoryName}</StatusBadge>
                    {isPinnedSomewhere && (
                      <span className="text-[10.5px] font-medium text-cms-accent">Đã ghim</span>
                    )}
                  </div>
                  <h4 className="mt-1 font-source-serif text-[14px] leading-[1.35] font-medium text-cms-ink line-clamp-2">
                    {article.title}
                  </h4>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
