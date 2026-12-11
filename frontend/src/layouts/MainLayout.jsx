import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, History, FileText, Menu, X, Bell, MessageSquare } from 'lucide-react';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Scenarios', href: '/scenarios', icon: Users },
  { name: 'History', href: '/history', icon: History },
  { name: 'Reports', href: '/reports', icon: FileText }
];

export default function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navigation */}
      <header className="top-nav">
        <div className="nav-shell">
          {/* Logo */}
          <Link to="/" className="brand-mark" aria-label="CustomerX Home">
            <span className="brand-glyph"><MessageSquare className="w-5 h-5" /></span>
            <span className="brand-name">CustomerX</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center nav-links" aria-label="Main navigation">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="nav-actions">
            {/* Notification Bell */}
            <button className="nav-icon-btn" aria-label="Notifications">
              <Bell className="w-5 h-5" />
            </button>

            {/* User Avatar */}
            <div className="user-avatar" aria-label="User menu">
              CX
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="md:hidden mobile-menu-button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden mobile-menu open" id="mobile-menu">
            <div className="px-4 py-3 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`nav-link mobile ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon className="w-5 h-5" aria-hidden="true" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="app-main flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-shell">
          <p>CustomerX. Real conversations. Measurable experiences.</p>
        </div>
      </footer>
    </div>
  );
}