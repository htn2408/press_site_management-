import { createAuthenticateMiddleware, authorizeRoles } from "./authMiddleware.js";

export const DEV_DEFAULT_EDITOR = {
  id: "usr_editor_lananh",
  role: "managing_editor",
};

export const ALLOWED_EDITOR_ROLES = new Set(["editor", "managing_editor", "admin"]);

const authenticateEditor = createAuthenticateMiddleware({
  fallbackUser: DEV_DEFAULT_EDITOR,
});
const authorizeEditor = authorizeRoles(...ALLOWED_EDITOR_ROLES);

export function editorAuthMiddleware(req, res, next) {
  authenticateEditor(req, res, (err) => {
    if (err) return next(err);
    return authorizeEditor(req, res, next);
  });
}
