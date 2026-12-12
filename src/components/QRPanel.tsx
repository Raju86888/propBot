import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { Property } from '../types';
import { buildShareLink } from '../lib/share';

interface Props {
  property: Property;
  onClose: () => void;
}

const btn = 'min-h-[44px] px-4 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

export default function QRPanel({ property, onClose }: Props) {
  const { url, trimmed } = useMemo(() => buildShareLink(property), [property]);
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 bg-black/50 flex items-end sm:items-center justify-center print:static print:bg-white"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 max-h-[95vh] overflow-y-auto">
        <div className="print-area flex flex-col items-center text-center gap-3 py-2">
          <h2 className="text-lg font-semibold">{property.title}</h2>
          <QRCodeSVG value={url} size={256} level="M" marginSize={2} />
          <p className="text-slate-600">Scan to ask about this property</p>
        </div>

        {trimmed && (
          <p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2 mt-2 print:hidden">
            Link was too long to scan reliably, so some optional details (notes/amenities) were left out of the shared link.
          </p>
        )}

        <div className="flex flex-wrap gap-2 mt-4 print:hidden">
          <button className={btn} onClick={copy}>{copied ? 'Copied!' : 'Copy link'}</button>
          {canShare && (
            <button
              className={btn}
              onClick={() => navigator.share({ title: property.title, url }).catch(() => {})}
            >
              Share
            </button>
          )}
          <button className={btn} onClick={() => window.print()}>Print QR</button>
          <button className={`${btn} ml-auto`} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
