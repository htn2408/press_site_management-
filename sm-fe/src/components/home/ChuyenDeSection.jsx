import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import { CHUYENDE } from "../../constants/homeData.js";

export default function ChuyenDeSection() {
  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-chuyende">Chuyên đề</SectionHeading>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-12 mt-5 md:mt-6 items-start">
        <article className="lg:col-span-7 bg-[#fffdf8] p-4 md:p-8 lg:p-12 border border-line/60">
          <span className="cat block mb-3 md:mb-4">{CHUYENDE.main.label}</span>
          <h3 className="font-serif text-xl md:text-[30px] lg:text-[36px] leading-[1.3] font-bold">
            <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
              {CHUYENDE.main.title}
            </Link>
          </h3>
          <p className="text-[13px] text-[#888] mt-3 md:mt-4 pb-4 border-b border-line">
            {CHUYENDE.main.update}
          </p>

          <ul>
            {CHUYENDE.main.timeline.map((row) => (
              <li
                key={row.title}
                className="grid grid-cols-[52px_1fr] md:grid-cols-[64px_64px_1fr] gap-x-3 py-3.5 border-b border-line last:border-b-0 items-baseline"
              >
                <div className="md:contents flex flex-col text-xs text-[#666]">
                  <span className="md:text-sm md:text-[#111] font-medium md:font-normal">
                    {row.date}
                  </span>
                  <span className="md:text-sm md:text-[#111]">{row.time}</span>
                </div>
                <h4 className="font-serif text-[15px] leading-[1.45] font-bold">
                  <Link
                    to="#"
                    className="text-[#111] no-underline transition-colors hover:text-brand"
                  >
                    {row.title}
                  </Link>
                </h4>
              </li>
            ))}
          </ul>
        </article>

        <aside className="lg:col-span-5">
          <h3 className="font-serif text-[17px] font-normal italic text-[#555] pb-3 border-b border-[#333]">
            Chuyên đề khác
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-x-6 lg:block">
            {CHUYENDE.others.map((o) => (
              <div key={o.title} className="py-4 border-b border-line">
                <h4 className="font-serif text-lg lg:text-[20px] leading-[1.35] font-bold">
                  <Link
                    to="#"
                    className="text-[#111] no-underline transition-colors hover:text-brand"
                  >
                    {o.title}
                  </Link>
                </h4>
                <p className="text-[13px] text-[#333] mt-2 leading-[1.5]">{o.moi}</p>
                <p className="meta mt-1.5">{o.meta}</p>
              </div>
            ))}
          </div>

          <Link
            to="#"
            className="inline-block mt-4 font-serif text-sm font-bold text-[#111] no-underline transition-colors hover:text-brand"
          >
            Xem tất cả chuyên đề &#10230;
          </Link>
        </aside>
      </div>
    </section>
  );
}
