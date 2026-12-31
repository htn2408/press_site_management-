import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";

export function MediaBadge({ type = "play", size = 26, pos = "left-2 bottom-2" }) {
  const icon = type === "images" ? "i-solid-images" : "i-play";
  return (
    <span
      className={`absolute ${pos} rounded-full bg-black/65 text-white flex items-center justify-center pl-px`}
      style={{ width: size, height: size }}
    >
      <Icon icon={icon} size={Math.round(size * 0.55)} />
    </span>
  );
}

export default function OverlayCard({
  img,
  alt = "",
  ratio = "3/2",
  mediaClass = "",
  stackOnMobile = false,
  desktopFill = false,
  cat,
  title,
  titleClass = "font-serif text-sm leading-[1.4] font-bold",
  mobileTitleClass = "",
  catClass = "block text-[11px] font-bold tracking-[1px] uppercase text-white mb-1.5",
  padding = "px-3.5 pt-4 pb-4",
  overlayPadding = "md:px-4 md:pt-4 md:pb-4",
  titleMaxWidthClass = "",
  gradientClass = "overlay-grad",
  className = "",
}) {
  const fillMode = ratio === null && !stackOnMobile;
  const aspectStyle =
    !mediaClass && !fillMode && ratio ? { aspectRatio: ratio.replace("/", " / ") } : undefined;

  if (stackOnMobile) {
    return (
      <Link
        to="#"
        className={`group block md:relative md:overflow-hidden no-underline ${
          desktopFill ? "lg:h-full" : ""
        } ${className}`}
      >
        <div
          className={`relative overflow-hidden ${mediaClass} ${
            desktopFill ? "lg:h-full lg:aspect-auto" : ""
          }`}
          style={aspectStyle}
        >
          <img
            src={img}
            alt={alt}
            className={`w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03] ${
              desktopFill ? "lg:absolute lg:inset-0" : ""
            }`}
          />
          <span className={`hidden md:block absolute inset-0 ${gradientClass}`} />
        </div>

        <div className={`pt-2.5 md:absolute md:inset-x-0 md:bottom-0 md:z-[1] ${overlayPadding}`}>
          {cat && (
            <span className="cat block mb-1.5 md:text-white">{cat}</span>
          )}
          <h3
            className={`${titleClass} ${mobileTitleClass} text-[#111] md:text-white transition-colors group-hover:text-brand ${titleMaxWidthClass}`}
          >
            {title}
          </h3>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="#"
      className={`group relative block overflow-hidden no-underline ${
        fillMode ? "flex-1" : ""
      } ${className}`}
    >
      <img
        src={img}
        alt={alt}
        className={
          fillMode
            ? "absolute inset-0 w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
            : `w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.04] ${mediaClass}`
        }
        style={aspectStyle}
      />
      <span className={`absolute inset-0 ${gradientClass}`} />
      <div className={`absolute inset-x-0 bottom-0 ${padding}`}>
        {cat && <span className={catClass}>{cat}</span>}
        <h3
          className={`${titleClass} text-white transition-colors group-hover:text-brand ${titleMaxWidthClass}`}
        >
          {title}
        </h3>
      </div>
    </Link>
  );
}
