import SectionHeading from "../common/SectionHeading.jsx";
import OverlayCard from "../common/OverlayCard.jsx";
import { DULICH } from "../../constants/homeData.js";

export default function DuLichSection({ sectionData }) {
  const liveLead = sectionData?.articles?.[0]?.article;
  const hero = liveLead
    ? {
        img: liveLead.coverImageUrl || DULICH.hero.img,
        alt: liveLead.coverImageAlt || liveLead.title || DULICH.hero.alt,
        cat: (liveLead.subCategoryName || liveLead.categoryName || DULICH.hero.cat).toUpperCase(),
        title: liveLead.title || DULICH.hero.title,
      }
    : DULICH.hero;

  const cards = DULICH.cards.map((fallback, idx) => {
    const live = sectionData?.articles?.[idx + 1]?.article;
    if (!live) return fallback;
    return {
      img: live.coverImageUrl || fallback.img,
      alt: live.coverImageAlt || live.title || fallback.alt,
      cat: (live.subCategoryName || live.categoryName || fallback.cat).toUpperCase(),
      title: live.title || fallback.title,
    };
  });

  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-dulich">Du lịch</SectionHeading>

      <article className="mt-5 md:mt-6">
        <OverlayCard
          stackOnMobile
          img={hero.img}
          alt={hero.alt}
          mediaClass="aspect-[3/2] md:aspect-video lg:aspect-[21/9]"
          gradientClass="overlay-grad lg:overlay-grad-left"
          cat={hero.cat}
          title={hero.title}
          titleClass="font-serif text-[22px] md:text-[28px] lg:text-[36px] leading-[1.3] font-bold"
          overlayPadding="md:px-6 md:py-5 lg:p-12"
          titleMaxWidthClass="lg:max-w-[520px]"
        />
      </article>

      <div className="snap-rail md:grid md:grid-cols-4 md:gap-3 lg:gap-4 mt-5">
        {cards.map((card, idx) => (
          <article key={`${card.title}-${idx}`} className="w-[calc(50%-6px)] shrink-0 snap-start md:w-auto">
            <OverlayCard
              stackOnMobile
              img={card.img}
              alt={card.alt}
              mediaClass="aspect-[3/2] md:aspect-[3/4]"
              cat={card.cat}
              title={card.title}
              titleClass="font-serif text-sm md:text-[15px] lg:text-base leading-[1.4] font-bold line-clamp-4"
              overlayPadding="md:px-3.5 md:py-4"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
