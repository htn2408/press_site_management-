import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import { GIAITRI } from "../../constants/homeData.js";

export default function GiaiTriSection({ sectionData }) {
  const cards = GIAITRI.map((fallback, idx) => {
    const live = sectionData?.articles?.[idx]?.article;
    if (!live) return fallback;
    return {
      img: live.coverImageUrl || fallback.img,
      alt: live.coverImageAlt || live.title || fallback.alt,
      title: live.title || fallback.title,
    };
  });

  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-giaitri">Giải trí</SectionHeading>

      <div className="snap-rail md:grid md:grid-cols-4 md:gap-5 lg:gap-6 mt-5 md:mt-6">
        {cards.map((card, idx) => (
          <article key={`${card.title}-${idx}`} className="w-[148px] shrink-0 snap-start md:w-auto">
            <Link to="#" className="group block overflow-hidden">
              <img
                src={card.img}
                alt={card.alt}
                className="w-full aspect-[9/16] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
            <h3 className="mt-2.5 md:mt-3 font-serif text-[15px] md:text-base lg:text-[17px] leading-[1.45] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {card.title}
              </Link>
            </h3>
          </article>
        ))}
      </div>
    </section>
  );
}
