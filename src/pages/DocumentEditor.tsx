import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, Download, ShieldCheck, Trash2, Save } from 'lucide-react';
import { api, apiError } from '../lib/api';
import { PdfViewer } from '../components/PdfViewer';
import { SignaturePad } from '../components/SignaturePad';
import { formatDate } from '../lib/utils';
import type { DocumentItem, Placement, SavedSignature } from '../lib/types';

// Load image to read its natural aspect ratio (so placements keep proportions).
function imageAspect(dataUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width / img.height || 2.5);
    img.onerror = () => resolve(2.5);
    img.src = dataUrl;
  });
}

export default function DocumentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [activeSignature, setActiveSignature] = useState<string | null>(null);
  const [placements, setPlacements] = useState<(Placement & { uid: string })[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: doc, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: async () => {
      const { data } = await api.get(`/documents/${id}`);
      return data.document as DocumentItem;
    },
  });

  const { data: saved } = useQuery({
    queryKey: ['signatures'],
    queryFn: async () => (await api.get('/signatures')).data.signatures as SavedSignature[],
  });

  const isSigned = doc?.status === 'SIGNED';

  // Load the correct PDF bytes (signed if completed, else the original) via axios so
  // the auth cookie + refresh interceptor apply.
  useEffect(() => {
    if (!doc) return;
    const variant = doc.status === 'SIGNED' ? 'signed' : 'original';
    api
      .get(`/documents/${doc.id}/file/${variant}`, { responseType: 'arraybuffer' })
      .then((res) => setPdfBytes(new Uint8Array(res.data)))
      .catch((e) => toast.error(apiError(e, 'Could not load PDF')));
  }, [doc]);

  const fileForViewer = useMemo(
    () => (pdfBytes ? { data: pdfBytes } : null),
    [pdfBytes]
  );

  const handlePageClick = async (page: number, rel: { x: number; y: number }) => {
    if (isSigned || !activeSignature) return;
    const aspect = await imageAspect(activeSignature);
    const width = 0.24; // fraction of page width
    // height fraction derived from aspect ratio assuming square-ish page (good default)
    const height = (width * 0.75) / aspect + 0.04;
    const uid = `${page}-${rel.x.toFixed(3)}-${placements.length}-${Math.round(rel.y * 1000)}`;
    setPlacements((p) => [
      ...p,
      {
        uid,
        page,
        x: Math.min(Math.max(rel.x - width / 2, 0), 1 - width),
        y: Math.min(Math.max(rel.y - height / 2, 0), 1 - height),
        width,
        height,
        imageDataUrl: activeSignature,
      },
    ]);
    setSelected(uid);
  };

  const updatePlacement = (uid: string, patch: Partial<Placement>) =>
    setPlacements((p) => p.map((pl) => (pl.uid === uid ? { ...pl, ...patch } : pl)));

  const removePlacement = (uid: string) => setPlacements((p) => p.filter((pl) => pl.uid !== uid));

  const payload = () => ({ placements: placements.map(({ uid, ...rest }) => rest) });

  const saveDraft = async () => {
    if (!placements.length) return toast.error('Place at least one signature first');
    setSaving(true);
    try {
      await api.put(`/documents/${id}/placements`, payload());
      toast.success('Progress saved');
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setSaving(false);
    }
  };

  const finish = async () => {
    if (!placements.length) return toast.error('Place at least one signature first');
    setSaving(true);
    try {
      await api.post(`/documents/${id}/sign`, payload());
      toast.success('Document signed');
      navigate('/dashboard');
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setSaving(false);
    }
  };

  const downloadSigned = async () => {
    const res = await api.get(`/documents/${id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc?.title}-signed.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading || !doc) return <p className="text-slate-400">Loading document…</p>;

  return (
    <div>
      <button onClick={() => navigate('/dashboard')} className="mb-4 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={16} /> Back to documents
      </button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* PDF canvas */}
        <div className="card overflow-auto bg-slate-100 p-4">
          <PdfViewer
            file={fileForViewer}
            onPageClick={handlePageClick}
            renderPageOverlay={(pageNumber) => (
              <>
                {placements
                  .filter((pl) => pl.page === pageNumber)
                  .map((pl) => (
                    <PlacedSignatureBox
                      key={pl.uid}
                      placement={pl}
                      selected={selected === pl.uid}
                      readOnly={isSigned}
                      onSelect={() => setSelected(pl.uid)}
                      onMove={(x, y) => updatePlacement(pl.uid, { x, y })}
                      onRemove={() => removePlacement(pl.uid)}
                    />
                  ))}
              </>
            )}
          />
        </div>

        {/* Side panel */}
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-slate-900">{doc.title}</h2>
            <p className="mt-1 text-xs text-slate-400">Updated {formatDate(doc.updatedAt)}</p>

            {isSigned ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                  <ShieldCheck size={18} /> Signed & verifiable
                </div>
                {doc.verification && (
                  <p className="text-xs text-slate-500">
                    Verification ID:{' '}
                    <span className="font-mono text-slate-700">{doc.verification.verificationId}</span>
                  </p>
                )}
                <button className="btn-primary w-full" onClick={downloadSigned}>
                  <Download size={16} /> Download signed PDF
                </button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Create a signature below, then click on the document to place it. Drag to reposition.
              </p>
            )}
          </div>

          {!isSigned && (
            <>
              <div className="card p-5">
                <h3 className="mb-3 font-semibold text-slate-800">Create signature</h3>
                <SignaturePad
                  onChange={setActiveSignature}
                  onSave={async (dataUrl, name) => {
                    try {
                      await api.post('/signatures', { dataUrl, name, type: 'DRAWN' });
                      toast.success('Signature saved');
                    } catch (e) {
                      toast.error(apiError(e));
                    }
                  }}
                />
                {activeSignature && (
                  <p className="mt-3 rounded-lg bg-brand-50 p-2 text-center text-xs text-brand-700">
                    ✓ Signature ready — click on the document to place it
                  </p>
                )}
              </div>

              {!!saved?.length && (
                <div className="card p-5">
                  <h3 className="mb-3 font-semibold text-slate-800">Saved signatures</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {saved.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setActiveSignature(s.dataUrl);
                          toast.success(`"${s.name}" ready to place`);
                        }}
                        className="rounded-lg border border-slate-200 p-2 hover:border-brand-400"
                      >
                        <img src={s.dataUrl} alt={s.name} className="h-10 w-full object-contain" />
                        <span className="mt-1 block truncate text-xs text-slate-500">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="card flex gap-2 p-4">
                <button className="btn-secondary flex-1" onClick={saveDraft} disabled={saving}>
                  <Save size={16} /> Save draft
                </button>
                <button className="btn-primary flex-1" onClick={finish} disabled={saving}>
                  <Check size={16} /> {saving ? 'Signing…' : 'Finish signing'}
                </button>
              </div>

              {!!placements.length && (
                <div className="card p-4 text-sm text-slate-500">
                  {placements.length} signature{placements.length > 1 ? 's' : ''} placed.{' '}
                  {selected && (
                    <button className="text-red-500" onClick={() => selected && removePlacement(selected)}>
                      <Trash2 size={13} className="inline" /> Remove selected
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

// Absolutely-positioned, draggable signature box rendered over a PDF page.
function PlacedSignatureBox({
  placement,
  selected,
  readOnly,
  onSelect,
  onMove,
  onRemove,
}: {
  placement: Placement;
  selected: boolean;
  readOnly: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onRemove: () => void;
}) {
  const onPointerDown = (e: React.PointerEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    onSelect();
    const parent = (e.currentTarget as HTMLElement).offsetParent as HTMLElement;
    const rect = parent.getBoundingClientRect();
    // Offset (normalised) between the grab point and the box's top-left corner.
    const grabX = (e.clientX - rect.left) / rect.width - placement.x;
    const grabY = (e.clientY - rect.top) / rect.height - placement.y;

    const move = (ev: PointerEvent) => {
      const x = Math.min(Math.max((ev.clientX - rect.left) / rect.width - grabX, 0), 1 - placement.width);
      const y = Math.min(Math.max((ev.clientY - rect.top) / rect.height - grabY, 0), 1 - placement.height);
      onMove(x, y);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <div
      onPointerDown={onPointerDown}
      className={`absolute cursor-move select-none ${selected ? 'ring-2 ring-brand-500' : 'ring-1 ring-brand-300/60'}`}
      style={{
        left: `${placement.x * 100}%`,
        top: `${placement.y * 100}%`,
        width: `${placement.width * 100}%`,
        height: `${placement.height * 100}%`,
      }}
    >
      <img src={placement.imageDataUrl} alt="signature" className="h-full w-full object-contain" draggable={false} />
      {!readOnly && selected && (
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onRemove}
          className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-white"
        >
          ×
        </button>
      )}
    </div>
  );
}
