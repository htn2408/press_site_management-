import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import MaterialIcon from "../common/MaterialIcon.jsx";
import UserAvatar from "../common/UserAvatar.jsx";
import useAuth from "../../hooks/useAuth.js";
import { ADMIN_SIDEBAR_GROUPS } from "../../constants/adminData.js";

const DEFAULT_COUNTS = { pendingReview: 0, approved: 0, returned: 0, published: 0 };

export default function AdminLayout({
  activeNavId = "review",
  searchQuery = "",
  searchPlaceholder = "Tìm bài chờ duyệt, tác giả, chuyên mục",
  onSearchChange,
  sidebarCounts,
  children,
}) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchInputRef = useRef(null);
  const { user, logout, isAdminManager, isEditor } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const liveCounts = sidebarCounts ?? DEFAULT_COUNTS;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && sidebarOpen) {
        setSidebarOpen(false);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          requestAnimationFrame(() => {
            searchInputRef.current?.focus();
          });
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-cms-bg text-cms-ink font-inter text-[14px] leading-5 antialiased selection:bg-cms-accent/15 selection:text-cms-ink">
      <header className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14 bg-cms-surface border-b border-cms-line">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={sidebarOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
            className="lg:hidden w-9 h-9 -ml-1.5 rounded-lg flex items-center justify-center text-cms-ink-2 hover:text-cms-ink hover:bg-cms-raised transition-colors duration-150 cms-focus"
          >
            <MaterialIcon name={sidebarOpen ? "close" : "menu"} className="text-[18px]" />
          </button>

          <Link to="/admin" className="flex items-center gap-2.5 no-underline rounded-md cms-focus">
            <span aria-hidden="true" className="w-[3px] h-5 rounded-sm bg-cms-accent shrink-0" />
            <span className="font-source-serif text-[18px] leading-none font-semibold text-cms-ink">
              Ban biên tập
            </span>
            <span className="hidden sm:inline font-mono text-[11px] leading-none text-cms-muted px-1.5 py-0.5 rounded border border-cms-line bg-cms-bg">
              ADMIN
            </span>
          </Link>
        </div>

        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <MaterialIcon
              name="search"
              className="text-[18px] text-cms-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full h-9 pl-9 pr-10 bg-cms-bg border border-cms-line rounded-lg text-[13px] text-cms-ink placeholder:text-cms-muted focus:bg-cms-surface focus:border-cms-accent focus:ring-2 focus:ring-cms-accent/15 outline-none transition-[border-color,background-color,box-shadow] duration-150"
            />
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] leading-none text-cms-muted px-1.5 py-1 rounded border border-cms-line bg-cms-surface"
            >
              /
            </kbd>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdminManager && (
            <button
              type="button"
              onClick={() => navigate("/reporters")}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised text-cms-ink-2 hover:text-cms-ink text-[13px] transition-colors duration-150 cms-focus"
            >
              <MaterialIcon name="swap_horiz" className="text-[16px]" />
              <span>Trang phóng viên</span>
            </button>
          )}

          <div aria-hidden="true" className="h-5 w-px bg-cms-line hidden sm:block" />

          <div className="flex items-center gap-2.5 p-1 sm:pr-1">
            <UserAvatar name={user?.displayName} avatarUrl={user?.avatarUrl} size={32} />
            <div className="hidden sm:block text-left">
              <p className="text-[13px] font-medium text-cms-ink leading-tight">
                {user?.displayName || "Đang tải…"}
              </p>
              <p className="text-[12px] text-cms-muted leading-tight">{user?.roleLabel || ""}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            aria-label="Đăng xuất"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-cms-muted hover:text-cms-accent hover:bg-cms-raised transition-colors duration-150 cms-focus"
          >
            <MaterialIcon name="logout" className="text-[18px]" />
          </button>
        </div>
      </header>

      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 top-14 bg-cms-ink/25 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-14 left-0 bottom-0 w-60 bg-cms-sidebar border-r border-cms-line z-40 flex flex-col justify-between py-4 px-3 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-[0_8px_24px_rgba(28,25,23,0.12)]" : "-translate-x-full"
        }`}
      >
        <nav aria-label="Điều hướng ban biên tập" className="space-y-6">
          {ADMIN_SIDEBAR_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="px-3 mb-2 text-[12px] font-medium text-cms-muted">{group.label}</p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = item.id === activeNavId;
                  const countValue = item.countKey ? liveCounts[item.countKey] : null;
                  const inner = (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 flex items-center justify-center shrink-0">
                          <MaterialIcon
                            name={item.icon}
                            filled={isActive}
                            className={`text-[18px] ${
                              isActive ? "text-cms-accent" : "text-cms-muted"
                            }`}
                          />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {typeof countValue === "number" && (
                        <span
                          className={`font-mono text-[12px] tabular-nums shrink-0 ${
                            item.accentCount && countValue > 0
                              ? "text-cms-accent font-medium"
                              : "text-cms-muted font-normal"
                          }`}
                        >
                          {countValue}
                        </span>
                      )}
                    </>
                  );

                  const activeClasses = isActive
                    ? "bg-cms-surface text-cms-ink font-medium border border-cms-line shadow-[0_1px_2px_rgba(28,25,23,0.05)] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2.5px] before:rounded-r before:bg-cms-accent"
                    : "text-cms-ink-2 hover:bg-cms-raised/80 hover:text-cms-ink font-normal";

                  return (
                    <li key={item.id}>
                      {item.to ? (
                        <Link
                          to={item.to}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setSidebarOpen(false)}
                          className={`relative flex items-center justify-between h-9 px-3 rounded-lg no-underline transition-colors duration-150 cms-focus ${activeClasses}`}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <span
                          aria-disabled="true"
                          title="Chưa có trang riêng"
                          className="relative flex items-center justify-between h-9 px-3 rounded-lg text-cms-muted/70 cursor-default select-none"
                        >
                          {inner}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="pt-3 border-t border-cms-line space-y-2.5">
          {isEditor && user?.assignedCategories?.length > 0 && (
            <div className="px-3 py-2 rounded-lg bg-cms-bg border border-cms-line">
              <p className="text-[11px] font-medium text-cms-muted mb-1.5">
                Chuyên mục phụ trách
              </p>
              <div className="flex flex-wrap gap-1">
                {user.assignedCategories.map((cat) => (
                  <span
                    key={cat.id}
                    className="inline-block px-1.5 py-0.5 rounded bg-cms-surface border border-cms-line text-[11px] text-cms-ink-2"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 h-9 px-3 rounded-lg text-cms-ink-2 hover:bg-cms-raised/80 hover:text-cms-accent text-[14px] transition-colors duration-150 cms-focus"
          >
            <span className="w-5 flex items-center justify-center shrink-0">
              <MaterialIcon name="logout" className="text-[18px] text-cms-muted" />
            </span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <main className="pt-14 lg:pl-60 min-h-screen">{children}</main>
    </div>
  );
}
