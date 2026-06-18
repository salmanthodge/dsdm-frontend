import { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Pen, Type, Upload, Trash2 } from 'lucide-react';

type Mode = 'draw' | 'type' | 'upload';

// Produces a transparent-background PNG data URL via one of three modes.
export function SignaturePad({
  onChange,
  onSave,
}: {
  onChange: (dataUrl: string | null) => void;
  onSave?: (dataUrl: string, name: string) => void;
}) {
  const [mode, setMode] = useState<Mode>('draw');
  const [typed, setTyped] = useState('');
  const padRef = useRef<SignatureCanvas | null>(null);

  const emitFromCanvas = () => {
    if (padRef.current && !padRef.current.isEmpty()) {
      onChange(padRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    padRef.current?.clear();
    onChange(null);
  };

  const renderTyped = (text: string) => {
    setTyped(text);
    if (!text.trim()) return onChange(null);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 200;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f172a';
    ctx.font = "64px 'Segoe Script', 'Brush Script MT', cursive";
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 20, 110);
    onChange(canvas.toDataURL('image/png'));
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  const tab = (m: Mode, label: string, Icon: typeof Pen) => (
    <button
      type="button"
      onClick={() => {
        setMode(m);
        onChange(null);
      }}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
        mode === m ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <Icon size={15} /> {label}
    </button>
  );

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {tab('draw', 'Draw', Pen)}
        {tab('type', 'Type', Type)}
        {tab('upload', 'Upload', Upload)}
      </div>

      {mode === 'draw' && (
        <div>
          <div className="rounded-lg border border-dashed border-slate-300 bg-white">
            <SignatureCanvas
              ref={padRef}
              penColor="#0f172a"
              onEnd={emitFromCanvas}
              canvasProps={{ className: 'w-full h-44 rounded-lg' }}
            />
          </div>
          <button onClick={clearCanvas} type="button" className="btn-secondary mt-2 !py-1.5 text-xs">
            <Trash2 size={14} /> Clear
          </button>
        </div>
      )}

      {mode === 'type' && (
        <input
          className="input text-2xl"
          style={{ fontFamily: "'Segoe Script','Brush Script MT',cursive" }}
          placeholder="Type your name"
          value={typed}
          onChange={(e) => renderTyped(e.target.value)}
        />
      )}

      {mode === 'upload' && (
        <input type="file" accept="image/png,image/jpeg" onChange={handleUpload} className="input" />
      )}

      {onSave && (
        <SaveReusable
          getDataUrl={() => (mode === 'draw' && padRef.current && !padRef.current.isEmpty() ? padRef.current.toDataURL('image/png') : null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}

function SaveReusable({
  getDataUrl,
  onSave,
}: {
  getDataUrl: () => string | null;
  onSave: (dataUrl: string, name: string) => void;
}) {
  const [name, setName] = useState('');
  return (
    <div className="flex gap-2 border-t border-slate-100 pt-3">
      <input className="input" placeholder="Name to save this signature" value={name} onChange={(e) => setName(e.target.value)} />
      <button
        type="button"
        className="btn-secondary whitespace-nowrap"
        onClick={() => {
          const data = getDataUrl();
          if (data && name.trim()) onSave(data, name.trim());
        }}
      >
        Save
      </button>
    </div>
  );
}
