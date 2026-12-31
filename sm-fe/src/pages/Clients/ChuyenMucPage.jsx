import { Link } from "react-router-dom";
import Header from "../../components/layout/Header.jsx";
import Footer from "../../components/layout/Footer.jsx";
import SectionHeading from "../../components/common/SectionHeading.jsx";
import DocNhieu from "../../components/common/DocNhieu.jsx";
import { CHUYEN_MUC_PAGE } from "../../constants/chuyenMucData.js";

export default function ChuyenMucPage() {
  const data = CHUYEN_MUC_PAGE;

  return (
    <>
      <a href="#main" className="skip-link">
        Bỏ qua, đến nội dung chính
      </a>
      <Header />
      <main id="main">
        <section className="wrap mt-6">
          <nav className="text-[13px] text-[#888]" aria-label="Breadcrumb">
            <Link to="/" className="text-[#888] no-underline transition-colors hover:text-brand">
              Trang chủ
            </Link>
            <span className="mx-1.5">/</span>
            <span>{data.breadcrumb}</span>
          </nav>

          <h1 className="relative mt-4 pb-3.5 border-b border-[#333] font-serif font-black uppercase text-[#111] text-3xl md:text-[44px] before:content-[''] before:absolute before:left-0 before:-bottom-0.5 before:h-[3px] before:w-[75px] before:bg-brand after:content-[''] after:absolute after:left-[71px] after:-bottom-[5px] after:h-[9px] after:w-[9px] after:bg-brand after:rotate-45">
            {data.title}
          </h1>

          <nav className="flex flex-wrap items-center gap-4 md:gap-7 mt-4" aria-label="Lọc chuyên mục">
            {data.tabs.map((tab, i) => (
              <Link
                key={tab}
                to="#"
                className={`text-[15px] pb-2 no-underline ${
                  i === 0
                    ? "font-bold text-brand border-b-2 border-brand"
                    : "text-[#333] border-b-2 border-transparent transition-colors hover:text-brand"
                }`}
              >
                {tab}
              </Link>
            ))}
          </nav>
        </section>

        <section className="wrap grid lg:grid-cols-[1.9fr_1fr] gap-8 md:gap-10 mt-8 items-start">
          <article>
            <Link to="#" className="group block overflow-hidden">
              <img
                src={data.lead.img}
                alt={data.lead.alt}
                className="w-full aspect-[3/2] object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
            <h2 className="mt-4 font-serif text-2xl md:text-[28px] leading-[1.35] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {data.lead.title}
              </Link>
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-[#555]">{data.lead.sapo}</p>
          </article>

          <div className="flex flex-col gap-5">
            {data.side.map((card) =>
              card.img ? (
                <article key={card.title}>
                  <Link to="#" className="block overflow-hidden">
                    <img src={card.img} alt={card.alt} className="w-full aspect-[3/2] object-cover block" />
                  </Link>
                  <h3 className="mt-2.5 font-serif text-lg leading-[1.4] font-bold">
                    <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                      {card.title}
                    </Link>
                  </h3>
                </article>
              ) : (
                <article key={card.title} className="pt-3.5 border-t border-line">
                  <h3 className="font-serif text-lg leading-[1.4] font-bold">
                    <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                      {card.title}
                    </Link>
                  </h3>
                </article>
              )
            )}
          </div>
        </section>

        <div className="wrap grid lg:grid-cols-[1.9fr_1fr] gap-8 md:gap-10 mt-12 mb-12 items-start">
          <section>
            <ul>
              {data.stream.map((card) =>
                card.img ? (
                  <li key={card.title} className="grid sm:grid-cols-[261px_1fr] gap-6 py-5 border-b border-line first:pt-0">
                    <Link to="#" className="block overflow-hidden">
                      <img
                        src={card.img}
                        alt={card.alt}
                        className="w-full aspect-[3/2] object-cover block"
                      />
                    </Link>
                    <div className="flex flex-col justify-center gap-2.5">
                      <h3 className="font-serif text-xl leading-[1.4] font-bold">
                        <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                          {card.title}
                        </Link>
                      </h3>
                      <span className="meta">{card.meta}</span>
                    </div>
                  </li>
                ) : (
                  <li key={card.title} className="py-5 border-b border-line">
                    <div className="flex flex-col justify-center gap-2.5">
                      <h3 className="font-serif text-xl leading-[1.4] font-bold">
                        <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                          {card.title}
                        </Link>
                      </h3>
                      <span className="meta">{card.meta}</span>
                    </div>
                  </li>
                )
              )}
            </ul>

            <nav className="flex gap-3 mt-6" aria-label="Phân trang">
              <Link
                to="#"
                className="bg-brand border border-brand text-white font-bold text-sm px-[18px] py-2.5 no-underline"
              >
                Trang 1
              </Link>
              {["Trang 2", "Trang sau"].map((label) => (
                <Link
                  key={label}
                  to="#"
                  className="border border-line text-[#333] text-sm px-[18px] py-2.5 no-underline transition-colors hover:text-brand hover:border-brand"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </section>

          <aside>
            <SectionHeading>Đọc nhiều</SectionHeading>
            <DocNhieu items={data.docnhieu} className="mt-4" />
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
