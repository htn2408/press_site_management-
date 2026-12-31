import { Link } from "react-router-dom";
import SectionHeading from "../common/SectionHeading.jsx";
import Icon from "../common/Icon.jsx";
import { BAOIN, PODCAST } from "../../constants/homeData.js";

export default function PrintPodcastSection() {
  return (
    <div className="bg-band py-8 md:py-16 section-gap">
      <section className="wrap grid grid-cols-1 gap-y-10 md:gap-y-12 lg:grid-cols-2 lg:gap-x-16">
        <div>
          <SectionHeading id="h-baoin">Báo in</SectionHeading>

          <div className="grid grid-cols-[120px_1fr] md:grid-cols-[230px_1fr] gap-4 md:gap-8 mt-6 items-stretch">
            <Link to="#" className="block">
              <img
                src={BAOIN.cover.img}
                alt={BAOIN.cover.alt}
                className="w-full aspect-[7/10] object-cover block shadow-sm"
              />
            </Link>

            <div className="flex flex-col min-w-0">
              <h3 className="font-serif text-lg md:text-[22px] leading-[1.35] font-bold">
                {BAOIN.issue}
              </h3>
              <p className="text-[13px] text-[#888] mt-1.5 md:mt-2">{BAOIN.date}</p>

              <Link
                to="#"
                className="block w-full bg-[#181716] text-[#f7f5f0] text-sm font-bold text-center py-3 mt-4 no-underline transition-colors hover:bg-brand"
              >
                Đọc báo in
              </Link>

              <div className="flex gap-2 mt-4 md:mt-auto pt-2 md:pt-6">
                {[
                  { icon: "i-chevron-left", label: "Số trước" },
                  { icon: "i-chevron-right", label: "Số sau" },
                ].map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    aria-label={a.label}
                    className="w-10 h-10 md:w-11 md:h-11 border border-line bg-transparent text-[#333] flex items-center justify-center cursor-pointer transition-colors hover:bg-brand hover:border-brand hover:text-white"
                  >
                    <Icon icon={a.icon} size={14} />
                  </button>
                ))}
              </div>

              <Link
                to="#"
                className="block w-full mt-4 border border-[#333] text-center text-xs md:text-sm font-bold text-[#111] py-2.5 md:py-3 px-2 no-underline transition-colors hover:bg-[#181716] hover:text-[#f7f5f0]"
              >
                Xem kho lưu trữ
              </Link>
            </div>
          </div>
        </div>

        <div>
          <SectionHeading id="h-podcast">Podcast</SectionHeading>

          <ul className="mt-2">
            {PODCAST.map((title) => (
              <li
                key={title}
                className="grid grid-cols-[40px_1fr] gap-4 items-center py-4 md:py-5 border-b border-line last:border-b-0"
              >
                <button
                  type="button"
                  aria-label="Phát"
                  className="w-10 h-10 border border-[#333] rounded-full bg-transparent text-[#111] flex items-center justify-center cursor-pointer transition-colors hover:bg-brand hover:border-brand hover:text-white"
                >
                  <Icon icon="i-play" size={13} />
                </button>
                <h3 className="font-serif text-[15px] md:text-base leading-[1.45] font-bold">
                  <Link
                    to="#"
                    className="text-[#111] no-underline transition-colors hover:text-brand"
                  >
                    {title}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
