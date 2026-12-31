import { Link } from "react-router-dom";
import {
  FOOTER_ORG,
  FOOTER_EDITORIAL,
  FOOTER_OFFICES,
  FOOTER_APP,
  FOOTER_SOCIAL,
  FOOTER_COPYRIGHT,
  FOOTER_HOTLINE,
  FOOTER_LEGAL,
} from "../../constants/footerData.js";

export default function Footer() {
  return (
    <footer className="mt-12 md:mt-16 border-t border-[#181716] bg-[#efeae1] text-[#4a4642] text-sm leading-[1.65]">
      <div className="wrap grid grid-cols-1 gap-4 py-8 md:gap-x-10 md:py-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_170px]">
        <div className="grid gap-3 content-start md:row-span-2">
          <Link to="/" className="justify-self-start">
            <img
              src={FOOTER_ORG.logo}
              width="146"
              height="49"
              alt="Báo Văn Hóa"
              className="h-9 md:h-12 w-auto"
              loading="lazy"
            />
          </Link>
          <p className="m-0">{FOOTER_ORG.agency}</p>
          <p className="m-0">{FOOTER_ORG.license}</p>
          <p className="m-0">
            Phó Tổng Biên tập: <strong className="text-[#181716]">{FOOTER_ORG.deputyEditors}</strong>
          </p>
        </div>

        <section className="grid gap-2 content-start md:row-span-2">
          <h2 className="m-0 text-sm font-bold text-[#181716]">{FOOTER_EDITORIAL.title}</h2>
          <address className="not-italic grid gap-2">
            <p className="m-0">{FOOTER_EDITORIAL.address}</p>
            <p className="m-0">
              ĐT:{" "}
              {FOOTER_EDITORIAL.phones.map((p, i) => (
                <span key={p.href}>
                  {i > 0 && " · "}
                  <a href={p.href} className="text-inherit hover:text-[#181716] hover:underline">
                    {p.text}
                  </a>
                </span>
              ))}
            </p>
            <p className="m-0">
              Email:{" "}
              <a
                href={FOOTER_EDITORIAL.email.href}
                className="text-inherit hover:text-[#181716] hover:underline"
              >
                {FOOTER_EDITORIAL.email.text}
              </a>
            </p>
            <p className="m-0">Liên hệ quảng cáo: {FOOTER_EDITORIAL.adsPhone}</p>
          </address>
        </section>

        <section className="grid gap-2 content-start md:row-span-2">
          <h2 className="m-0 text-sm font-bold text-[#181716]">{FOOTER_OFFICES.title}</h2>
          <ul className="m-0 p-0 list-none">
            {FOOTER_OFFICES.items.map((item) => (
              <li
                key={item.address}
                className="grid justify-items-start mt-2 pt-2 border-t border-[#ddd3c6] first:border-t-0 first:mt-0 first:pt-0"
              >
                {item.strong && (
                  <strong className="font-semibold text-[#181716]">{item.strong}</strong>
                )}
                <span>
                  {item.address}; {item.label}:{" "}
                  {item.phones.map((p, i) => (
                    <span key={p.href}>
                      {i > 0 && " - "}
                      <a href={p.href} className="text-inherit hover:text-[#181716] hover:underline">
                        {p.text}
                      </a>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="hidden md:grid gap-2 content-start">
          <h2 className="m-0 text-sm font-bold text-[#181716]">{FOOTER_APP.title}</h2>
          <img
            src={FOOTER_APP.qr}
            width="110"
            height="109"
            alt={FOOTER_APP.qrAlt}
            className="w-[110px] h-auto bg-white p-2"
            loading="lazy"
          />
        </div>

        <nav className="grid gap-2 content-start md:col-start-4" aria-label="Mạng xã hội">
          <h2 className="m-0 text-sm font-bold text-[#181716] md:hidden">Mạng xã hội</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 font-semibold text-[#181716] md:flex-col md:gap-y-1 md:font-normal md:text-[#4a4642]">
            {FOOTER_SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  className="text-inherit hover:text-[#181716] md:underline hover:underline"
                  {...(s.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-[#ddd3c6] py-4 text-xs md:text-[13px] text-[#6a6762]">
        <div className="wrap flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <p className="m-0">{FOOTER_COPYRIGHT}</p>
          <p className="m-0">
            Hotline:{" "}
            <a href={FOOTER_HOTLINE.href} className="text-inherit hover:text-[#181716] hover:underline">
              {FOOTER_HOTLINE.text}
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-[#ddd3c6] py-4 text-xs md:text-[13px] text-[#6a6762]">
        <div className="wrap">
          <p className="m-0">
            {FOOTER_LEGAL.map((item, i) => (
              <span key={item.label}>
                {i > 0 && " · "}
                <a href={item.href} className="text-inherit hover:text-[#181716] hover:underline">
                  {item.label}
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
