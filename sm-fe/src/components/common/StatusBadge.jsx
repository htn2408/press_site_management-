const DOT_TONES = {
  needs_revision: { dot: "bg-cms-accent", text: "text-cms-accent" },
  pending: { dot: "bg-cms-warning", text: "text-cms-warning" },
  approved: { dot: "bg-cms-positive", text: "text-cms-positive" },
  draft: { dot: "bg-cms-muted", text: "text-cms-ink-2" },
  published: { dot: "bg-cms-positive", text: "text-cms-positive" },
};

export default function StatusBadge({ children, variant = "category", className = "" }) {
  if (variant === "category") {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] leading-4 font-normal text-cms-ink-2 bg-cms-raised/70 border border-cms-line ${className}`}
      >
        {children}
      </span>
    );
  }

  const tone = DOT_TONES[variant] ?? DOT_TONES.draft;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[12px] leading-4 font-medium ${tone.text} ${className}`}
    >
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${tone.dot}`} />
      <span>{children}</span>
    </span>
  );
}
