import { useEffect, useRef, useState } from 'react';
import { imageFor } from '../lib/images';

interface Props {
  id: string;
  /** Alt text. In hidden-identity mode pass a neutral description. */
  alt: string;
  /** Hide title/author/source until revealed (iconography practice). */
  hideMeta?: boolean;
  thumb?: boolean;
  caption?: string;
}

/** Shows a locally stored, attributed Commons image, or a clear missing-image state. */
export function ArtImage({ id, alt, hideMeta, thumb, caption }: Props) {
  const img = imageFor(id);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  if (!img || failed) {
    return (
      <div className="art-missing" role="img" aria-label={`No image available. ${alt}`}>
        <strong>Image not available</strong>
        <div style={{ fontSize: '0.85rem' }}>No verified, openly licensed image is stored for this work. Use the description and clues instead{hideMeta ? '' : ', or look it up in your course slides'}.</div>
      </div>
    );
  }
  return (
    <figure style={{ margin: 0 }}>
      <div className={`art-frame${thumb ? ' thumb' : ''}`}>
        <img src={img.src} alt={alt} loading="lazy" onError={() => setFailed(true)} width={img.width} height={img.height} style={{ height: 'auto' }} />
        {!thumb && (
          <button type="button" className="zoom-btn" onClick={() => setOpen(true)} aria-label="Open image full screen with zoom">
            ⤢ Zoom
          </button>
        )}
      </div>
      {caption && <figcaption style={{ fontSize: '0.9rem', marginTop: '0.3rem' }}>{caption}</figcaption>}
      {!thumb && (
        <div className="credit">
          {hideMeta
            ? <>Image credit hidden during practice (it would reveal the answer). Shown after you submit.</>
            : <>Image: {img.author} · <a href={img.sourceUrl} target="_blank" rel="noreferrer">Wikimedia Commons</a> · {img.licenseUrl ? <a href={img.licenseUrl} target="_blank" rel="noreferrer">{img.license}</a> : img.license}</>}
        </div>
      )}
      {open && <Lightbox src={img.src} alt={alt} onClose={() => setOpen(false)} />}
    </figure>
  );
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [zoom, setZoom] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<Element | null>(null);
  useEffect(() => {
    prevFocus.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(5, z + 0.5));
      if (e.key === '-') setZoom((z) => Math.max(1, z - 0.5));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      (prevFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div className="lightbox-bar">
        <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Zoom out">−</button>
        <span style={{ color: '#fff', alignSelf: 'center' }}>{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => setZoom((z) => Math.min(5, z + 0.5))} aria-label="Zoom in">+</button>
        <button type="button" onClick={() => setZoom(1)}>Fit</button>
        <button type="button" ref={closeRef} onClick={onClose}>Close (Esc)</button>
      </div>
      <div className="lightbox-stage">
        <img src={src} alt={alt} style={{ transform: `scale(${zoom})`, transformOrigin: zoom > 1 ? 'top left' : 'center' }} />
      </div>
    </div>
  );
}
