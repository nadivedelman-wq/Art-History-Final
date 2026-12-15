import type { ReactNode } from 'react';

/*
 * Schematic, labeled SVG diagrams (not to scale). Each is a simplified
 * teaching drawing of a standard architectural/technical convention.
 */

function Svg({ title, desc, vb, children }: { title: string; desc: string; vb: string; children: ReactNode }) {
  const id = title.replace(/\W+/g, '-').toLowerCase();
  return (
    <figure className="diagram card" style={{ margin: '0.75rem 0' }}>
      <svg viewBox={vb} role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{desc}</desc>
        {children}
      </svg>
      <figcaption className="muted" style={{ fontSize: '0.85rem' }}>{title}. Schematic, not to scale.</figcaption>
    </figure>
  );
}

const T = ({ x, y, children, anchor = 'start', bold }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; bold?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontWeight={bold ? 700 : 400}>{children}</text>
);

function Masonry() {
  const rows = [0, 1, 2, 3];
  return (
    <Svg title="Ashlar masonry and courses" desc="A wall of regular cut rectangular blocks laid in horizontal rows; one row is highlighted as a course. Separately, a rough pot labeled coarseware." vb="0 0 560 230">
      {rows.map((r) => Array.from({ length: 6 }).map((_, i) => {
        const off = r % 2 ? 30 : 0;
        return <rect key={`${r}-${i}`} x={20 + off + i * 60} y={30 + r * 36} width={58} height={34} className={r === 1 ? 'fill-a' : 'fill-b'} />;
      }))}
      <line x1={410} y1={83} x2={435} y2={83} className="leader" />
      <T x={438} y={87}>one course</T>
      <T x={20} y={20} bold>Ashlar: squared, dressed stone blocks</T>
      <T x={20} y={200}>A course = one horizontal row of blocks</T>
      <path d="M470 130 q-25 30 -10 70 h70 q15 -40 -10 -70 z" className="fill-c" />
      <circle cx={478} cy={160} r={2} /><circle cx={500} cy={175} r={2} /><circle cx={490} cy={150} r={2} /><circle cx={512} cy={160} r={2} />
      <T x={495} y={120} anchor="middle">coarseware</T>
      <T x={495} y={222} anchor="middle">(pottery, not masonry)</T>
    </Svg>
  );
}

function Relief() {
  return (
    <Svg title="Relief types in cross-section" desc="Four cross-sections of a stone surface: low relief projects slightly, high relief projects deeply, sunken relief is cut below the surface, incised lines are cut into a flat surface." vb="0 0 600 170">
      {[0, 1, 2, 3].map((i) => <line key={i} x1={15 + i * 148} y1={110} x2={140 + i * 148} y2={110} className="stroke" strokeDasharray="4 3" />)}
      <path d="M15 110 h35 q10 -12 25 -12 q15 0 25 12 h40" className="stroke" />
      <rect x={15} y={110} width={125} height={30} className="fill-b" />
      <path d="M163 110 h25 c0 -55 70 -55 70 0 h30" className="fill-a" />
      <rect x={163} y={110} width={125} height={30} className="fill-b" />
      <rect x={311} y={110} width={125} height={30} className="fill-b" />
      <path d="M345 110 q5 18 30 18 q25 0 30 -18 z" fill="var(--bg)" className="stroke" />
      <path d="M355 110 q20 -6 40 0" className="stroke" />
      <rect x={459} y={110} width={125} height={30} className="fill-b" />
      <path d="M495 110 l4 10 l4 -10 M525 110 l4 10 l4 -10" className="stroke" />
      <T x={77} y={160} anchor="middle">low (bas) relief</T>
      <T x={225} y={160} anchor="middle">high relief</T>
      <T x={373} y={160} anchor="middle">sunken relief</T>
      <T x={521} y={160} anchor="middle">incised lines</T>
      <T x={10} y={20} bold>Dashed line = original surface plane</T>
      <T x={163} y={40}>projects far, can be undercut</T>
      <T x={311} y={90}>cut below the surface</T>
    </Svg>
  );
}

function Tholos() {
  const courses = Array.from({ length: 8 });
  return (
    <Svg title="Tholos tomb under a tumulus: corbeled vault" desc="Cross-section: an earth mound (tumulus) covers a beehive-shaped stone chamber (tholos). Its walls are built of corbeled courses, each projecting slightly inward over the one below until a capstone closes the top. A passage (dromos) leads to a doorway topped by a lintel." vb="0 0 600 270">
      <path d="M30 230 Q300 -40 570 230 Z" className="fill-d" />
      {courses.map((_, i) => {
        const half = 110 - i * 13; // half-width of the hollow interior at this course
        const y = 205 - i * 20;
        return (
          <g key={i}>
            <rect x={300 - half - 26} y={y} width={26} height={20} className="fill-c" />
            <rect x={300 + half} y={y} width={26} height={20} className="fill-c" />
          </g>
        );
      })}
      <rect x={300 - 30} y={45} width={60} height={20} className="fill-c" />
      <rect x={30} y={180} width={134} height={45} className="fill-b" />
      <line x1={150} y1={180} x2={190} y2={180} className="stroke" strokeWidth={5} />
      <line x1={30} y1={230} x2={570} y2={230} className="stroke" />
      <T x={300} y={150} anchor="middle">hollow chamber (tholos)</T>
      <T x={300} y={40} anchor="middle">capstone</T>
      <T x={430} y={90}>tumulus (earth mound)</T>
      <T x={40} y={208}>dromos (passage)</T>
      <T x={150} y={172}>lintel over door</T>
      <T x={300} y={258} anchor="middle">Each stone course projects inward past the one below = corbeling (not a true arch or dome)</T>
    </Svg>
  );
}

function TemplePlan() {
  const cols: [number, number][] = [];
  for (let i = 0; i < 6; i++) { cols.push([80 + i * 64, 40]); cols.push([80 + i * 64, 220]); }
  for (let j = 1; j < 5; j++) { cols.push([80, 40 + j * 36]); cols.push([400, 40 + j * 36]); }
  return (
    <Svg title="Greek peripteral temple plan" desc="Plan view: a single row of columns (peristyle) surrounds the building; inside, from front to back: pronaos (porch), cella (main room with cult statue), and opisthodomos (rear porch). Some temples have an adyton, a restricted inner room." vb="0 0 600 270">
      <rect x={60} y={25} width={360} height={210} className="fill-b" />
      <rect x={120} y={80} width={240} height={100} className="fill-a" />
      <line x1={175} y1={80} x2={175} y2={180} className="stroke" />
      <line x1={305} y1={80} x2={305} y2={180} className="stroke" />
      <rect x={255} y={100} width={40} height={60} className="fill-c" />
      {cols.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} className="fill-d" />)}
      <T x={147} y={134} anchor="middle">pronaos</T>
      <T x={215} y={134} anchor="middle">cella</T>
      <T x={275} y={192} anchor="middle">adyton*</T>
      <T x={332} y={134} anchor="middle">opistho-</T>
      <T x={332} y={148} anchor="middle">domos</T>
      <T x={30} y={20}>entrance (east) ←</T>
      <T x={430} y={60}>peristyle = colonnade</T>
      <T x={430} y={76}>surrounding the building</T>
      <T x={430} y={110}>colonnade = any row</T>
      <T x={430} y={126}>of columns</T>
      <T x={430} y={200}>*adyton: restricted</T>
      <T x={430} y={216}>inner room, only in</T>
      <T x={430} y={232}>some temples</T>
    </Svg>
  );
}

function Orders() {
  return (
    <Svg title="Elevation: pediment, entablature, capital, shaft with entasis; capitals of the three orders" desc="A temple front with a triangular pediment above the entablature; columns have capitals and slightly swelling shafts (entasis, exaggerated). Inset: Doric (plain cushion), Ionic (scroll volutes), Corinthian (acanthus leaves) capitals." vb="0 0 620 300">
      <path d="M30 80 L200 20 L370 80 Z" className="fill-a" />
      <rect x={30} y={80} width={340} height={40} className="fill-c" />
      {[60, 140, 220, 300].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={120} width={56} height={12} className="fill-b" />
          <path d={`M${x} 132 C${x - 6} 190 ${x - 4} 230 ${x + 2} 270 L${x + 38} 270 C${x + 44} 230 ${x + 46} 190 ${x + 40} 132 Z`} className="fill-d" />
        </g>
      ))}
      <rect x={20} y={270} width={360} height={12} className="fill-b" />
      <T x={200} y={66} anchor="middle">pediment (often filled with sculpture)</T>
      <T x={200} y={105} anchor="middle">entablature: architrave + frieze + cornice</T>
      <T x={390} y={128}>← capital (top of column)</T>
      <T x={390} y={200}>← shaft: entasis = slight</T>
      <T x={405} y={216}>swelling (exaggerated here)</T>
      <T x={390} y={280}>← stylobate (platform)</T>
      <g transform="translate(420 20)">
        <rect x={0} y={20} width={50} height={8} className="fill-b" /><path d="M5 28 h40 l-6 10 h-28 z" className="fill-b" />
        <T x={25} y={58} anchor="middle">Doric</T>
        <rect x={65} y={20} width={50} height={6} className="fill-b" />
        <circle cx={70} cy={32} r={7} className="fill-b" /><circle cx={110} cy={32} r={7} className="fill-b" />
        <T x={90} y={58} anchor="middle">Ionic</T>
        <rect x={130} y={14} width={56} height={6} className="fill-b" />
        <path d="M138 44 q-4 -16 6 -24 q2 10 6 24 M152 44 q0 -16 6 -24 q4 10 4 24 M166 44 q4 -14 12 -22 q0 12 -2 22" className="fill-d" />
        <T x={158} y={58} anchor="middle">Corinthian</T>
      </g>
    </Svg>
  );
}

function Basilica() {
  return (
    <Svg title="Basilica plan and section; ambulatory in a central plan" desc="Left: a Latin-cross basilica plan from entrance: narthex, nave flanked by aisles, transept crossing, apse. Right top: a section showing the clerestory windows above the aisle roofs. Right bottom: a central-plan building with an ambulatory walkway around the core." vb="0 0 640 340">
      <rect x={20} y={110} width={40} height={80} className="fill-c" />
      <rect x={60} y={90} width={220} height={120} className="fill-b" />
      <rect x={60} y={125} width={220} height={50} className="fill-a" />
      <rect x={280} y={50} width={60} height={200} className="fill-d" />
      <path d="M340 125 a35 25 0 0 1 0 50 z" className="fill-c" />
      <T x={40} y={228} anchor="middle">narthex</T>
      <T x={170} y={154} anchor="middle">nave</T>
      <T x={170} y={108} anchor="middle">aisle</T>
      <T x={170} y={200} anchor="middle">aisle</T>
      <T x={310} y={42} anchor="middle">transept</T>
      <T x={382} y={154}>apse</T>
      <T x={20} y={30} bold>Plan (entrance at left)</T>
      <g transform="translate(410 20)">
        <T x={0} y={10} bold>Section</T>
        <path d="M10 120 L10 80 L60 80 L60 40 L150 40 L150 80 L200 80 L200 120 Z" className="fill-b" />
        <path d="M60 40 L105 15 L150 40" className="stroke" />
        {[72, 92, 112, 132].map((x) => <rect key={x} x={x} y={52} width={8} height={14} className="fill-c" />)}
        <T x={105} y={140} anchor="middle">clerestory = upper windows</T>
        <T x={105} y={156} anchor="middle">above the aisle roofs</T>
      </g>
      <g transform="translate(470 200)">
        <circle cx={60} cy={45} r={45} className="fill-b" />
        <circle cx={60} cy={45} r={25} className="fill-a" />
        <T x={60} y={102} anchor="middle">ambulatory = walkway</T>
        <T x={60} y={118} anchor="middle">around a central core</T>
      </g>
    </Svg>
  );
}

function DomeTransitions() {
  return (
    <Svg title="Placing a dome on a square: pendentive vs. squinch; vault and conch" desc="Left: view up into a square bay; a circle (dome base) touches the sides, and the four curved triangles in the corners are pendentives. Middle: a squinch is a small arch across each corner, turning the square into an octagon. Right: barrel vault (half-cylinder) and conch (half-dome over an apse)." vb="0 0 640 260">
      <rect x={20} y={40} width={160} height={160} className="fill-b" />
      {[[20, 40], [180, 40], [20, 200], [180, 200]].map(([x, y], i) => {
        const sx = x === 20 ? 1 : -1; const sy = y === 40 ? 1 : -1;
        return <path key={i} d={`M${x} ${y} L${x + sx * 80} ${y} A80 80 0 0 ${sx * sy > 0 ? 0 : 1} ${x} ${y + sy * 80} Z`} className="fill-c" />;
      })}
      <circle cx={100} cy={120} r={80} className="stroke" />
      <T x={100} y={30} anchor="middle" bold>Pendentives</T>
      <T x={100} y={222} anchor="middle">curved triangles (shaded) carry</T>
      <T x={100} y={238} anchor="middle">a circular dome base</T>
      <rect x={240} y={40} width={160} height={160} className="fill-b" />
      <path d="M240 90 L290 40 L350 40 L400 90 L400 150 L350 200 L290 200 L240 150 Z" className="fill-a" />
      {[[240, 40, 1, 1], [400, 40, -1, 1], [240, 200, 1, -1], [400, 200, -1, -1]].map(([x, y, sx, sy], i) => (
        <path key={i} d={`M${x} ${y + sy * 50} Q${x + sx * 12} ${y + sy * 12} ${x + sx * 50} ${y}`} className="stroke" strokeWidth={3} />
      ))}
      <T x={320} y={30} anchor="middle" bold>Squinches</T>
      <T x={320} y={222} anchor="middle">arches across corners make</T>
      <T x={320} y={238} anchor="middle">an octagon for the dome</T>
      <path d="M480 85 A50 50 0 0 1 580 85 L580 125" className="stroke" />
      <line x1={540} y1={110} x2={580} y2={85} className="stroke" />
      <line x1={490} y1={60} x2={530} y2={35} className="stroke" />
      <line x1={540} y1={150} x2={580} y2={125} className="stroke" />
      <path d="M440 150 L440 110 A50 50 0 0 1 540 110 L540 150 Z" className="fill-d" />
      <T x={510} y={170} anchor="middle">barrel vault (half-cylinder)</T>
      <path d="M470 228 L470 210 A45 30 0 0 1 560 210 L560 228 Z" className="fill-c" />
      <T x={515} y={248} anchor="middle">conch = half-dome (over apse)</T>
    </Svg>
  );
}

function Mosque() {
  const cols: [number, number][] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) cols.push([80 + i * 55, 45 + j * 30]);
  return (
    <Svg title="Hypostyle mosque plan" desc="Plan: a prayer hall of many columns adjoins a courtyard. The qibla wall faces Mecca; the mihrab is a niche at its center, the minbar (pulpit with stairs) is beside the mihrab, and a minaret (tower) stands at the edge of the complex." vb="0 0 600 290">
      <rect x={50} y={20} width={400} height={105} className="fill-b" />
      {cols.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} className="fill-d" />)}
      <rect x={50} y={125} width={400} height={135} className="fill-a" />
      <line x1={50} y1={20} x2={450} y2={20} className="stroke" strokeWidth={5} />
      <path d="M240 20 a10 10 0 0 0 20 0" className="fill-c" />
      <rect x={265} y={22} width={10} height={24} className="fill-c" />
      <rect x={440} y={250} width={24} height={24} className="fill-c" />
      <T x={250} y={14} anchor="middle" bold>qibla wall (faces Mecca) ↑</T>
      <T x={470} y={36}>← mihrab (niche)</T>
      <T x={470} y={52}>and minbar (pulpit)</T>
      <line x1={278} y1={34} x2={465} y2={48} className="leader" />
      <T x={250} y={145} anchor="middle">↑ prayer hall (hypostyle: many columns)</T>
      <T x={250} y={196} anchor="middle">courtyard (sahn)</T>
      <T x={470} y={270}>minaret</T>
      <T x={470} y={286}>(tower)</T>
    </Svg>
  );
}

function Textile() {
  const warps = Array.from({ length: 10 });
  const wefts = Array.from({ length: 6 });
  return (
    <Svg title="Warp and weft; tapestry weave" desc="Left: plain weave, vertical warp threads held taut on the loom, horizontal weft threads pass over and under. Right: tapestry weave, colored wefts packed tightly so they hide the warp, each color worked only in its own area, interlocking at color boundaries." vb="0 0 620 230">
      {warps.map((_, i) => <line key={i} x1={30 + i * 22} y1={30} x2={30 + i * 22} y2={190} stroke="var(--info)" strokeWidth={4} />)}
      {wefts.map((_, j) => (
        <path key={j} d={warps.map((_, i) => `${i ? 'L' : 'M'}${20 + i * 22} ${50 + j * 25 + ((i + j) % 2 ? -4 : 4)}`).join(' ') + ` L${30 + 9 * 22 + 10} ${50 + j * 25}`} stroke="var(--accent)" strokeWidth={4} fill="none" />
      ))}
      <T x={135} y={18} anchor="middle" bold>Warp (vertical, on loom) + weft (over-under)</T>
      <T x={135} y={215} anchor="middle">blue = warp · red = weft</T>
      {warps.map((_, i) => <line key={i} x1={350 + i * 24} y1={30} x2={350 + i * 24} y2={190} stroke="var(--info)" strokeWidth={2} opacity={0.5} />)}
      <rect x={340} y={40} width={110} height={140} className="fill-a" />
      <rect x={450} y={40} width={120} height={140} className="fill-c" />
      <path d="M450 40 l8 12 l-8 12 l8 12 l-8 12 l8 12 l-8 12 l8 12 l-8 12 l8 12 l-8 12 l8 8" className="stroke" />
      {Array.from({ length: 13 }).map((_, j) => <line key={j} x1={340} y1={46 + j * 10.5} x2={570} y2={46 + j * 10.5} stroke="var(--muted)" strokeWidth={0.6} />)}
      <T x={455} y={18} anchor="middle" bold>Tapestry: weft-faced, discontinuous wefts</T>
      <T x={455} y={210} anchor="middle">colored wefts hide the warp; colors interlock at boundaries</T>
    </Svg>
  );
}


function Dating() {
  const ticks = [-500, -250, 0, 250, 500];
  const x = (y: number) => 300 + y * 0.5;
  return (
    <Svg title="Year labels: BC/AD and BCE/CE count the same years" desc="A timeline with year 1 at the center. Years to the left count backward and are labeled BC or BCE; years to the right count forward and are labeled AD or CE. There is no year zero. Example: 27 BCE (Augustus) sits just left of center, c. 125 CE (Pantheon) to the right." vb="0 0 600 220">
      <line x1={40} y1={110} x2={560} y2={110} className="stroke" strokeWidth={3} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={102} x2={x(t)} y2={118} className="stroke" strokeWidth={2} />
          <T x={x(t)} y={138} anchor="middle">{t === 0 ? '1' : Math.abs(t)}</T>
        </g>
      ))}
      <T x={170} y={40} anchor="middle" bold>← BC = BCE</T>
      <T x={170} y={60} anchor="middle">counts backward (bigger = older)</T>
      <T x={430} y={40} anchor="middle" bold>AD = CE →</T>
      <T x={430} y={60} anchor="middle">counts forward</T>
      <T x={300} y={90} anchor="middle">no year 0</T>
      <circle cx={x(-27)} cy={110} r={6} className="fill-c" />
      <T x={x(-27) - 8} y={170} anchor="end">27 BCE: Augustus</T>
      <circle cx={x(125)} cy={110} r={6} className="fill-c" />
      <T x={x(125) + 8} y={170}>c. 125 CE: Pantheon</T>
      <T x={300} y={205} anchor="middle">BCE/CE is the neutral label for exactly the same numbers as BC/AD</T>
    </Svg>
  );
}

function Radiocarbon() {
  const pts = Array.from({ length: 41 }, (_, i) => {
    const yrs = i * 500;
    return `${i ? 'L' : 'M'}${60 + yrs * 0.022} ${40 + 150 * (1 - Math.pow(0.5, yrs / 5730))}`;
  }).join(' ');
  return (
    <Svg title="Radiocarbon dating: carbon-14 halves about every 5,730 years" desc="A curve of remaining carbon-14 in once-living material after death: 100 percent at death, 50 percent after about 5,730 years, 25 percent after about 11,460 years. Measuring what remains estimates the age. Works only on organic material such as wood, bone, charcoal and textile, not on stone or metal." vb="0 0 600 260">
      <line x1={60} y1={40} x2={60} y2={190} className="stroke" />
      <line x1={60} y1={190} x2={520} y2={190} className="stroke" />
      <path d={pts} className="stroke" stroke="var(--accent)" strokeWidth={3} fill="none" />
      <T x={52} y={44} anchor="end">100%</T>
      <T x={52} y={119} anchor="end">50%</T>
      <T x={52} y={156} anchor="end">25%</T>
      <line x1={60 + 5730 * 0.022} y1={115} x2={60 + 5730 * 0.022} y2={190} className="leader" />
      <line x1={60 + 11460 * 0.022} y1={152} x2={60 + 11460 * 0.022} y2={190} className="leader" />
      <T x={60 + 5730 * 0.022} y={206} anchor="middle">5,730 yrs</T>
      <T x={60 + 11460 * 0.022} y={206} anchor="middle">11,460 yrs</T>
      <T x={300} y={26} anchor="middle" bold>Carbon-14 left after the organism dies</T>
      <T x={300} y={235} anchor="middle">Organic only: wood, bone, charcoal, textile, parchment (not stone or metal)</T>
    </Svg>
  );
}

function Provenance() {
  const steps = ['Made', 'Owner 1', 'Owner 2', 'Dealer', 'Museum'];
  return (
    <Svg title="Provenience vs. provenance" desc="Top: provenience is the exact findspot of an object in an excavation, shown as a grid square with depth layers and a marked object. Bottom: provenance is the chain of ownership after creation or discovery, shown as linked boxes from made, through owners and a dealer, to a museum; a gap in the chain is a warning sign of looting." vb="0 0 620 270">
      <T x={20} y={22} bold>Provenience = WHERE it was found (archaeology)</T>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 50} y={34} width={50} height={50} className="fill-b" />)}
      <rect x={70} y={34} width={50} height={50} className="fill-a" />
      <circle cx={95} cy={59} r={6} className="fill-c" />
      <T x={230} y={52}>grid square B2, layer 3, depth 1.4 m</T>
      <T x={230} y={72}>(findspot + context, recorded during excavation)</T>
      <T x={20} y={130} bold>Provenance = WHO has owned it since (history of ownership)</T>
      {steps.map((st, i) => (
        <g key={st}>
          <rect x={20 + i * 120} y={146} width={96} height={40} rx={6} className={i === 3 ? 'fill-c' : 'fill-a'} />
          <T x={68 + i * 120} y={171} anchor="middle">{st}</T>
          {i < steps.length - 1 && <line x1={116 + i * 120} y1={166} x2={140 + i * 120} y2={166} className="stroke" strokeWidth={2} />}
        </g>
      ))}
      <T x={20} y={220}>Gaps or missing records in the chain can signal looting or forgery.</T>
      <T x={20} y={242}>Memory trick: provenIENCE = sciENCE in the ground; provenANCE = the object's ANCEstry of owners.</T>
    </Svg>
  );
}

function Perspective() {
  const panel = (i: number) => ({ x: (i % 3) * 210 + 10, y: Math.floor(i / 3) * 190 + 10 });
  const P = ({ i, title, note, children }: { i: number; title: string; note: string; children: ReactNode }) => {
    const { x, y } = panel(i);
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={0} y={0} width={200} height={180} rx={8} fill="none" className="stroke" />
        <T x={100} y={20} anchor="middle" bold>{title}</T>
        {children}
        <T x={100} y={170} anchor="middle">{note}</T>
      </g>
    );
  };
  return (
    <Svg title="Types of perspective and space" desc="Six panels. Composite view: a figure with profile head and legs but frontal shoulders and eye. Hierarchical scale: a large king beside small figures. Linear perspective: floor lines converging to one vanishing point on the horizon. Atmospheric perspective: mountain ridges getting paler with distance. Bird's-eye view: looking down into a roofless room drawn with parallel diagonals. Reverse perspective: a footstool whose sides spread apart toward the back." vb="0 0 640 390">
      <P i={0} title="Composite view" note="profile head + legs, frontal torso">
        <circle cx={100} cy={48} r={12} className="fill-a" />
        <path d="M88 46 l-8 4 l8 2" className="stroke" />
        <ellipse cx={95} cy={46} rx={4} ry={2.5} className="fill-c" />
        <path d="M70 64 h60 l-12 50 h-36 z" className="fill-b" />
        <path d="M88 114 l-16 34 M112 114 l-6 34" className="stroke" strokeWidth={4} />
        <path d="M72 148 h-14 M106 148 h-14" className="stroke" strokeWidth={4} />
        <T x={122} y={44}>← eye frontal</T>
      </P>
      <P i={1} title="Hierarchical scale" note="bigger = more important">
        <rect x={40} y={52} width={36} height={98} rx={10} className="fill-c" />
        <circle cx={58} cy={46} r={12} className="fill-c" />
        {[100, 130, 160].map((cx) => <g key={cx}><circle cx={cx} cy={112} r={7} className="fill-b" /><rect x={cx - 9} y={120} width={18} height={30} rx={4} className="fill-b" /></g>)}
        <line x1={20} y1={150} x2={185} y2={150} className="stroke" />
      </P>
      <P i={2} title="Linear perspective" note="lines meet at a vanishing point">
        <line x1={10} y1={70} x2={190} y2={70} className="leader" />
        <circle cx={100} cy={70} r={3} className="fill-c" />
        {[-90, -45, 0, 45, 90].map((d) => <line key={d} x1={100 + d} y1={155} x2={100} y2={70} className="stroke" />)}
        {[90, 110, 132].map((yy) => <line key={yy} x1={100 - (yy - 70) * 1.06} y1={yy} x2={100 + (yy - 70) * 1.06} y2={yy} className="stroke" />)}
        <T x={100} y={60} anchor="middle">vanishing point</T>
      </P>
      <P i={3} title="Atmospheric perspective" note="far = paler, bluer, blurrier">
        <path d="M10 85 l40 -35 l35 25 l40 -30 l65 40 v35 h-180 z" fill="var(--info-soft)" opacity={0.45} />
        <path d="M10 110 l50 -30 l45 25 l35 -20 l50 30 v40 h-180 z" fill="var(--info)" opacity={0.45} />
        <path d="M10 140 l60 -35 l50 30 l70 -25 v45 h-180 z" fill="var(--text)" opacity={0.75} />
      </P>
      <P i={4} title="Bird’s-eye view" note="looking down; roof “blown off”">
        <path d="M40 60 h110 l-30 30 h-110 z" className="fill-a" />
        <path d="M10 90 h110 v55 h-110 z" className="fill-b" opacity={0.6} />
        <path d="M120 90 l30 -30 v55 l-30 30 z" className="fill-b" />
        <line x1={40} y1={60} x2={40} y2={115} className="leader" />
        <circle cx={70} cy={112} r={7} className="fill-c" /><circle cx={95} cy={120} r={7} className="fill-c" />
        <T x={100} y={50} anchor="middle">diagonals stay parallel</T>
      </P>
      <P i={5} title="Reverse perspective" note="far side is WIDER (Byzantine)">
        <path d="M70 140 h60 l30 -60 h-120 z" className="fill-c" />
        <line x1={70} y1={140} x2={40} y2={80} className="stroke" strokeWidth={2} />
        <line x1={130} y1={140} x2={160} y2={80} className="stroke" strokeWidth={2} />
        <T x={100} y={154} anchor="middle">front (near you)</T>
        <T x={100} y={72} anchor="middle">back (far)</T>
      </P>
    </Svg>
  );
}

function Church() {
  return (
    <Svg title="Parts of a church: Latin-cross basilica plan vs. Greek-cross plan" desc="Left: a Latin-cross basilica plan read from the entrance at the bottom: colonnaded atrium (open courtyard), narthex (entrance porch), long nave flanked by aisles, transept (cross arm), crossing (where nave and transept meet), apse with the altar. Right: a Greek-cross plan with four equal arms and a dome over the center." vb="0 0 640 430">
      <g>
        <rect x={110} y={330} width={120} height={80} className="fill-d" />
        <rect x={125} y={345} width={90} height={50} fill="var(--bg)" className="stroke" />
        <rect x={110} y={305} width={120} height={25} className="fill-c" />
        <rect x={110} y={140} width={120} height={165} className="fill-b" />
        <rect x={145} y={140} width={50} height={165} className="fill-a" />
        <rect x={40} y={95} width={260} height={45} className="fill-d" />
        <rect x={145} y={95} width={50} height={45} className="fill-c" />
        <path d="M145 95 a25 30 0 0 1 50 0 z" className="fill-a" />
        <rect x={163} y={75} width={14} height={10} className="fill-c" />
        <T x={170} y={20} anchor="middle" bold>Latin cross (basilica)</T>
        <T x={170} y={36} anchor="middle">↑ east: apse end · entrance at bottom</T>
        <T x={225} y={62}>apse (with altar)</T>
        <line x1={200} y1={72} x2={222} y2={60} className="leader" />
        <T x={60} y={88}>transept</T>
        <T x={305} y={122}>← crossing</T>
        <line x1={196} y1={118} x2={302} y2={118} className="leader" />
        <T x={170} y={225} anchor="middle">nave</T>
        <T x={127} y={225} anchor="middle">aisle</T>
        <T x={212} y={225} anchor="middle">aisle</T>
        <T x={240} y={322}>narthex (entrance porch)</T>
        <T x={240} y={372}>atrium (open courtyard</T>
        <T x={240} y={388}>with colonnades)</T>
      </g>
      <g transform="translate(400 70)">
        <T x={100} y={-50} anchor="middle" bold>Greek cross</T>
        <T x={100} y={-34} anchor="middle">four equal arms + central dome</T>
        <path d="M70 0 h60 v70 h70 v60 h-70 v70 h-60 v-70 h-70 v-60 h70 z" className="fill-b" />
        <circle cx={100} cy={100} r={28} className="fill-a" />
        <T x={100} y={104} anchor="middle">dome</T>
        <T x={100} y={230} anchor="middle">a type of central plan</T>
        <T x={100} y={246} anchor="middle">(Byzantine)</T>
      </g>
    </Svg>
  );
}

export const DIAGRAMS: Record<string, () => ReactNode> = {
  masonry: Masonry,
  relief: Relief,
  tholos: Tholos,
  'temple-plan': TemplePlan,
  orders: Orders,
  basilica: Basilica,
  'dome-transitions': DomeTransitions,
  mosque: Mosque,
  textile: Textile,
  dating: Dating,
  radiocarbon: Radiocarbon,
  provenance: Provenance,
  perspective: Perspective,
  church: Church,
};

export function Diagram({ id }: { id: string }) {
  const D = DIAGRAMS[id];
  return D ? <D /> : null;
}
