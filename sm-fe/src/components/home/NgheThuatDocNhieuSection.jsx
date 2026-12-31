import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import DocNhieu from "../common/DocNhieu.jsx";
import { NGHETHUAT, DOCNHIEU_HOME } from "../../constants/homeData.js";

export default function NgheThuatDocNhieuSection() {
  return (
    <section className="wrap grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-10 section-gap">
      <div className="grid gap-5 md:gap-6 content-start">
        <SectionHeading id="h-nghethuat">Nghệ thuật</SectionHeading>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[5fr_3fr] gap-6">
          <article>
            <Link to="#" className="group block overflow-hidden">
              <img
                src={NGHETHUAT.feature.img}
                alt={NGHETHUAT.feature.alt}
                className="w-full aspect-[3/2] md:aspect-[4/5] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
            <Link to="#" className="cat block mt-3.5 mb-2">
              {NGHETHUAT.feature.cat}
            </Link>
            <h3 className="font-serif text-xl md:text-[24px] leading-[1.35] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {NGHETHUAT.feature.title}
              </Link>
            </h3>
          </article>

          <ul className="text-list">
            {NGHETHUAT.items.map((item) => (
              <li key={item.title}>
                <Link to="#" className="cat block mb-1.5">
                  {item.cat}
                </Link>
                <h3 className="font-serif text-base md:text-lg leading-[1.45] font-bold">
                  <Link
                    to="#"
                    className="text-[#111] no-underline transition-colors hover:text-brand"
                  >
                    {item.title}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside>
        <SectionHeading id="h-docnhieu">Đọc nhiều</SectionHeading>
        <DocNhieu items={DOCNHIEU_HOME} tabletTwoCol className="mt-4" />
      </aside>
    </section>
  );
}
