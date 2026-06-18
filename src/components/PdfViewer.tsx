import { useState, ReactNode } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure the pdf.js worker (bundled by Vite from pdfjs-dist).
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface Props {
  // Either a URL string or raw bytes ({ data }) — editor passes bytes to avoid auth issues.
  file: { data: Uint8Array } | string | null;
  width?: number;
  // Optional overlay rendered absolutely on top of each page (for signature placement).
  renderPageOverlay?: (pageNumber: number, size: { width: number; height: number }) => ReactNode;
  onPageClick?: (pageNumber: number, rel: { x: number; y: number }, size: { width: number; height: number }) => void;
}

export function PdfViewer({ file, width = 720, renderPageOverlay, onPageClick }: Props) {
  const [numPages, setNumPages] = useState(0);

  if (!file) {
    return <div className="grid h-64 place-items-center text-slate-400">No document loaded</div>;
  }

  return (
    <Document
      file={file}
      onLoadSuccess={({ numPages: n }) => setNumPages(n)}
      loading={<div className="grid h-64 place-items-center text-slate-400">Loading PDF…</div>}
      error={<div className="grid h-64 place-items-center text-red-500">Failed to load PDF</div>}
      className="flex flex-col items-center gap-4"
    >
      {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNumber) => (
        <div key={pageNumber} className="relative shadow-md" style={{ width }}>
          <Page
            pageNumber={pageNumber}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            onClick={(e) => {
              if (!onPageClick) return;
              const target = e.currentTarget as HTMLElement;
              const rect = target.getBoundingClientRect();
              const x = (e.clientX - rect.left) / rect.width;
              const y = (e.clientY - rect.top) / rect.height;
              onPageClick(pageNumber, { x, y }, { width: rect.width, height: rect.height });
            }}
          />
          {renderPageOverlay?.(pageNumber, { width, height: 0 })}
        </div>
      ))}
    </Document>
  );
}
