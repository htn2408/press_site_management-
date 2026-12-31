import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import OverlayCard from "../common/OverlayCard.jsx";
import { KINHTE } from "../../constants/homeData.js";

export default function KinhTeSection({ sectionData }) {
  const liveLead = sectionData?.articles?.[0]?.article;
  const feature = liveLead
    ? {
        img: liveLead.coverImageUrl || KINHTE.feature.img,
        alt: liveLead.coverImageAlt || liveLead.title || KINHTE.feature.alt,
        title: liveLead.title || KINHTE.feature.title,
      }
    : KINHTE.feature;

  const items = KINHTE.items.map((fallback, idx) => {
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
      <SectionHeading id="h-kinhte">Kinh tế</SectionHeading>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 md:gap-6 lg:gap-8 mt-5 md:mt-6 items-start">
        <OverlayCard
          stackOnMobile
          img={feature.img}
          alt={feature.alt}
          mediaClass="aspect-[3/2] md:aspect-[16/10] lg:aspect-[4/3]"
          title={feature.title}
          titleClass="font-serif text-xl md:text-[24px] lg:text-[26px] leading-[1.35] font-bold"
          overlayPadding="md:px-6 md:py-5"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 md:gap-x-6 md:gap-y-4">
          {items.map((item, idx) => (
            <article
              key={`${item.title}-${idx}`}
              className="grid grid-cols-[1fr_96px] md:grid-cols-[120px_1fr] gap-4 items-start py-4 border-t border-line md:py-0 md:border-t-0"
            >
              <Link to="#" className="order-2 md:order-1 block overflow-hidden">
                <img
                  src={item.img}
                  alt={item.alt}
                  className="w-full aspect-[3/2] object-cover block"
                />
              </Link>
              <h3 className="order-1 md:order-2 font-serif text-[15px] md:text-base leading-[1.45] font-bold">
                <Link
                  to="#"
                  className="text-[#111] no-underline transition-colors hover:text-brand"
                >
                  {item.title}
                </Link>
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
