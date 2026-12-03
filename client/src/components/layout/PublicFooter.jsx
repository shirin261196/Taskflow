import { Link } from 'react-router-dom';
import BrandLogo from '../ui/BrandLogo';

export default function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link to="/" aria-label="TaskFlow home"><BrandLogo variant="light" /></Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">Organize projects, track tasks and keep work moving in one focused workspace.</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Product</h2>
            <div className="mt-3 flex flex-col gap-2 text-sm"><Link to="/" className="text-slate-500 hover:text-slate-900">Home</Link><a href="/#features" className="text-slate-500 hover:text-slate-900">Features</a></div>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Account</h2>
            <div className="mt-3 flex flex-col gap-2 text-sm"><Link to="/login" className="text-slate-500 hover:text-slate-900">Login</Link><Link to="/register" className="text-slate-500 hover:text-slate-900">Register</Link></div>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-6 text-sm text-slate-500">© {new Date().getFullYear()} TaskFlow. All rights reserved.</div>
      </div>
    </footer>
  );
}
