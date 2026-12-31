import { createAuthenticateMiddleware, authorizeRoles } from "./authMiddleware.js";

export const DEV_DEFAULT_REPORTER = {
  id: "usr_reporter_minhquan",
  role: "reporter",
};

export const ALLOWED_REPORTER_ROLES = new Set([
  "reporter",
  "editor",
  "managing_editor",
  "admin",
]);

const authenticateReporter = createAuthenticateMiddleware({
  fallbackUser: DEV_DEFAULT_REPORTER,
});
const authorizeReporter = authorizeRoles(...ALLOWED_REPORTER_ROLES);

export function reporterAuthMiddleware(req, res, next) {
  authenticateReporter(req, res, (err) => {
    if (err) return next(err);
    return authorizeReporter(req, res, next);
  });
}
