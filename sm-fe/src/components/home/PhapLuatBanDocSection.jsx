import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import TextList from "../common/TextList.jsx";
import { PHAPLUAT_BANDOC } from "../../constants/homeData.js";

export default function PhapLuatBanDocSection() {
  return (
    <section className="wrap grid grid-cols-1 md:grid-cols-2 gap-y-12 md:gap-x-12 section-gap">
      {PHAPLUAT_BANDOC.map((col) => (
        <div key={col.id} className="flex flex-col">
          <SectionHeading id={col.id}>{col.heading}</SectionHeading>

          <article className="grid grid-cols-1 md:grid-cols-[120px_1fr] lg:grid-cols-[200px_1fr] gap-3.5 md:gap-4 lg:gap-5 pt-4 pb-5 items-start">
            <Link to="#" className="group block -mx-4 md:mx-0 overflow-hidden">
              <img
                src={col.feature.img}
                alt={col.feature.alt}
                className="w-full aspect-[3/2] md:aspect-[4/3] object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <h3 className="font-serif text-xl md:text-[17px] lg:text-lg leading-[1.45] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {col.feature.title}
              </Link>
            </h3>
          </article>

          <TextList items={col.list} />
        </div>
      ))}
    </section>
  );
}
