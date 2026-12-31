import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import { VANMINHDOTHI } from "../../constants/homeData.js";

export default function VanMinhDoThiSection() {
  return (
    <section className="wrap section-gap">
      <SectionHeading id="h-vanminhdothi" className="section-heading--md">
        Văn minh đô thị
      </SectionHeading>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6 md:gap-6 lg:gap-8 mt-4">
        {VANMINHDOTHI.map((item, idx) => {
          const isLead = idx === 0;
          return (
            <article key={item.title} className={isLead ? "col-span-2 lg:col-span-1" : ""}>
              <Link
                to="#"
                className={`group text-[#111] no-underline ${
                  isLead
                    ? "grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-6 md:items-start lg:block"
                    : "block"
                }`}
              >
                <div className="overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full aspect-video object-cover object-top block transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <h3
                  className={`font-serif transition-colors group-hover:text-brand ${
                    isLead
                      ? "mt-2.5 md:mt-0 lg:mt-3 text-[20px] md:text-[22px] lg:text-[18px] font-bold lg:font-semibold leading-[1.22] lg:leading-[1.38]"
                      : "mt-2 text-[16px] md:text-[18px] font-semibold leading-[1.38]"
                  }`}
                >
                  {item.title}
                </h3>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
