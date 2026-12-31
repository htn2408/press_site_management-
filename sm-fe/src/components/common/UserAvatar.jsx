export default function UserAvatar({ name = "", avatarUrl = null, size = 32, className = "" }) {
  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Ảnh đại diện của ${name || "tài khoản"}`}
        className={`rounded-full object-cover border border-cms-line shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      title={name || undefined}
      className={`inline-flex items-center justify-center rounded-full border border-cms-line bg-cms-raised text-cms-ink font-medium shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {initial}
    </span>
  );
}
