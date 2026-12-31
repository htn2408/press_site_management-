import { Link } from "react-router-dom";
import { MediaBadge } from "../common/OverlayCard.jsx";
import Icon from "../common/Icon.jsx";
import { MULTIMEDIA } from "../../constants/homeData.js";

const SOCIAL_LINKS = [
  { icon: "i-brands-facebook-f", size: 14, label: "Facebook" },
  { icon: "i-brands-tiktok", size: 14, label: "TikTok" },
  { icon: "i-brands-youtube", size: 16, label: "YouTube" },
];

export default function MultimediaSection() {
  return (
    <section className="w-full pt-10 md:pt-12 pb-10 bg-dark text-white">
      <div className="wrap">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-y-4 gap-x-8 border-b border-darkline pb-4">
          <h2 className="section-heading mm-heading">
            <Link to="#">Multimedia</Link>
          </h2>

          <div className="flex items-center gap-2 lg:order-3">
            <span className="hidden lg:inline text-[12.5px] text-[#c9c4bc] mr-1">
              Theo dõi Báo Văn Hóa
            </span>
            {SOCIAL_LINKS.map((s) => (
              <Link
                key={s.label}
                to="#"
                aria-label={s.label}
                className="w-9 h-9 lg:w-[34px] lg:h-[34px] border border-[#5a544b] rounded-full flex items-center justify-center text-white transition-colors hover:bg-brand hover:border-brand"
              >
                <Icon icon={s.icon} size={s.size} />
              </Link>
            ))}
          </div>

          <nav
            className="w-full lg:w-auto lg:flex-1 lg:order-2 flex items-center gap-5 overflow-x-auto no-scrollbar"
            aria-label="Danh mục Multimedia"
          >
            {MULTIMEDIA.tabs.map((tab) => (
              <Link
                key={tab}
                to="#"
                className="shrink-0 text-sm lg:text-[13.5px] text-[#c9c4bc] no-underline transition-colors hover:text-white"
              >
                {tab}
              </Link>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-7 md:pt-8">
          <article className="lg:col-span-7">
            <Link to="#" className="group relative block overflow-hidden">
              <img
                src={MULTIMEDIA.feature.img}
                alt={MULTIMEDIA.feature.alt}
                className="w-full aspect-video object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <MediaBadge type={MULTIMEDIA.feature.badge} size={34} />
            </Link>
            <Link to="#" className="cat text-[#d8b4a0] block mt-4">
              {MULTIMEDIA.feature.cat}
            </Link>
            <h3 className="mt-2 font-serif text-xl md:text-2xl leading-[1.4] font-bold">
              <Link to="#" className="text-white no-underline transition-colors hover:text-brand">
                {MULTIMEDIA.feature.title}
              </Link>
            </h3>
          </article>

          <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 md:gap-6 lg:gap-0">
            {MULTIMEDIA.items.map((item) => (
              <article
                key={item.title}
                className="grid grid-cols-[112px_1fr] gap-4 py-4 border-t border-mmline first:pt-0 first:border-t-0 md:block md:py-0 md:border-t-0 lg:grid lg:grid-cols-[150px_1fr] lg:gap-4 lg:py-[18px] lg:border-t lg:border-mmline lg:first:pt-0 lg:first:border-t-0"
              >
                <Link to="#" className="relative block overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full aspect-[4/5] md:aspect-[4/3] object-cover block"
                  />
                  <MediaBadge type={item.badge} size={22} pos="left-1.5 bottom-1.5" />
                </Link>
                <div className="md:mt-3 lg:mt-0">
                  <Link to="#" className="cat text-[#d8b4a0]">
                    {item.cat}
                  </Link>
                  <h4 className="mt-1.5 font-serif text-[15px] md:text-base leading-[1.45] font-bold">
                    <Link
                      to="#"
                      className="text-white no-underline transition-colors hover:text-brand"
                    >
                      {item.title}
                    </Link>
                  </h4>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
