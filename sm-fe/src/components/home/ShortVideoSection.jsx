import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import OverlayCard from "../common/OverlayCard.jsx";
import Icon from "../common/Icon.jsx";
import { SHORT_VIDEO } from "../../constants/homeData.js";

export default function ShortVideoSection() {
  const railRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncArrows = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanPrev(rail.scrollLeft > 2);
    setCanNext(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2);
  }, []);

  useEffect(() => {
    syncArrows();
    const rail = railRef.current;
    if (!rail) return undefined;
    rail.addEventListener("scroll", syncArrows, { passive: true });
    window.addEventListener("resize", syncArrows);
    return () => {
      rail.removeEventListener("scroll", syncArrows);
      window.removeEventListener("resize", syncArrows);
    };
  }, [syncArrows]);

  const slideByPage = (dir) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector("article");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 12;
    const perPage = window.innerWidth >= 1024 ? 4 : 3;
    rail.scrollBy({ left: dir * (card.offsetWidth + gap) * perPage, behavior: "smooth" });
  };

  return (
    <section className="bg-dark pb-12 md:pb-16 section-gap">
      <div className="wrap">
        <div className="flex items-center gap-4 md:gap-6 md:min-h-[44px] mb-6">
          <h2 className="font-serif text-[15px] font-bold tracking-[1.5px] uppercase m-0 shrink-0">
            <Link to="#" className="text-white no-underline">
              Short video
            </Link>
          </h2>

          <div className="flex-1 h-px bg-darkline" />

          <Link
            to="#"
            className="md:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#c9c4bc] no-underline hover:text-white shrink-0"
          >
            <span>Xem tất cả</span>
            <Icon icon="i-arrow-right" size={12} />
          </Link>

          <div className="hidden md:flex gap-2 shrink-0">
            <button
              type="button"
              aria-label="Short video trước"
              onClick={() => slideByPage(-1)}
              disabled={!canPrev}
              className="w-11 h-11 flex items-center justify-center bg-transparent border-0 text-white cursor-pointer disabled:opacity-40 disabled:cursor-default transition-opacity hover:opacity-80"
            >
              <Icon icon="i-chevron-left" size={18} />
            </button>
            <button
              type="button"
              aria-label="Short video sau"
              onClick={() => slideByPage(1)}
              disabled={!canNext}
              className="w-11 h-11 flex items-center justify-center bg-transparent border-0 text-white cursor-pointer disabled:opacity-40 disabled:cursor-default transition-opacity hover:opacity-80"
            >
              <Icon icon="i-chevron-right" size={18} />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 -mr-4 pr-4 md:mr-0 md:pr-0 md:snap-none md:gap-3 lg:gap-4 no-scrollbar"
        >
          {SHORT_VIDEO.map((title, idx) => (
            <article
              key={title}
              className="w-[150px] shrink-0 snap-start md:w-[calc((100%-24px)/3)] lg:w-[calc((100%-48px)/4)]"
            >
              <OverlayCard
                img={`https://placehold.co/360x640?text=Video+${idx + 1}`}
                ratio="9/16"
                title={title}
                titleClass="font-serif text-[14px] lg:text-[15px] leading-[1.4] font-bold line-clamp-4"
                padding="p-3 lg:p-4"
                className="h-full"
              />
            </article>
          ))}

          <Link
            to="#"
            className="w-[150px] shrink-0 snap-start md:w-[calc((100%-24px)/3)] lg:w-[calc((100%-48px)/4)] hidden md:flex border border-[#5a544b] flex-col items-center justify-center gap-3.5 p-4 lg:p-5 text-white font-serif text-[15px] font-bold text-center no-underline transition-colors hover:bg-brand hover:border-brand"
          >
            <span>Xem tất cả short video</span>
            <Icon icon="i-arrow-right" size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
