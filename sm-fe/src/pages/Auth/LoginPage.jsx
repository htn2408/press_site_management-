import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import MaterialIcon from "../../components/common/MaterialIcon.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getDefaultRouteForRole } from "../../services/authService.js";

const DEMO_ACCOUNTS = [
  {
    label: "Phóng viên (Minh Quân)",
    email: "minhquan@baovanhoa.vn",
    roleHint: "Soạn & gửi bài",
  },
  {
    label: "BTV Văn hóa (Thu Hà)",
    email: "btv.vanhoa@baovanhoa.vn",
    roleHint: "Duyệt Văn hóa · Du lịch · Nghệ thuật",
  },
  {
    label: "BTV Chính trị (Hoàng Nam)",
    email: "btv.chinhtri@baovanhoa.vn",
    roleHint: "Duyệt Chính trị · Kinh tế · Báo chí",
  },
  {
    label: "Trưởng ban (Lan Anh)",
    email: "lananh@baovanhoa.vn",
    roleHint: "Toàn quyền & Phân bổ trang chủ",
  },
];

export default function LoginPage() {
  const { user, isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Đăng nhập — Hệ thống Tòa soạn Báo Văn Hóa";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  if (!isLoading && isAuthenticated) {
    const fallback = getDefaultRouteForRole(user?.role);
    const fromPath = location.state?.from?.pathname;
    const target =
      fromPath && fromPath !== "/login"
        ? fromPath
        : fallback;
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await login({ email: trimmedEmail, password });
      const defaultTarget = getDefaultRouteForRole(result?.user?.role);
      const fromPath = location.state?.from?.pathname;
      const canUseFrom =
        fromPath &&
        fromPath !== "/login" &&
        !(fromPath.startsWith("/admin") && result?.user?.role === "reporter");
      navigate(canUseFrom ? fromPath : defaultTarget, { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || "Email hoặc mật khẩu không đúng.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = (accountEmail) => {
    setEmail(accountEmail);
    setPassword("123456");
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-cms-bg text-cms-ink font-inter antialiased flex flex-col justify-between px-4 py-8 sm:px-6">
      <header className="w-full max-w-[1040px] mx-auto flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 no-underline rounded-md cms-focus">
          <span aria-hidden="true" className="w-[3px] h-5 rounded-sm bg-cms-accent shrink-0" />
          <span className="font-source-serif text-[18px] leading-none font-semibold text-cms-ink">
            Báo Văn Hóa
          </span>
          <span className="font-mono text-[11px] leading-none text-cms-muted px-1.5 py-0.5 rounded border border-cms-line bg-cms-surface">
            CMS
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] text-cms-ink-2 hover:text-cms-ink no-underline transition-colors duration-150"
        >
          <MaterialIcon name="arrow_back" className="text-[16px]" />
          <span>Về trang độc giả</span>
        </Link>
      </header>

      <main className="w-full max-w-[440px] mx-auto my-10">
        <div className="bg-cms-surface border border-cms-line rounded-xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(28,25,23,0.04)]">
          <div className="space-y-1.5 mb-6">
            <p className="text-[12px] font-medium text-cms-accent">Cổng tòa soạn điện tử</p>
            <h1 className="font-source-serif text-[26px] leading-[1.2] font-semibold text-cms-ink">
              Đăng nhập hệ thống
            </h1>
            <p className="text-[13px] text-cms-muted leading-5">
              Sử dụng tài khoản phóng viên, biên tập viên hoặc quản trị viên được cấp.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-cms-line border-l-2 border-l-cms-accent bg-cms-bg px-3.5 py-2.5 text-[13px] text-cms-ink flex items-start gap-2"
            >
              <MaterialIcon name="error_outline" className="text-[17px] text-cms-accent shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-[13px] font-medium text-cms-ink">
                Email công vụ
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ten@baovanhoa.vn"
                disabled={submitting}
                className="w-full h-10 px-3 rounded-lg bg-cms-bg border border-cms-line text-[14px] text-cms-ink placeholder:text-cms-muted focus:bg-cms-surface focus:border-cms-accent focus:ring-2 focus:ring-cms-accent/15 outline-none transition-[border-color,background-color,box-shadow] duration-150"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-[13px] font-medium text-cms-ink">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  disabled={submitting}
                  className="w-full h-10 pl-3 pr-10 rounded-lg bg-cms-bg border border-cms-line text-[14px] text-cms-ink placeholder:text-cms-muted focus:bg-cms-surface focus:border-cms-accent focus:ring-2 focus:ring-cms-accent/15 outline-none transition-[border-color,background-color,box-shadow] duration-150"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-cms-muted hover:text-cms-ink hover:bg-cms-raised transition-colors duration-150"
                >
                  <MaterialIcon
                    name={showPassword ? "visibility_off" : "visibility"}
                    className="text-[18px]"
                  />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 mt-2 rounded-lg bg-cms-accent hover:bg-cms-accent-hover disabled:opacity-60 text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 cms-btn cms-focus"
            >
              {submitting ? (
                <>
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
                  />
                  <span>Đang đăng nhập…</span>
                </>
              ) : (
                <span>Đăng nhập</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-cms-line space-y-2.5">
            <p className="text-[12px] text-cms-muted">
              Tài khoản kiểm thử nội bộ (mật khẩu chung <code className="font-mono text-cms-ink">123456</code>):
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleFillDemo(acc.email)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-cms-line bg-cms-bg hover:bg-cms-raised transition-colors duration-150 flex items-center justify-between gap-2 cms-focus"
                >
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-medium text-cms-ink truncate">
                      {acc.label}
                    </span>
                    <span className="block text-[11.5px] text-cms-muted truncate">
                      {acc.roleHint}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-cms-muted shrink-0">Chọn</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-[1040px] mx-auto text-center text-[12px] text-cms-muted">
        Tòa soạn Báo Văn Hóa · Hệ thống quản trị xuất bản nội bộ
      </footer>
    </div>
  );
}
