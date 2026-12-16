import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTWORK_BY_ID } from '../content/artworks';
import { ATTRIBUTES } from '../content/attributes';
import { COMPARISONS } from '../content/comparisons';
import { ESSAY_KIT, ESSAY_PLANS, KIT_CARDS } from '../content/essayPlans';
import { RELIGION_ESSAY, RELIGION_WORKS } from '../content/religionGuide';
import { TERMS, TERM_BY_ID } from '../content/terms';
import { UNIT_BY_ID } from '../content/units';
import { imageFor } from '../lib/images';
import { redactTerm, shuffle } from '../lib/text';
import { Diagram } from '../components/Diagrams';

/*
 * Reels: one fact per full-screen card, swiped vertically like short videos.
 * Quiz cards hide the answer until tapped. Everything comes from the site's content.
 */
type Cat = 'Essay' | 'Religion' | 'Artworks' | 'Perspective' | 'Church' | 'Iconography' | 'Vocab';
interface Reel { cat: Cat; emoji: string; title: string; lines?: string[]; image?: string; diagram?: string; q?: string; a?: string }

const CAT_COLOR: Record<Cat, string> = {
  Essay: '#7a2e1d', Religion: '#4b3f8f', Artworks: '#1f6f5c', Perspective: '#2c5d8f', Church: '#8a5a12', Iconography: '#8f2c5d', Vocab: '#3a3a3a',
};
const t = (id: string) => ARTWORK_BY_ID[id]?.title.split(/[,(]/)[0].trim() ?? id;

function buildReels(): Reel[] {
  const r: Reel[] = [];
  r.push({ cat: 'Essay', emoji: '📝', title: 'The long essay in 3 numbers', lines: ['Pick 1 of 4 topics', '5 paragraphs', '3 artworks (one per body paragraph)'] });
  r.push({ cat: 'Essay', emoji: '🧱', title: 'Every body paragraph', lines: ['1. Topic sentence: artwork + claim', '2. Two details you can SEE', '3. So what: how it shows the theme'] });
  r.push({ cat: 'Essay', emoji: '🎯', title: 'Thesis formula', lines: ['“Across [cultures], [theme] shaped art: [work 1], [work 2] and [work 3] each use [materials/images/spaces] to [purpose].”'] });
  r.push({ cat: 'Religion', emoji: '🕯️', title: 'Religion essay: 4 words', lines: ['STORIES · SHINE · BODY · SPACE', ...RELIGION_WORKS.map((w) => `${w.keyword} = ${w.faith}: ${t(w.artworkId)}`)] });
  for (const w of RELIGION_WORKS) {
    r.push({ cat: 'Religion', emoji: w.keyword === 'STORIES' ? '📜' : w.keyword === 'SHINE' ? '✨' : w.keyword === 'BODY' ? '🧘' : '🕌', title: `${w.keyword}: ${t(w.artworkId)}`, image: w.artworkId, lines: [w.hook, ...w.details.slice(0, 2)] });
    r.push({ cat: 'Religion', emoji: '❓', title: 'Quick check', q: `${w.keyword}: which artwork, which faith, and one detail?`, a: `${t(w.artworkId)} (${w.faith}). ${w.details[0]}` });
  }
  r.push({ cat: 'Religion', emoji: '🗝️', title: 'Your ready religion thesis', lines: [RELIGION_ESSAY.thesis] });
  for (const id of ESSAY_KIT) {
    r.push({ cat: 'Artworks', emoji: '🖼️', title: t(id), image: id, lines: [KIT_CARDS[id].what, ...KIT_CARDS[id].details] });
    r.push({ cat: 'Artworks', emoji: '❓', title: 'Name it', image: id, q: 'What is this, and two things you can see?', a: `${t(id)}. ${KIT_CARDS[id].details.join(' ')}` });
  }
  for (const p of ESSAY_PLANS) r.push({ cat: 'Essay', emoji: '🧩', title: `Topic: ${p.theme}`, q: 'Which 3 artworks would you use?', a: p.body.map((b) => t(b.artworkId)).join(' · ') });
  const persp = COMPARISONS.find((c) => c.id === 'cmp-perspective');
  if (persp) {
    r.push({ cat: 'Perspective', emoji: '👁️', title: 'Perspective: know it or see it?', diagram: 'perspective', lines: [persp.keyDistinction] });
    for (const row of persp.rows) {
      r.push({ cat: 'Perspective', emoji: '📐', title: TERM_BY_ID[row.termId].term, lines: [row.howToTell] });
      r.push({ cat: 'Perspective', emoji: '❓', title: 'Which perspective?', q: row.howToTell.replace(new RegExp(TERM_BY_ID[row.termId].term, 'ig'), '___'), a: TERM_BY_ID[row.termId].term });
    }
  }
  const church = COMPARISONS.find((c) => c.id === 'cmp-church');
  if (church) {
    r.push({ cat: 'Church', emoji: '⛪', title: 'Walk into a church', diagram: 'church', lines: ['Atrium → narthex → nave (aisles, clerestory) → crossing → apse + altar'] });
    for (const row of church.rows) r.push({ cat: 'Church', emoji: '❓', title: 'Which part of the church?', q: row.howToTell, a: TERM_BY_ID[row.termId].term });
  }
  const trads = ['Buddhist', 'Christian', 'Early Christian', 'Byzantine', 'Jewish', 'Islamic', 'Egyptian', 'Greek', 'Roman', 'Chinese (Han)'];
  for (const tr of trads) {
    const items = ATTRIBUTES.filter((a) => a.tradition === tr);
    if (!items.length) continue;
    r.push({ cat: 'Iconography', emoji: '🔎', title: `${tr} symbols`, lines: items.slice(0, 4).map((a) => `${a.name} → ${a.meaning.split(/[.;]/)[0]}`) });
  }
  for (const a of shuffle(ATTRIBUTES).slice(0, 14)) r.push({ cat: 'Iconography', emoji: '❓', title: 'What does it mean?', q: `${a.name} (${a.tradition})`, a: a.meaning });
  const second = TERMS.filter((x) => x.units.some((u) => UNIT_BY_ID[u].scope === 'new'));
  for (const term of shuffle(second)) {
    const img = term.exampleArtworkIds.find((id) => imageFor(id));
    r.push({ cat: 'Vocab', emoji: '💬', title: 'Name the term', image: img, q: redactTerm(term.definition, term), a: `${term.term}. Look for: ${term.visualCue}` });
  }
  return r;
}

function ReelCard({ reel, i, total }: { reel: Reel; i: number; total: number }) {
  const [open, setOpen] = useState(false);
  const img = reel.image ? imageFor(reel.image) : undefined;
  return (
    <section className="reel" style={{ background: CAT_COLOR[reel.cat] }} onClick={() => reel.q && setOpen(true)}>
      <div className="reel-top"><span className="reel-chip">{reel.cat}</span><span>{i + 1}/{total}</span></div>
      <div className="reel-main">
        <div className="reel-emoji" aria-hidden="true">{reel.emoji}</div>
        <h2>{reel.title}</h2>
        {img && <img className="reel-img" src={img.src} alt={ARTWORK_BY_ID[reel.image!]?.alt ?? ''} loading="lazy" />}
        {reel.diagram && <div className="reel-diagram"><Diagram id={reel.diagram} /></div>}
        {reel.lines?.map((l) => <p key={l} className="reel-line">{l}</p>)}
        {reel.q && <p className="reel-q">{reel.q}</p>}
        {reel.q && (open
          ? <p className="reel-a">✅ {reel.a}</p>
          : <button type="button" className="reel-reveal" onClick={(e) => { e.stopPropagation(); setOpen(true); }}>Tap to reveal</button>)}
      </div>
      <div className="reel-hint" aria-hidden="true">swipe up ↑</div>
    </section>
  );
}

export default function Reels() {
  const [cat, setCat] = useState<Cat | 'All'>('All');
  const all = useMemo(() => buildReels(), []);
  const reels = cat === 'All' ? all : all.filter((r) => r.cat === cat);
  const [auto, setAuto] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [cat]);
  useEffect(() => {
    if (!auto) return;
    const iv = setInterval(() => { const el = box.current; if (el) el.scrollBy({ top: el.clientHeight, behavior: 'smooth' }); }, 7000);
    return () => clearInterval(iv);
  }, [auto]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = box.current; if (!el) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); el.scrollBy({ top: el.clientHeight, behavior: 'smooth' }); }
      if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); el.scrollBy({ top: -el.clientHeight, behavior: 'smooth' }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const cats: (Cat | 'All')[] = ['All', 'Essay', 'Religion', 'Artworks', 'Perspective', 'Church', 'Iconography', 'Vocab'];
  return (
    <div className="reels-page">
      <div className="reels-bar">
        <select aria-label="Category" value={cat} onChange={(e) => { setCat(e.target.value as Cat | 'All'); e.currentTarget.blur(); }}>
          {cats.map((c) => <option key={c} value={c}>{c === 'All' ? `All (${all.length})` : `${c} (${all.filter((r) => r.cat === c).length})`}</option>)}
        </select>
        <label className="row"><input type="checkbox" checked={auto} onChange={(e) => { setAuto(e.target.checked); e.currentTarget.blur(); }} /> Auto-play (7 s)</label>
        <span className="muted reels-keys">Space = next · ↑ = back</span>
      </div>
      <div className="reels" ref={box}>
        {reels.map((r, i) => <ReelCard key={`${cat}-${i}`} reel={r} i={i} total={reels.length} />)}
      </div>
    </div>
  );
}
