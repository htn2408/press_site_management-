import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading.jsx";
import TextList from "./TextList.jsx";

export default function TrioCategory({ columns, className = "" }) {
  return (
    <section
      className={`wrap grid grid-cols-1 md:grid-cols-3 gap-y-12 md:gap-x-6 lg:gap-x-8 section-gap ${className}`}
    >
      {columns.map((col) => (
        <div key={col.id}>
          <SectionHeading id={col.id} className="section-heading--sm mb-5 md:mb-6">
            {col.heading}
          </SectionHeading>
          <article>
            <Link to="#" className="group block overflow-hidden">
              <img
                src={col.feature.img}
                alt={col.feature.alt}
                className="w-full aspect-[3/2] md:aspect-[16/10] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
            <h3 className="mt-3 font-serif text-lg md:text-base lg:text-[19px] leading-[1.4] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {col.feature.title}
              </Link>
            </h3>
          </article>
          <TextList items={col.list} className="mt-3" />
        </div>
      ))}
    </section>
  );
}
