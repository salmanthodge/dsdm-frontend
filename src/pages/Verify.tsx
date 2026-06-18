import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, FileSignature, Upload, Search } from 'lucide-react';
import { api, apiError } from '../lib/api';
import { formatDate } from '../lib/utils';
import type { VerificationResult } from '../lib/types';

export default function Verify() {
  const { code: codeParam } = useParams();
  const [code, setCode] = useState(codeParam || '');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const verifyByCode = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/verify/code/${encodeURIComponent(value.trim())}`);
      setResult(data);
    } catch (err: any) {
      if (err.response?.data) setResult(err.response.data);
      else setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const verifyByFile = async (file: File) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const { data } = await api.post('/verify/file', form);
      setResult(data);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeParam) void verifyByCode(codeParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeParam]);

  return (
    <div className="min-h-full">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Link to="/" className="flex items-center gap-2 font-semibold text-slate-800">
          <FileSignature className="text-brand-600" /> DSDM
        </Link>
        <Link to="/login" className="text-sm font-medium text-brand-600">Sign in</Link>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900">Verify document authenticity</h1>
        <p className="mt-1 text-slate-600">
          Enter a verification ID (found in the document footer / QR code) or upload the signed PDF.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-semibold text-slate-800"><Search size={18} /> By verification ID</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void verifyByCode(code);
              }}
              className="mt-3 flex gap-2"
            >
              <input className="input" placeholder="DSDM-XXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="btn-primary" disabled={loading}>Verify</button>
            </form>
          </div>

          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-semibold text-slate-800"><Upload size={18} /> By file</h2>
            <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50">
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && verifyByFile(e.target.files[0])}
              />
              Choose a PDF to check
            </label>
          </div>
        </div>

        {loading && <p className="mt-6 text-slate-500">Checking…</p>}
        {error && <p className="mt-6 text-red-500">{error}</p>}

        {result && (
          <div className={`card mt-6 border-2 p-6 ${result.valid ? 'border-emerald-300' : 'border-red-300'}`}>
            <div className="flex items-center gap-3">
              {result.valid ? (
                <ShieldCheck className="text-emerald-600" size={32} />
              ) : (
                <ShieldAlert className="text-red-600" size={32} />
              )}
              <div>
                <p className={`text-lg font-bold ${result.valid ? 'text-emerald-700' : 'text-red-700'}`}>
                  {result.valid ? 'Authentic document' : 'Not verified'}
                </p>
                <p className="text-sm text-slate-600">{result.message}</p>
              </div>
            </div>

            {result.valid && (
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <Field label="Document">{result.document?.title}</Field>
                <Field label="Original filename">{result.document?.originalFilename}</Field>
                <Field label="Signed by">{result.signer?.name}</Field>
                <Field label="Signer email">{result.signer?.email}</Field>
                <Field label="Signed at">{formatDate(result.signedAt)}</Field>
                <Field label="Verification ID">{result.verificationId}</Field>
                <div className="sm:col-span-2">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">SHA-256 fingerprint</dt>
                  <dd className="mt-0.5 break-all font-mono text-xs text-slate-600">{result.documentHash}</dd>
                </div>
              </dl>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-slate-800">{children || '—'}</dd>
    </div>
  );
}
