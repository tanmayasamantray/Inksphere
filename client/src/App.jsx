import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Articles from './pages/Articles';
import ArticleDetail from './pages/ArticleDetail';
import Profile from './pages/Profile';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import Verify2FA from './pages/auth/Verify2FA';

// Writer Pages
import WriteArticle from './pages/writer/WriteArticle';
import MyArticles from './pages/writer/MyArticles';
import EditArticle from './pages/writer/EditArticle';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageReports from './pages/admin/ManageReports';
import ModeratorRequests from './pages/admin/ModeratorRequests';

// Moderator Pages
import ModeratorDashboard from './pages/moderator/ModeratorDashboard';

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Toaster position="top-right" />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/article/:slug" element={<ArticleDetail />} />

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/verify-2fa" element={<Verify2FA />} />

          {/* Protected - Any authenticated user */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Writer Routes */}
          <Route
            path="/write"
            element={
              <ProtectedRoute roles={['reader', 'writer']}>
                <WriteArticle />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-articles"
            element={
              <ProtectedRoute roles={['reader', 'writer']}>
                <MyArticles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit/:id"
            element={
              <ProtectedRoute roles={['reader', 'writer', 'moderator', 'admin']}>
                <EditArticle />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute roles={['admin']}>
                <ManageReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/moderator-requests"
            element={
              <ProtectedRoute roles={['admin']}>
                <ModeratorRequests />
              </ProtectedRoute>
            }
          />

          {/* Moderator Routes */}
          <Route
            path="/moderator"
            element={
              <ProtectedRoute roles={['moderator']}>
                <ModeratorDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
