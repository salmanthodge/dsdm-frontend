import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Upload, FileText, Download, Trash2, PenLine, Eye, ShieldCheck } from 'lucide-react';
import { api, apiError } from '../lib/api';
import { formatBytes, formatDate, statusLabels, statusStyles } from '../lib/utils';
import type { DocumentItem, DocumentStatus } from '../lib/types';

const FILTERS: (DocumentStatus | 'ALL')[] = ['ALL', 'UPLOADED', 'IN_PROGRESS', 'SIGNED'];

export default function Dashboard() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['documents', filter],
    queryFn: async () => {
      const params = filter === 'ALL' ? {} : { status: filter };
      const { data } = await api.get('/documents', { params });
      return data as { items: DocumentItem[]; total: number };
    },
  });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      const { data } = await api.post('/documents', form);
      return data.document as DocumentItem;
    },
    onSuccess: (doc) => {
      toast.success('Uploaded');
      qc.invalidateQueries({ queryKey: ['documents'] });
      navigate(`/documents/${doc.id}`);
    },
    onError: (e) => toast.error(apiError(e, 'Upload failed')),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['documents'] });
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const download = async (doc: DocumentItem) => {
    try {
      const res = await api.get(`/documents/${doc.id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.title}-signed.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(apiError(e));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your documents</h1>
          <p className="text-sm text-slate-500">Upload, sign, and manage your PDFs.</p>
        </div>
        <button className="btn-primary" onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
          <Upload size={16} /> {upload.isPending ? 'Uploading…' : 'Upload PDF'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload.mutate(e.target.files[0])}
        />
      </div>

      <div className="mt-5 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              filter === f ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {f === 'ALL' ? 'All' : statusLabels[f]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="mt-10 text-slate-400">Loading documents…</p>
      ) : !data?.items.length ? (
        <EmptyState onUpload={() => fileRef.current?.click()} />
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((doc) => (
            <div key={doc.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between">
                <FileText className="text-brand-600" />
                <span className={`badge ${statusStyles[doc.status]}`}>{statusLabels[doc.status]}</span>
              </div>
              <h3 className="mt-3 truncate font-semibold text-slate-900" title={doc.title}>{doc.title}</h3>
              <p className="text-xs text-slate-400">
                {formatBytes(doc.sizeBytes)} · {formatDate(doc.updatedAt)}
              </p>
              {doc.verification && (
                <p className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
                  <ShieldCheck size={13} /> {doc.verification.verificationId}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {doc.status === 'SIGNED' ? (
                  <>
                    <button className="btn-secondary !py-1.5 text-xs" onClick={() => navigate(`/documents/${doc.id}`)}>
                      <Eye size={14} /> View
                    </button>
                    <button className="btn-primary !py-1.5 text-xs" onClick={() => download(doc)}>
                      <Download size={14} /> Download
                    </button>
                  </>
                ) : (
                  <button className="btn-primary !py-1.5 text-xs" onClick={() => navigate(`/documents/${doc.id}`)}>
                    <PenLine size={14} /> {doc.status === 'IN_PROGRESS' ? 'Continue' : 'Sign'}
                  </button>
                )}
                <button
                  className="btn-secondary !py-1.5 text-xs"
                  onClick={() => confirm('Delete this document?') && remove.mutate(doc.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="card mt-8 grid place-items-center p-12 text-center">
      <FileText className="text-slate-300" size={48} />
      <h3 className="mt-3 font-semibold text-slate-700">No documents yet</h3>
      <p className="mt-1 text-sm text-slate-500">Upload your first PDF to start signing.</p>
      <button className="btn-primary mt-4" onClick={onUpload}><Upload size={16} /> Upload PDF</button>
    </div>
  );
}
