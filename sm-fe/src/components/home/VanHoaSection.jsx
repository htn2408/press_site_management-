import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import { VANHOA } from "../../constants/homeData.js";

export default function VanHoaSection({ sectionData }) {
  const liveLead = sectionData?.articles?.[0]?.article;
  const featured = liveLead
    ? {
        img: liveLead.coverImageUrl || VANHOA.featured.img,
        cat: (liveLead.subCategoryName || liveLead.categoryName || VANHOA.featured.cat).toUpperCase(),
        title: liveLead.title || VANHOA.featured.title,
      }
    : VANHOA.featured;

  const articles = VANHOA.articles.map((fallbackTitle, idx) => {
    const live = sectionData?.articles?.[idx + 1]?.article;
    if (!live) return { cat: "DI SẢN", title: fallbackTitle };
    return {
      cat: (live.subCategoryName || live.categoryName || "VĂN HÓA").toUpperCase(),
      title: live.title || fallbackTitle,
    };
  });

  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-vanhoa">Văn hoá</SectionHeading>

      <article className="mt-5 md:mt-6 mb-6 md:mb-10 lg:grid lg:grid-cols-12 lg:items-center">
        <Link
          to="#"
          className="group block -mx-4 md:mx-0 overflow-hidden lg:col-start-1 lg:col-end-9 lg:row-start-1"
        >
          <img
            src={featured.img}
            alt={featured.title}
            className="w-full aspect-[3/2] md:aspect-[16/10] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        <div className="pt-3.5 md:relative md:z-10 md:-mt-20 md:mx-10 md:p-8 lg:mt-0 lg:mx-0 lg:p-10 md:bg-white md:border-t-4 md:border-brand md:shadow-[0_12px_32px_rgba(0,0,0,0.08)] lg:col-start-8 lg:col-end-13 lg:row-start-1">
          <span className="cat md:text-[#6b6b6b] md:tracking-[1px] block mb-2 md:mb-3.5">
            {featured.cat}
          </span>
          <h3 className="font-serif text-[22px] md:text-[28px] lg:text-[30px] leading-[1.35] font-bold">
            <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
              {featured.title}
            </Link>
          </h3>
        </div>
      </article>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 md:gap-x-6 lg:gap-x-0">
        {articles.map((item, idx) => (
          <article
            key={`${item.title}-${idx}`}
            className="py-3.5 md:py-4 border-b border-line first:border-t md:first:border-t-0 lg:border-b-0 lg:border-l lg:first:border-l-0 lg:py-2 lg:px-6 lg:first:pl-0"
          >
            <Link to="#" className="cat block mb-1.5 md:mb-2">
              {item.cat}
            </Link>
            <h3 className="font-serif text-base md:text-[17px] leading-[1.45] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {item.title}
              </Link>
            </h3>
          </article>
        ))}
      </div>
    </section>
  );
}
