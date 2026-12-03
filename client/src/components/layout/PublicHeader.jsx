import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import Button from '../ui/Button';

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <header className="border-b border-slate-100 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="TaskFlow home"><BrandLogo variant="light" /></Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Public navigation">
          <Link to="/" className="text-sm font-medium text-slate-600 hover:text-slate-950">Home</Link>
          <a href="/#features" className="text-sm font-medium text-slate-600 hover:text-slate-950">Features</a>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <Link to="/dashboard"><Button size="sm">Open dashboard</Button></Link>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost" size="sm">Login</Button></Link>
              <Link to="/register"><Button size="sm">Get started</Button></Link>
            </>
          )}
        </div>

        <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 px-4 py-3 md:hidden" aria-label="Mobile public navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link to="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Home</Link>
            <a href="/#features" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Features</a>
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setOpen(false)}><Button fullWidth size="sm">Open dashboard</Button></Link>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1"><Link to="/login" onClick={() => setOpen(false)}><Button variant="secondary" fullWidth size="sm">Login</Button></Link><Link to="/register" onClick={() => setOpen(false)}><Button fullWidth size="sm">Get started</Button></Link></div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
