import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import { CHINHTRI } from "../../constants/homeData.js";

export default function ChinhTriSection({ sectionData }) {
  const liveLead = sectionData?.articles?.[0]?.article;
  const feature = liveLead
    ? {
        img: liveLead.coverImageUrl || CHINHTRI.feature.img,
        title: liveLead.title || CHINHTRI.feature.title,
        sapo: liveLead.sapo || CHINHTRI.feature.sapo,
      }
    : CHINHTRI.feature;

  const subArticles = CHINHTRI.subArticles.map((fallback, idx) => {
    const live = sectionData?.articles?.[idx + 1]?.article;
    if (!live) return fallback;
    return {
      img: live.coverImageUrl || fallback.img,
      title: live.title || fallback.title,
    };
  });

  return (
    <section className="wrap grid gap-y-6 lg:gap-x-12 lg:grid-cols-[minmax(0,1fr)_300px] section-gap">
      <SectionHeading id="h-politics" className="lg:col-span-2">
        Chính trị
      </SectionHeading>

      <div className="flex flex-col min-w-0">
        <div className="grid gap-4 md:grid-cols-[1.25fr_1fr] md:gap-6 items-start">
          <Link to="#" className="block -mx-4 md:mx-0 overflow-hidden">
            <img
              src={feature.img}
              className="w-full aspect-[3/2] h-auto object-cover block"
              alt={feature.title}
            />
          </Link>
          <div>
            <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
              <h3 className="font-lora text-xl md:text-[26px] font-bold leading-[1.3]">
                {feature.title}
              </h3>
            </Link>
            <p className="mt-2 text-[15px] leading-[1.55] text-[#333]">{feature.sapo}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6 mt-5 md:pt-5 md:border-t md:border-line">
          {subArticles.map((a, i) => (
            <article
              key={i}
              className="py-4 border-t border-line md:py-0 md:border-t-0"
            >
              <Link
                to="#"
                className="grid grid-cols-[1fr_112px] gap-4 items-start md:block text-[#111] no-underline transition-colors hover:text-brand"
              >
                <img
                  src={a.img}
                  className="order-2 md:order-none w-full aspect-[3/2] h-auto object-cover block"
                  alt={a.title}
                />
                <p className="order-1 md:order-none md:mt-2.5 font-lora text-[15px] md:text-sm font-bold leading-[1.45]">
                  {a.title}
                </p>
              </Link>
            </article>
          ))}
        </div>
      </div>

      <aside className="snap-rail md:grid md:grid-cols-2 md:gap-4 lg:flex lg:flex-col lg:gap-4">
        {CHINHTRI.banners.map((b) => (
          <Link
            key={b.alt}
            to="#"
            className="block w-[78%] shrink-0 snap-start md:w-auto overflow-hidden rounded"
          >
            <img
              src={b.img}
              alt={b.alt}
              className="w-full aspect-[4/3] object-cover block"
            />
          </Link>
        ))}
      </aside>
    </section>
  );
}
