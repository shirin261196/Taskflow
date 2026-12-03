import { CheckSquare } from 'lucide-react';

/**
 * Shared TaskFlow brand mark used consistently across PublicHeader, Sidebar, and Auth pages.
 */
export default function BrandLogo({ variant = 'light' }) {
  const isDarkSurface = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
        <CheckSquare className="h-5 w-5" />
      </div>
      <span
        className={`text-lg font-bold tracking-tight ${
          isDarkSurface ? 'text-white' : 'text-slate-900'
        }`}
      >
        TaskFlow
      </span>
    </div>
  );
}
