const SPRITE_MAP = {
  default: "/asset/icons.svg",
  bars: "/asset/icons3gach.svg",
};

export default function Icon({ icon, sprites = "default", size = 16, className = "" }) {
  const file = SPRITE_MAP[sprites] ?? SPRITE_MAP.default;
  return (
    <svg className={`icon ${className}`} width={size} height={size} aria-hidden="true">
      <use href={`${file}#${icon}`} />
    </svg>
  );
}
