import { Link } from "react-router-dom";
import Icon from "../common/Icon.jsx";
import useHeroSlider from "../../hooks/useHeroSlider.js";
import { HERO_SLIDES } from "../../constants/homeData.js";

export default function HeroSlider({ sectionData }) {
  const mergedSlides = HERO_SLIDES.map((fallback, idx) => {
    const live = sectionData?.articles?.[idx]?.article;
    if (!live) return fallback;
    return {
      img: live.coverImageUrl || fallback.img,
      cat: (live.categoryName || fallback.cat).toUpperCase(),
      title: live.title || fallback.title,
    };
  });
  const slider = useHeroSlider(mergedSlides);
  const [leadSlide, ...otherSlides] = mergedSlides;

  return (
    <section className="w-full pt-4 md:pt-6 pb-8 md:pb-12">
      <div className="wrap md:hidden">
        <article className="pb-4">
          <Link to="#" className="block -mx-4 overflow-hidden bg-[#222]">
            <img
              src={leadSlide.img}
              alt={leadSlide.title}
              className="w-full aspect-[3/2] object-cover block"
            />
          </Link>
          <span className="cat block mt-3 mb-1.5">{leadSlide.cat}</span>
          <h2 className="font-serif text-[21px] leading-[1.35] font-bold">
            <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
              {leadSlide.title}
            </Link>
          </h2>
        </article>

        <div>
          {otherSlides.map((item) => (
            <article
              key={item.title}
              className="grid grid-cols-[112px_1fr] gap-4 py-4 border-t border-line items-start"
            >
              <Link to="#" className="block overflow-hidden bg-[#222]">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full aspect-[3/2] object-cover block"
                />
              </Link>
              <h3 className="font-serif text-[15px] leading-[1.4] font-bold">
                <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                  {item.title}
                </Link>
              </h3>
            </article>
          ))}
        </div>
      </div>

      <div className="hidden md:block bg-paper border-b border-[#e2dfd7] pb-6 lg:pb-8">
        <div className="wrap relative">
          <button
            type="button"
            onClick={slider.prev}
            aria-label="Tin trước"
            className="hidden lg:flex absolute top-[260px] -translate-y-1/2 left-8 min-[1360px]:-left-12 z-10 w-11 h-20 items-center justify-center bg-black/25 min-[1360px]:bg-transparent border-0 text-white min-[1360px]:text-[#222] cursor-pointer transition-colors hover:text-brand"
          >
            <Icon icon="i-chevron-left" size={22} />
          </button>

          <button
            type="button"
            onClick={slider.next}
            aria-label="Tin tiếp theo"
            className="hidden lg:flex absolute top-[260px] -translate-y-1/2 right-8 min-[1360px]:-right-12 z-10 w-11 h-20 items-center justify-center bg-black/25 min-[1360px]:bg-transparent border-0 text-white min-[1360px]:text-[#222] cursor-pointer transition-colors hover:text-brand"
          >
            <Icon icon="i-chevron-right" size={22} />
          </button>

          <div className="relative aspect-video lg:aspect-auto lg:h-[520px] overflow-hidden bg-[#222]">
            <img
              src={slider.slide.img}
              alt={slider.slide.title}
              className="w-full h-full object-cover block"
            />

            <button
              type="button"
              onClick={slider.toggleAutoplay}
              aria-label="Phát hoặc tạm dừng trình chiếu"
              aria-pressed={slider.playing}
              className="hidden lg:flex absolute top-[18px] right-[18px] z-[3] w-[42px] h-[42px] rounded-full border border-black/10 bg-white/[0.92] text-[#111] items-center justify-center pl-0.5 cursor-pointer transition-[background-color,transform] duration-200 hover:bg-white hover:scale-[1.04]"
            >
              <Icon icon={slider.playing ? "i-pause" : "i-play"} size={14} />
            </button>

            <div className="hidden lg:flex absolute inset-0 flex-col justify-end px-16 pt-8 pb-6 text-white bg-[linear-gradient(to_top,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.3)_45%,transparent_100%)]">
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.6px] uppercase mb-2.5 before:content-[''] before:inline-block before:w-[7px] before:h-[7px] before:bg-brand">
                {slider.slide.cat}
              </span>
              <h2 className="font-serif text-[32px] leading-[1.3] font-bold max-w-[85%] mb-5">
                <Link to="#" className="text-white no-underline hover:underline">
                  {slider.slide.title}
                </Link>
              </h2>

              <div className="flex justify-center gap-2">
                {mergedSlides.map((s, i) => (
                  <button
                    key={`${s.title}-${i}`}
                    type="button"
                    aria-label={`Chuyển tới tin ${i + 1}`}
                    onClick={() => slider.goTo(i)}
                    className={`w-7 h-1 p-0 border-0 cursor-pointer transition-colors ${
                      i === slider.current ? "bg-white" : "bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:hidden pt-4 pb-3">
            <span className="cat block mb-2">{slider.slide.cat}</span>
            <h2 className="font-serif text-[26px] leading-[1.35] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {slider.slide.title}
              </Link>
            </h2>

            <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-line">
              <button
                type="button"
                onClick={slider.prev}
                aria-label="Tin trước"
                className="w-9 h-9 flex items-center justify-center border border-line bg-transparent text-[#222] cursor-pointer transition-colors hover:text-brand hover:border-brand"
              >
                <Icon icon="i-chevron-left" size={14} />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {mergedSlides.map((s, i) => (
                    <button
                      key={`${s.title}-${i}`}
                      type="button"
                      aria-label={`Chuyển tới tin ${i + 1}`}
                      onClick={() => slider.goTo(i)}
                      className={`w-6 h-1 p-0 border-0 cursor-pointer transition-colors ${
                        i === slider.current ? "bg-brand" : "bg-[#ccc]"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={slider.toggleAutoplay}
                  aria-label="Phát hoặc tạm dừng trình chiếu"
                  aria-pressed={slider.playing}
                  className="w-8 h-8 rounded-full border border-line bg-white text-[#111] flex items-center justify-center cursor-pointer transition-colors hover:text-brand"
                >
                  <Icon icon={slider.playing ? "i-pause" : "i-play"} size={12} />
                </button>
              </div>

              <button
                type="button"
                onClick={slider.next}
                aria-label="Tin tiếp theo"
                className="w-9 h-9 flex items-center justify-center border border-line bg-transparent text-[#222] cursor-pointer transition-colors hover:text-brand hover:border-brand"
              >
                <Icon icon="i-chevron-right" size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 border-t border-[#dcd9d0] py-4 lg:mx-8 lg:px-2 lg:bg-white lg:border-t-0 lg:rounded-b-2xl lg:shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            {mergedSlides.map((s, i) => (
              <article
                key={`${s.title}-${i}`}
                className={`px-3 lg:px-5 first:pl-0 lg:first:pl-4 border-r last:border-r-0 border-[#dcd9d0] ${
                  i === slider.current ? "active" : ""
                }`}
              >
                <Link
                  to="#"
                  onClick={(e) => {
                    e.preventDefault();
                    slider.goTo(i);
                  }}
                  className={`block text-[13px] lg:text-sm leading-[1.45] no-underline transition-colors ${
                    i === slider.current
                      ? "font-bold text-[#111]"
                      : "font-semibold text-[#555] hover:text-[#111] hover:font-bold"
                  }`}
                >
                  {s.title}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
