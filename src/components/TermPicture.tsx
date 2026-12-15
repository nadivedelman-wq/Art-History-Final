import { ARTWORK_BY_ID } from '../content/artworks';
import { imageFor } from '../lib/images';
import type { Term } from '../types';
import { Diagram } from './Diagrams';

/**
 * Terms with no library artwork image, but a stored image or diagram that
 * genuinely shows the term (named in the term's example note or labelled on the diagram).
 */
type Pick = { artworkId?: string; diagramId?: string; imageId?: string; caption?: string };

const FALLBACK: Record<string, Pick> = {
  nave: { diagramId: 'basilica' },
  aisle: { diagramId: 'basilica' },
  transept: { diagramId: 'basilica' },
  clerestory: { diagramId: 'basilica' },
  basilica: { diagramId: 'basilica' },
  minbar: { diagramId: 'mosque' },
  'tapestry-weave': { diagramId: 'textile' },
  adyton: { diagramId: 'temple-plan' },
  coarseware: { diagramId: 'masonry' },
  'linear-perspective': { diagramId: 'perspective' },
  'atmospheric-perspective': { diagramId: 'perspective' },
  'reverse-perspective': { diagramId: 'perspective' },
  atrium: { diagramId: 'church' },
  crossing: { diagramId: 'church' },
  'latin-cross': { diagramId: 'church' },
  'greek-cross': { diagramId: 'church' },
  altar: { diagramId: 'church' },
  'bc-ad': { diagramId: 'dating' },
  'bce-ce': { diagramId: 'dating' },
  radiocarbon: { diagramId: 'radiocarbon' },
  provenance: { diagramId: 'provenance' },
  provenience: { diagramId: 'provenance' },
  color: { artworkId: 'ishtar-gate' },
  'formal-analysis': { artworkId: 'standard-of-ur' },
  line: { artworkId: 'geometric-krater' },
  'shape-form': { artworkId: 'cycladic-figure' },
  space: { artworkId: 'alexander-mosaic' },
  texture: { artworkId: 'woman-of-willendorf' },
  parchment: { artworkId: 'lindisfarne-gospels' },
  'material-culture': { artworkId: 'sutton-hoo-clasps' },
  bodhisattva: { imageId: 'u-maitreya', caption: 'Example: seated bodhisattva Maitreya (Gandhara)' },
  earflare: { imageId: 't-earflare', caption: 'Example: Moche ear ornaments (earflares), Peru, 3rd–7th century' },
  intaglio: { diagramId: 'relief' },
};

/** Picks the example to show for a term: first library artwork with an image, else a fallback. */
export function termPicture(t: Term): Pick | null {
  const withImage = t.exampleArtworkIds.find((id) => imageFor(id));
  if (withImage) return { artworkId: withImage };
  const f = FALLBACK[t.id];
  if (!f) return null;
  if (f.imageId && !imageFor(f.imageId)) return null;
  if (f.artworkId && !imageFor(f.artworkId)) return null;
  return f;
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
  if (pick.imageId) {
    const im = imageFor(pick.imageId)!;
    return (
      <figure className="term-pic">
        <img src={im.src} alt={pick.caption ?? t.term} loading="lazy" />
        {pick.caption && <figcaption className="muted">{pick.caption}</figcaption>}
        <div className="credit">Image: {im.author} · Wikimedia Commons · {im.license}</div>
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
