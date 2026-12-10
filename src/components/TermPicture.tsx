import { ARTWORK_BY_ID } from '../content/artworks';
import { imageFor } from '../lib/images';
import type { Term } from '../types';
import { Diagram } from './Diagrams';

/**
 * Terms with no library artwork image, but a stored image or diagram that
 * genuinely shows the term (named in the term's example note or labelled on the diagram).
 */
const FALLBACK: Record<string, { artworkId?: string; diagramId?: string }> = {
  nave: { diagramId: 'basilica' },
  aisle: { diagramId: 'basilica' },
  transept: { diagramId: 'basilica' },
  clerestory: { diagramId: 'basilica' },
  basilica: { diagramId: 'basilica' },
  minbar: { diagramId: 'mosque' },
  'tapestry-weave': { diagramId: 'textile' },
  adyton: { diagramId: 'temple-plan' },
  color: { artworkId: 'ishtar-gate' },
  'formal-analysis': { artworkId: 'standard-of-ur' },
};

/** Picks the example to show for a term: first library artwork with an image, else a fallback. */
export function termPicture(t: Term): { artworkId?: string; diagramId?: string } | null {
  const withImage = t.exampleArtworkIds.find((id) => imageFor(id));
  if (withImage) return { artworkId: withImage };
  return FALLBACK[t.id] ?? null;
}

/** A small visual example of a vocabulary term (image with credit, or a labelled diagram). */
export function TermPicture({ t }: { t: Term }) {
  const pick = termPicture(t);
  if (!pick) return null;
  if (pick.diagramId) {
    return (
      <figure className="term-pic">
        <div className="term-pic-diagram"><Diagram id={pick.diagramId} /></div>
        <figcaption className="muted">Diagram showing {t.term.toLowerCase()}</figcaption>
      </figure>
    );
  }
  const art = ARTWORK_BY_ID[pick.artworkId!];
  const img = imageFor(pick.artworkId!);
  if (!art || !img) return null;
  return (
    <figure className="term-pic">
      <img src={img.src} alt={art.alt} loading="lazy" />
      {!t.exampleArtworkIds.includes(art.id) && <figcaption className="muted">Example: {art.title}</figcaption>}
      <div className="credit">Image: {img.author} · Wikimedia Commons · {img.license}</div>
    </figure>
  );
}
