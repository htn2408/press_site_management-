const COMPARISON_TONE = {
  accent: "text-cms-accent font-medium",
  positive: "text-cms-positive",
  muted: "text-cms-muted",
};

export default function StatCardsGrid({ stats, columns = 4 }) {
  const isThreeCol = columns === 3 || stats.length === 3;

  return (
    <section
      aria-label="Chỉ số biên tập"
      className={`bg-cms-surface border border-cms-line rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)] grid ${
        isThreeCol ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"
      }`}
    >
      {stats.map((stat, idx) => {
        const borderClasses = isThreeCol
          ? idx > 0
            ? "border-t border-cms-line sm:border-t-0 sm:border-l"
            : ""
          : [
              idx >= 2 ? "border-t border-cms-line lg:border-t-0" : "",
              idx % 2 === 1 ? "border-l border-cms-line" : "",
              idx > 0 ? "lg:border-l lg:border-cms-line" : "",
            ].join(" ");

        return (
          <div
            key={stat.id}
            className={`p-4 sm:p-5 flex flex-col justify-between gap-3 ${borderClasses}`}
          >
            <span className="text-[13px] leading-5 font-normal text-cms-ink-2">{stat.label}</span>

            <div className="space-y-1">
              <p
                className={`font-source-serif text-[28px] sm:text-[32px] leading-none font-medium tabular-nums ${
                  stat.emphasis ? "text-cms-accent" : "text-cms-ink"
                }`}
              >
                {stat.value}
              </p>
              <p
                className={`text-[12px] leading-4 tabular-nums ${
                  COMPARISON_TONE[stat.tone] ?? COMPARISON_TONE.muted
                }`}
              >
                {stat.comparison}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
