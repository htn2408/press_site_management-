import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "../pages/Clients/HomePage.jsx";
import ChuyenMucPage from "../pages/Clients/ChuyenMucPage.jsx";
import LoginPage from "../pages/Auth/LoginPage.jsx";
import ReporterHomepage from "../pages/Reporters/Homepage.jsx";
import MyArticlesPage from "../pages/Reporters/MyArticlesPage.jsx";
import PendingReviewPage from "../pages/Reporters/PendingReviewPage.jsx";
import ArticleEditorPage from "../pages/Reporters/ArticleEditorPage.jsx";
import EditorBoardPage from "../pages/admin/EditorBoardPage.jsx";
import AdminEditRequestsPage from "../pages/admin/AdminEditRequestsPage.jsx";
import AdminArticlesStatusPage from "../pages/admin/AdminArticlesStatusPage.jsx";
import ProtectedRoute from "../components/common/ProtectedRoute.jsx";

const REPORTER_ROLES = ["reporter", "managing_editor", "admin"];
const ADMIN_ROLES = ["editor", "managing_editor", "admin"];

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/chuyen-muc/:slug" element={<ChuyenMucPage />} />

      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/reporters"
        element={
          <ProtectedRoute allowedRoles={REPORTER_ROLES}>
            <ReporterHomepage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reporters/articles"
        element={
          <ProtectedRoute allowedRoles={REPORTER_ROLES}>
            <MyArticlesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reporters/pending"
        element={
          <ProtectedRoute allowedRoles={REPORTER_ROLES}>
            <PendingReviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reporters/editor"
        element={
          <ProtectedRoute allowedRoles={REPORTER_ROLES}>
            <ArticleEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reporters/editor/:id"
        element={
          <ProtectedRoute allowedRoles={REPORTER_ROLES}>
            <ArticleEditorPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <EditorBoardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/edit-requests"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AdminEditRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/approved"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AdminArticlesStatusPage viewKey="approved" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/returned"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AdminArticlesStatusPage viewKey="returned" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/published"
        element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AdminArticlesStatusPage viewKey="published" />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
