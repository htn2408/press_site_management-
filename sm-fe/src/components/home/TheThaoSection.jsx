import SectionHeading from "../common/SectionHeading.jsx";
import OverlayCard from "../common/OverlayCard.jsx";
import { THETHAO } from "../../constants/homeData.js";

export default function TheThaoSection({ sectionData }) {
  const liveLead = sectionData?.articles?.[0]?.article;
  const feature = liveLead
    ? {
        img: liveLead.coverImageUrl || THETHAO.feature.img,
        alt: liveLead.coverImageAlt || liveLead.title || THETHAO.feature.alt,
        cat: (liveLead.subCategoryName || liveLead.categoryName || THETHAO.feature.cat).toUpperCase(),
        title: liveLead.title || THETHAO.feature.title,
      }
    : THETHAO.feature;

  const cards = THETHAO.cards.map((fallback, idx) => {
    const live = sectionData?.articles?.[idx + 1]?.article;
    if (!live) return fallback;
    return {
      img: live.coverImageUrl || fallback.img,
      alt: live.coverImageAlt || live.title || fallback.alt,
      title: live.title || fallback.title,
    };
  });

  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-thethao">Thể thao</SectionHeading>

      <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-3 lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[260px_260px] mt-5 md:mt-6">
        <article className="col-span-2 lg:col-span-1 lg:row-span-2">
          <OverlayCard
            stackOnMobile
            desktopFill
            img={feature.img}
            alt={feature.alt}
            mediaClass="aspect-[3/2] md:aspect-video"
            cat={feature.cat}
            title={feature.title}
            titleClass="font-serif text-xl md:text-[28px] lg:text-[26px] leading-[1.35] font-bold"
            overlayPadding="md:px-5 md:py-5"
          />
        </article>

        {cards.map((card, idx) => (
          <article key={`${card.title}-${idx}`}>
            <OverlayCard
              stackOnMobile
              desktopFill
              img={card.img}
              alt={card.alt}
              mediaClass="aspect-[3/2] md:aspect-video"
              title={card.title}
              titleClass="font-serif text-sm md:text-base leading-[1.4] font-bold"
              overlayPadding="md:p-3.5"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
