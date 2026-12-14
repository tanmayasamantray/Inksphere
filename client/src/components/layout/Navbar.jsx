import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiMenu, HiX } from 'react-icons/hi';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-dark-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <img src="/brand_name.png" alt="Inksphere" className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-dark-600 hover:text-primary-600 transition-colors">
              Home
            </Link>
            <Link to="/articles" className="text-dark-600 hover:text-primary-600 transition-colors">
              Articles
            </Link>

            {user ? (
              <>
                {(user.role === 'writer' || user.role === 'reader') && (
                  <Link to="/write" className="text-dark-600 hover:text-primary-600 transition-colors">
                    Write
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-dark-600 hover:text-primary-600 transition-colors">
                    Admin
                  </Link>
                )}
                {user.role === 'moderator' && (
                  <Link to="/moderator" className="text-dark-600 hover:text-primary-600 transition-colors">
                    Dashboard
                  </Link>
                )}
                <Link to="/profile" className="text-dark-600 hover:text-primary-600 transition-colors">
                  Profile
                </Link>
                <button onClick={logout} className="btn-secondary text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-dark-700"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link to="/" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <Link to="/articles" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
              Articles
            </Link>
            {user ? (
              <>
                {(user.role === 'writer' || user.role === 'reader') && (
                  <Link to="/write" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
                    Write
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
                    Admin
                  </Link>
                )}
                {user.role === 'moderator' && (
                  <Link to="/moderator" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Link>
                )}
                <Link to="/profile" className="block py-2 text-dark-600" onClick={() => setMobileOpen(false)}>
                  Profile
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="btn-secondary text-sm w-full">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" className="btn-secondary text-sm flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
