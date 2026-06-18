import { Link } from 'react-router-dom';
import { FileSignature } from 'lucide-react';
import { ReactNode } from 'react';

// Centered card shell shared by all auth screens.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-full place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-lg font-semibold text-slate-800">
          <FileSignature className="text-brand-600" /> DSDM
        </Link>
        <div className="card p-7">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
