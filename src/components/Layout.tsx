import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FileSignature, LayoutDashboard, PenTool, ShieldCheck, LogOut, Users } from 'lucide-react';
import { useAuth } from '../store/auth';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItem = (to: string, label: string, Icon: typeof LayoutDashboard) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
          isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
        }`
      }
    >
      <Icon size={18} /> {label}
    </NavLink>
  );

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-slate-800">
            <FileSignature className="text-brand-600" /> DSDM
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItem('/dashboard', 'Documents', LayoutDashboard)}
            {navItem('/signatures', 'Signatures', PenTool)}
            <NavLink
              to="/verify"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <ShieldCheck size={18} /> Verify
            </NavLink>
            {user?.role === 'ADMIN' && navItem('/admin', 'Admin', Users)}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">{user?.name}</span>
            <button onClick={handleLogout} className="btn-secondary !px-3 !py-1.5" title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
        {/* mobile nav */}
        <nav className="flex items-center gap-1 overflow-x-auto px-4 pb-2 md:hidden">
          {navItem('/dashboard', 'Documents', LayoutDashboard)}
          {navItem('/signatures', 'Signatures', PenTool)}
          {navItem('/verify', 'Verify', ShieldCheck)}
          {user?.role === 'ADMIN' && navItem('/admin', 'Admin', Users)}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
