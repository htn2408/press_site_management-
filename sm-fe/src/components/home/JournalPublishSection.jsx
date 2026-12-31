import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import TextList from "../common/TextList.jsx";
import { JOURNAL_PUBLISH } from "../../constants/homeData.js";

export default function JournalPublishSection() {
  return (
    <section className="wrap grid grid-cols-1 md:grid-cols-2 gap-y-12 md:gap-x-12 section-gap">
      {JOURNAL_PUBLISH.map((col) => (
        <div key={col.id}>
          <SectionHeading id={col.id}>{col.heading}</SectionHeading>
          <article className="mt-5">
            <Link to="#" className="group block -mx-4 md:mx-0 overflow-hidden">
              <img
                src={col.feature.img}
                alt={col.feature.alt}
                className="w-full aspect-[3/2] md:aspect-video object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <h3 className="mt-3.5 font-serif text-xl md:text-[21px] leading-[1.4] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {col.feature.title}
              </Link>
            </h3>
          </article>
          <TextList items={col.headlines} className="mt-3.5" />
        </div>
      ))}
    </section>
  );
}
