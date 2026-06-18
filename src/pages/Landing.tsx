import { Link } from 'react-router-dom';
import { FileSignature, ShieldCheck, Upload, PenTool, Lock, Activity } from 'lucide-react';
import { useAuth } from '../store/auth';

export default function Landing() {
  const { user } = useAuth();

  const features = [
    { icon: Upload, title: 'Upload PDFs', desc: 'Securely upload documents up to 15MB with server-side validation.' },
    { icon: PenTool, title: 'Sign electronically', desc: 'Draw, type, or upload a signature and place it precisely on any page.' },
    { icon: ShieldCheck, title: 'Public verification', desc: 'Anyone can verify authenticity via a code, QR, or by re-uploading the file.' },
    { icon: Lock, title: 'Tamper-evident', desc: 'Every signed file is fingerprinted with SHA-256 to detect modification.' },
    { icon: Activity, title: 'Full audit trail', desc: 'Every meaningful action is logged for traceability and compliance.' },
    { icon: FileSignature, title: 'Reusable signatures', desc: 'Save signatures once and reuse them across documents.' },
  ];

  return (
    <div className="min-h-full">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <FileSignature className="text-brand-600" /> DSDM
        </div>
        <div className="flex items-center gap-3">
          <Link to="/verify" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Verify a document
          </Link>
          {user ? (
            <Link to="/dashboard" className="btn-primary">Go to dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 text-center">
        <span className="badge bg-brand-50 text-brand-700">Digital Signature & Document Management</span>
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Sign, manage and verify documents with confidence
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          A production-oriented platform to upload PDFs, sign them electronically, and let anyone
          verify their authenticity — backed by cryptographic hashing and a complete audit trail.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to={user ? '/dashboard' : '/register'} className="btn-primary px-6 py-3 text-base">
            {user ? 'Open dashboard' : 'Create free account'}
          </Link>
          <Link to="/verify" className="btn-secondary px-6 py-3 text-base">Verify a document</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card p-6">
            <f.icon className="text-brand-600" />
            <h3 className="mt-3 font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
