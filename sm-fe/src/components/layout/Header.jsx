import { useRef } from "react";
import { Link } from "react-router-dom";
import { NAV_ITEMS, HEADER_LINKS, HEADER_DATE } from "../../constants/navData.js";
import useClickOutside from "../../hooks/useClickOutside.js";
import useMegaMenu from "../../hooks/useMegaMenu.js";
import Icon from "../common/Icon.jsx";

export default function Header() {
  const mega = useMegaMenu();
  const headerRef = useRef(null);

  useClickOutside([headerRef], mega.close, mega.open);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 md:-top-[95px] lg:-top-[132px] z-40 bg-paper border-b border-line md:border-b-0"
    >
      <div className="lg:hidden border-b border-line">
        <div className="wrap h-[34px] flex items-center justify-between text-xs text-[#444]">
          <time className="font-serif truncate">{HEADER_DATE}</time>
          <Link
            to="#"
            className="inline-flex items-center gap-1.5 shrink-0 text-[#444] no-underline transition-colors hover:text-brand"
          >
            <Icon icon="i-user" size={13} />
            <span>Đăng nhập</span>
          </Link>
        </div>
      </div>

      <div className="wrap h-[60px] lg:h-[132px] grid grid-cols-[44px_1fr_44px] lg:grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center">
          <button
            type="button"
            onClick={mega.toggle}
            aria-label="Mở rộng menu"
            aria-expanded={mega.open}
            className="menu-btn lg:hidden w-11 h-11 -ml-2 flex items-center justify-center bg-transparent border-0 text-[#111] cursor-pointer transition-colors hover:text-brand"
          >
            <Icon icon={mega.open ? "i-xmark" : "i-bars"} sprites="bars" size={20} />
          </button>
          <time className="hidden lg:block font-serif text-[14px] font-normal text-[#333]">
            {HEADER_DATE}
          </time>
        </div>

        <Link to="/" className="block justify-self-center">
          <img
            src="https://cdn.baovanhoa.vn/web/vendor/logo-full.v1.svg"
            width="255"
            height="86"
            alt="Báo Văn Hóa"
            fetchPriority="high"
            decoding="sync"
            className="block h-[34px] lg:h-[84px] w-auto"
          />
        </Link>

        <div className="justify-self-end flex flex-col items-end gap-2">
          <div className="flex items-center justify-end gap-[18px]">
            <Link
              to="#"
              aria-label="Tìm kiếm"
              className="w-11 h-11 -mr-2 lg:w-auto lg:h-auto lg:mr-0 inline-flex items-center justify-center gap-1.5 text-[#444] text-[13px] no-underline transition-colors hover:text-brand"
            >
              <Icon icon="i-magnifying-glass" size={18} />
              <span className="hidden lg:inline">Tìm kiếm</span>
            </Link>
            <Link
              to="#"
              className="hidden lg:inline-flex items-center gap-1.5 text-[#444] text-[13px] font-normal no-underline transition-colors hover:text-brand"
            >
              <Icon icon="i-user" size={14} />
              <span>Đăng nhập</span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center justify-end gap-[18px] text-[13px]">
            {HEADER_LINKS.map((label) => (
              <Link
                key={label}
                to="#"
                className="text-[#444] no-underline transition-colors hover:text-brand"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <nav
        aria-label="Chuyên mục"
        className="hidden md:block border-t border-b border-[#181716] bg-paper"
      >
        <div className="wrap flex items-center gap-2">
          <ul className="flex-1 min-w-0 flex items-center lg:justify-between gap-5 lg:gap-2 overflow-x-auto lg:overflow-visible no-scrollbar">
            <li className="relative shrink-0">
              <Link
                to="/"
                aria-label="Trang chủ"
                className="flex items-center h-[46px] lg:h-[52px] text-sm lg:text-[13px] xl:text-[13.5px] font-bold text-[#1a1a1a] whitespace-nowrap no-underline transition-colors hover:text-brand"
              >
                <Icon icon="i-solid-house" size={16} />
              </Link>
            </li>

            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="relative shrink-0 group/drop">
                <Link
                  to={`/chuyen-muc/${encodeURIComponent(item.label)}`}
                  className="flex items-center h-[46px] lg:h-[52px] text-sm lg:text-[13px] xl:text-[13.5px] font-bold text-[#1a1a1a] whitespace-nowrap no-underline transition-colors hover:text-brand"
                >
                  {item.label}
                </Link>
                <DropdownMenu items={item.children} />
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={mega.toggle}
            aria-label="Tất cả chuyên mục"
            aria-expanded={mega.open}
            className="hidden lg:flex items-center justify-center w-9 h-9 shrink-0 bg-transparent border-0 text-[#111] cursor-pointer transition-colors hover:text-brand"
          >
            <Icon icon={mega.open ? "i-xmark" : "i-bars"} sprites="bars" size={18} />
          </button>
        </div>
      </nav>

      {mega.open && (
        <div className="mega-menu absolute top-full left-0 w-full bg-[#fbfaf7] border-t-2 border-brand shadow-[0_12px_24px_rgba(0,0,0,0.12)] z-30">
          <ul className="wrap grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-7 lg:gap-x-10 py-6 md:py-7 max-h-[70vh] overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <h3 className="font-serif text-base font-bold pb-2 mb-2 border-b border-line">
                  <Link
                    to={`/chuyen-muc/${encodeURIComponent(item.label)}`}
                    onClick={mega.close}
                    className="text-[#111] no-underline transition-colors hover:text-brand"
                  >
                    {item.label}
                  </Link>
                </h3>
                <ul>
                  {item.children.map((child) => (
                    <li key={child}>
                      <Link
                        to="#"
                        onClick={mega.close}
                        className="block py-1.5 text-sm text-[#333] no-underline transition-colors hover:text-brand"
                      >
                        {child}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

function DropdownMenu({ items }) {
  return (
    <ul className="dropdown-menu hidden lg:group-hover/drop:block absolute top-full left-0 min-w-[220px] bg-white py-1.5 border-t-2 border-brand shadow-[0_6px_16px_rgba(0,0,0,0.12)] z-[100] before:content-[''] before:absolute before:-top-[6px] before:left-5 before:h-[9px] before:w-[9px] before:bg-brand before:rotate-45">
      {items.map((child) => (
        <li key={child} className="border-b border-[#f0f0f0] last:border-b-0">
          <Link
            to="#"
            className="block px-[18px] py-2.5 text-sm text-[#222] no-underline transition-colors hover:text-brand hover:bg-[#fafafa]"
          >
            {child}
          </Link>
        </li>
      ))}
    </ul>
  );
}
