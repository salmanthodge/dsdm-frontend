import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Trash2, PenTool } from 'lucide-react';
import { api, apiError } from '../lib/api';
import { SignaturePad } from '../components/SignaturePad';
import { formatDate } from '../lib/utils';
import type { SavedSignature } from '../lib/types';

export default function Signatures() {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<string | null>(null);
  const [name, setName] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['signatures'],
    queryFn: async () => (await api.get('/signatures')).data.signatures as SavedSignature[],
  });

  const create = useMutation({
    mutationFn: () => api.post('/signatures', { dataUrl: draft, name, type: 'DRAWN' }),
    onSuccess: () => {
      toast.success('Signature saved');
      setDraft(null);
      setName('');
      qc.invalidateQueries({ queryKey: ['signatures'] });
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/signatures/${id}`),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['signatures'] });
    },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Reusable signatures</h1>
      <p className="text-sm text-slate-500">Create signatures once and reuse them when signing documents.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-800"><PenTool size={18} /> New signature</h2>
          <SignaturePad onChange={setDraft} />
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            <input className="input" placeholder="Signature name" value={name} onChange={(e) => setName(e.target.value)} />
            <button
              className="btn-primary whitespace-nowrap"
              disabled={!draft || !name.trim() || create.isPending}
              onClick={() => create.mutate()}
            >
              Save signature
            </button>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-semibold text-slate-800">Your signatures</h2>
          {isLoading ? (
            <p className="text-slate-400">Loading…</p>
          ) : !data?.length ? (
            <p className="text-sm text-slate-400">No saved signatures yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
                  <img src={s.dataUrl} alt={s.name} className="h-12 w-28 object-contain" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{s.name}</p>
                    <p className="text-xs text-slate-400">{formatDate(s.createdAt)}</p>
                  </div>
                  <button className="btn-danger !px-2 !py-1.5" onClick={() => remove.mutate(s.id)}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
