import type { Rubric, ShortAnswerPrompt, ShortAnswerType, UnitId } from '../types';
import { TERM_BY_ID } from './terms';

/*
 * Short-answer prompts. Provisional concept matching uses synonym groups;
 * matching words is NOT proof of understanding. Students self-score
 * against the rubric, which is shown after submission.
 */

/** Rubric for define + example prompts: 2 / 1 / 1 = 4. */
function defineRubric(id: string, defConcepts: string[][], exampleConcepts: string[][], linkConcepts: string[][]): Rubric {
  return {
    id: `r-${id}`, total: 4, criteria: [
      { id: 'definition', label: 'Accurate definition', points: 2, description: 'States what the term means precisely (not a vague association).', concepts: defConcepts },
      { id: 'example', label: 'Relevant example', points: 1, description: 'Names a specific artwork/monument where the term applies (alternatives accepted if accurate).', concepts: exampleConcepts },
      { id: 'connection', label: 'Explains the connection', points: 1, description: 'Explains HOW the term appears in the example or why it matters there.', concepts: linkConcepts },
    ],
  };
}

function distinguishRubric(id: string, a: string[][], b: string[][], diff: string[][]): Rubric {
  return {
    id: `r-${id}`, total: 4, criteria: [
      { id: 'first', label: 'First term defined', points: 1, description: 'Accurate definition of the first term.', concepts: a },
      { id: 'second', label: 'Second term defined', points: 1, description: 'Accurate definition of the second term.', concepts: b },
      { id: 'difference', label: 'Key difference stated', points: 1, description: 'States the decisive distinction explicitly (not just two separate definitions).', concepts: diff },
      { id: 'example', label: 'Example or application', points: 1, description: 'Gives an example of at least one term or how to tell them apart on an artwork.' },
    ],
  };
}

function cultureRubric(id: string, cues: string[][], culture: string[][], reasoning: string[][]): Rubric {
  return {
    id: `r-${id}`, total: 4, criteria: [
      { id: 'cues', label: 'Visual evidence cited', points: 2, description: 'Names at least two specific visual features as evidence.', concepts: cues },
      { id: 'culture', label: 'Plausible culture/tradition', points: 1, description: 'Identifies a culture or tradition consistent with the evidence (broad period is fine).', concepts: culture },
      { id: 'reasoning', label: 'Reasoning links evidence to conclusion', points: 1, description: 'Explains why those features point to that tradition, with appropriate caution.', concepts: reasoning },
    ],
  };
}

function symbolRubric(id: string, ident: string[][], meaning: string[][], context: string[][]): Rubric {
  return {
    id: `r-${id}`, total: 4, criteria: [
      { id: 'identify', label: 'Identifies the symbol/feature', points: 1, description: 'Correctly describes what the symbol is.', concepts: ident },
      { id: 'meaning', label: 'Explains conventional meaning', points: 2, description: 'Gives the meaning in its tradition, with nuance.', concepts: meaning },
      { id: 'context', label: 'Context/caution', points: 1, description: 'Notes context or that meanings vary (not a universal translation).', concepts: context },
    ],
  };
}

function formMeaningRubric(id: string, form: string[][], meaning: string[][], link: string[][]): Rubric {
  return {
    id: `r-${id}`, total: 4, criteria: [
      { id: 'form', label: 'Describes formal features', points: 1, description: 'Describes specific visual/formal choices (composition, scale, material, line, color...).', concepts: form },
      { id: 'meaning', label: 'States the message/meaning', points: 1, description: 'States what the work communicates.', concepts: meaning },
      { id: 'link', label: 'Links form to meaning', points: 2, description: 'Explains HOW the formal choices produce that meaning, with evidence.', concepts: link },
    ],
  };
}

function sa(
  id: string, type: ShortAnswerType, prompt: string, units: UnitId[], termIds: string[], artworkIds: string[],
  rubric: Rubric, exampleResponse: string, extra: Partial<ShortAnswerPrompt> = {},
): ShortAnswerPrompt {
  return { id, type, prompt, units, termIds, artworkIds, rubric, exampleResponse, ...extra };
}

/** Synonym helper: split "a|b|c" into a concept group. */
const g = (...groups: string[]): string[][] => groups.map((x) => x.split('|'));

const hand: ShortAnswerPrompt[] = [
  // ── Define + example (hand-written, richer) ──
  sa('sa-verism', 'define-example', 'Define verism and explain how a Roman Republican portrait might communicate social values.', ['roman'], ['verism'], ['republican-portrait'],
    defineRubric('sa-verism', g('wrinkle|aged|old|age', 'individual|realistic|unideal|unflattering'), g('republican|patrician|roman portrait|head of'), g('gravitas|experience|wisdom|service|serious|virtue|dignity|public')),
    'Verism is a portrait style that emphasizes individualized, often aged features—wrinkles, sagging skin, a furrowed brow. In a Roman Republican portrait of a patrician, these marks of age are not accidents: they advertise experience, seriousness (gravitas) and years of service to the Republic, values the elite wanted to be remembered for.',
    { misconceptions: [{ pattern: 'photograph', note: 'Verism is not a neutral photographic record—the exaggeration of age is deliberate.' }] }),
  sa('sa-hierarchical', 'define-example', 'Define hierarchical scale and connect it to the Standard of Ur.', ['prehistoric-near-east'], ['hierarchical-scale'], ['standard-of-ur'],
    defineRubric('sa-hierarchical', g('size|larger|bigger|scale', 'importan|status|rank|power'), g('standard of ur|ur'), g('king|ruler|top register|banquet|chariot')),
    'Hierarchical scale uses relative size to show relative importance. On the Standard of Ur, the ruler is larger than the other figures—on the Peace side he sits at the banquet in the top register and on the War side he stands taller than soldiers and captives—so the composition visualizes his dominant status.'),
  sa('sa-pendentive', 'define-example', 'Define pendentive and explain its role at Hagia Sophia.', ['byzantine'], ['pendentive', 'dome'], ['hagia-sophia'],
    defineRubric('sa-pendentive', g('triang', 'square|corner', 'dome|circle|circular'), g('hagia sophia'), g('float|light|windows|heaven|large dome|transition')),
    'A pendentive is a curved triangular section of masonry that makes the transition from a square base to a circular dome. At Hagia Sophia four pendentives carry the enormous central dome over a square bay; together with the ring of windows at the dome’s base, they make the dome seem to float, evoking heaven.'),
  sa('sa-mihrab', 'define-example', 'Define mihrab and explain its relationship to the qibla wall, with an example.', ['jewish-christian-islamic'], ['mihrab', 'qibla-wall'], ['cordoba-mosque'],
    defineRubric('sa-mihrab', g('niche', 'mecca|direction|prayer'), g('cordoba|córdoba|mezquita|great mosque'), g('qibla|wall|marks|orient|calligraph|kufic|mosaic')),
    'A mihrab is a niche in the qibla wall of a mosque marking the direction of prayer toward Mecca. In the Great Mosque of Córdoba, the mihrab is an elaborate chamber decorated with mosaics and Kufic inscriptions, drawing attention to the qibla wall without any figural image.'),
  sa('sa-stupa', 'define-example', 'Define stupa and explain how its form shapes ritual.', ['buddhism'], ['stupa', 'pradakshina'], ['sanchi-stupa'],
    defineRubric('sa-stupa', g('relic|remains', 'mound|dome|monument'), g('sanchi|borobudur'), g('circumambulat|pradakshina|walk|clockwise|path|railing')),
    'A stupa is a Buddhist relic monument, typically a solid hemispherical mound. Because it is solid, worshippers do not go inside; at the Great Stupa at Sanchi they walk clockwise around it on a path enclosed by railings (pradakshina), so the architecture choreographs devotion as movement around the sacred center.'),
  sa('sa-cameo', 'define-example', 'Define cameo and give an example that uses it for political messaging.', ['roman'], ['cameo'], ['gemma-augustea'],
    defineRubric('sa-cameo', g('layer', 'relief|raised|carv'), g('gemma augustea'), g('augustus|emperor|divine|jupiter|propaganda|victory')),
    'A cameo is relief carving in layered material such as sardonyx, cutting away the upper colored layer so raised figures stand against a contrasting background. The Gemma Augustea uses this luxury technique to show Augustus enthroned like Jupiter above a register of conquered captives—imperial propaganda for an elite audience.'),
  sa('sa-carpet', 'define-example', 'Define carpet page and explain its function in the Lindisfarne Gospels.', ['medieval-europe'], ['carpet-page', 'illumination'], ['lindisfarne-gospels'],
    defineRubric('sa-carpet', g('page|folio', 'ornament|pattern|interlace|decorat'), g('lindisfarne'), g('cross|meditat|honor|sacred|gospel|text')),
    'A carpet page is a manuscript page filled with intricate ornament like a carpet. In the Lindisfarne Gospels, carpet pages build dense interlace and spirals around a cross before a Gospel begins, honoring the sacred text and inviting slow, meditative looking.'),
  sa('sa-tessera', 'define-example', 'Define tessera and explain how tesserae create effects in a Byzantine mosaic.', ['byzantine'], ['tessera', 'mosaic'], ['san-vitale'],
    defineRubric('sa-tessera', g('piece|cube|bit', 'mosaic'), g('san vitale|justinian|theodora|santa pudenziana|hagia sophia'), g('gold|glitter|light|reflect|angle|shimmer')),
    'A tessera is one small piece of glass or stone in a mosaic. At San Vitale, tesserae—including gold-backed glass—are set at slight angles so they catch and reflect light, making the gold background shimmer and placing Justinian and Theodora in a heavenly, timeless space.'),
  sa('sa-contrapposto', 'define-example', 'Define contrapposto and contrast it with the stance of an Archaic kouros.', ['aegean-greek'], ['contrapposto', 'archaic-smile'], ['kritios-boy', 'anavysos-kouros'],
    defineRubric('sa-contrapposto', g('weight', 'one leg|leg'), g('kritios|doryphoros|augustus'), g('kouros|rigid|stiff|frontal|both feet|archaic')),
    'Contrapposto is a pose with the weight on one leg so hips and shoulders tilt in opposite directions. The Kritios Boy shows it, unlike the Anavysos Kouros, which stands rigidly frontal with weight evenly distributed—so contrapposto marks the move toward Classical naturalism.'),
  sa('sa-orthostat', 'define-example', 'Define orthostat and explain its use in Assyrian palaces.', ['prehistoric-near-east'], ['orthostat'], ['assyrian-orthostats', 'lion-hunt-ashurbanipal'],
    defineRubric('sa-orthostat', g('upright|vertical', 'slab|stone', 'wall|lower'), g('assyria|nimrud|nineveh|ashurbanipal|lion hunt'), g('relief|king|power|propaganda|visitor|audience')),
    'An orthostat is an upright stone slab lining the lower part of a wall. In Assyrian palaces such as Ashurbanipal’s at Nineveh, orthostats were carved with reliefs—lion hunts, battles and rituals—so that visitors moving through the halls were surrounded by images of royal power.'),
  sa('sa-fresco', 'define-example', 'Define fresco and give an Aegean example.', ['aegean-greek'], ['fresco'], ['bull-leaping-fresco', 'flotilla-fresco'],
    defineRubric('sa-fresco', g('plaster', 'wet|paint'), g('bull|knossos|flotilla|akrotiri|thera'), g('wall|palace|binds|dry|durable')),
    'Fresco is wall painting on plaster; in true fresco pigments are applied to wet lime plaster so they bind as it dries. The Bull-Leaping Fresco from Knossos is an example, decorating palace walls with a dynamic scene of figures vaulting over a bull.'),
  sa('sa-corbel', 'define-example', 'Define corbeled roof and explain how it is used in the Treasury of Atreus.', ['aegean-greek'], ['corbeled-roof', 'tholos'], ['treasury-of-atreus'],
    defineRubric('sa-corbel', g('course|layer|row', 'inward|project|overlap|step'), g('atreus|tholos|mycenae'), g('beehive|dome|chamber|tomb|meet')),
    'A corbeled roof is built of horizontal courses of stone, each projecting slightly inward over the course below until they meet at the top. The Treasury of Atreus uses this method to create its tall beehive-shaped tholos chamber—a dome-like space that is not a true dome.'),
  sa('sa-entasis', 'define-example', 'Define entasis and identify a temple where it is pronounced.', ['aegean-greek'], ['entasis'], ['temple-of-hera-i'],
    defineRubric('sa-entasis', g('swell|bulge|convex|curv', 'shaft|column'), g('hera|paestum|parthenon'), g('optical|illusion|strength|alive|weight|concave')),
    'Entasis is the slight convex swelling of a column shaft. It is very pronounced at the Temple of Hera I at Paestum, where the heavy Doric columns bulge noticeably—correcting the illusion of concave sides and suggesting the column flexing under weight.'),
  sa('sa-diadem', 'define-example', 'Define diadem and explain what it signals.', ['aegean-greek', 'byzantine'], ['diadem'], ['san-vitale'],
    defineRubric('sa-diadem', g('crown|headband|band', 'head'), g('theodora|justinian|san vitale|hellenistic|king'), g('royal|rule|divin|authority|status|power')),
    'A diadem is an ornamental crown or headband. On royal figures—such as Hellenistic kings or Theodora at San Vitale with her jeweled headdress—it signals sovereignty and authority, sometimes with divine associations.'),
  sa('sa-lostwax', 'define-example', 'Explain lost-wax casting and name an object made with it.', ['prehistoric-near-east'], ['lost-wax'], ['akkadian-ruler-head'],
    defineRubric('sa-lostwax', g('wax', 'mold|mould|clay', 'molten|pour|metal|bronze|copper'), g('akkadian|head|doryphoros|bronze'), g('detail|hollow|melt|replace|fine')),
    'In lost-wax casting a wax model is encased in a clay mold, heated so the wax melts out, and molten metal is poured into the cavity. The Head of an Akkadian Ruler was cast in copper alloy this way, allowing the finely patterned beard and hair.'),
  sa('sa-handstencil', 'define-example', 'Define hand stencil and ocher using Cueva de las Manos.', ['prehistoric-near-east'], ['hand-stencil', 'ocher'], ['cueva-de-las-manos'],
    defineRubric('sa-handstencil', g('hand', 'blow|spray|around|negative'), g('cueva de las manos|cave of the hands'), g('ocher|ochre|pigment|earth|iron|red')),
    'A hand stencil is made by placing a hand on a surface and blowing pigment around it, leaving a negative silhouette. At Cueva de las Manos, many hands were stenciled with ocher—natural iron-oxide earth pigments—in reds and yellows.'),
  sa('sa-postlintel', 'define-example', 'Define post-and-lintel construction with an example.', ['prehistoric-near-east'], ['post-and-lintel', 'lintel'], ['stonehenge'],
    defineRubric('sa-postlintel', g('upright|post|vertical', 'horizontal|lintel|beam'), g('stonehenge|lion gate|trilithon|temple'), g('span|opening|support|carry|weight')),
    'Post-and-lintel construction places a horizontal beam (lintel) across two upright posts. At Stonehenge the trilithons use huge sarsen uprights topped by lintels, even joined with woodworking-style joints.'),
  sa('sa-pediment', 'define-example', 'Define pediment and capital, and explain where each is on a temple.', ['aegean-greek'], ['pediment', 'capital'], ['siphnian-treasury', 'temple-of-hera-i'],
    defineRubric('sa-pediment', g('triang', 'gable|roof'), g('siphnian|parthenon|hera|pantheon'), g('top of the column|column|capital|sculpture')),
    'A pediment is the triangular gable at the end of a pitched roof, often filled with sculpture, as on the Siphnian Treasury. A capital is the top of a column, below the entablature; its shape identifies the order (e.g., the wide Doric capitals at Paestum).'),
  sa('sa-aniconism', 'define-example', 'Define aniconism and explain why it is NOT an absolute rule in Jewish or Islamic art.', ['jewish-christian-islamic'], ['aniconism'], ['dura-europos-synagogue', 'cordoba-mosque'],
    defineRubric('sa-aniconism', g('avoid|restrict|absence|without', 'figur|image|human'), g('dura|synagogue|cordoba|mosque'), g('context|not absolute|not universal|figur|narrative|secular|palace')),
    'Aniconism is the avoidance or restriction of figural images in particular contexts. Mosques like Córdoba rely on calligraphy and geometry, but the Dura-Europos synagogue is covered with figural biblical narratives, and Islamic palaces and manuscripts include figures—so aniconism depends on context.'),
  sa('sa-iconoclasm', 'define-example', 'Define iconoclasm and explain its significance for Byzantine art.', ['byzantine'], ['iconoclasm'], ['hagia-sophia'],
    defineRubric('sa-iconoclasm', g('destr|reject|prohibit|ban', 'image|icon'), g('byzant|hagia sophia|constantinople|sinai'), g('venerat|worship|843|726|730|restor|controvers')),
    'Iconoclasm is the destruction, rejection or prohibition of religious images. In Byzantium the controversies of the 8th–9th centuries debated whether venerating icons was idolatry; many images were destroyed, and figural mosaics in Hagia Sophia largely date after images were restored in 843.'),
  sa('sa-tapestry', 'define-example', 'Define tapestry weave and explain warp and weft.', ['americas'], ['tapestry-weave', 'warp-and-weft'], [],
    defineRubric('sa-tapestry', g('discontinuous|color area|interlock|slit', 'weft'), g('wari|inka|inca|andean|tunic'), g('warp|lengthwise|crosswise|conceal|hide')),
    'Warp threads run lengthwise on the loom; weft threads pass crosswise over and under them. Tapestry weave uses discontinuous colored wefts, each filling its own area and packed to conceal the warp—as in Andean Wari and Inka tapestry tunics.'),
  sa('sa-kero', 'define-example', 'Define kero and explain its social function.', ['americas'], ['kero'], ['andean-kero'],
    defineRubric('sa-kero', g('drink|cup|beaker|vessel', 'andean|inka|inca'), g('kero|qero'), g('pair|chicha|reciproc|ceremon|alliance|toast')),
    'A kero is an Andean drinking vessel. Keros were often made and used in pairs for ceremonial drinking of chicha, enacting reciprocity between people and with the state—drinking together sealed social and political bonds.'),
  sa('sa-earflare', 'define-example', 'Define earflare and explain what it signals.', ['americas'], ['earflare'], ['tula-atlantids'],
    defineRubric('sa-earflare', g('ear', 'ornament|plug|spool|stretch'), g('sipán|sipan|moche|tula|maya'), g('status|elite|rank|wealth|power')),
    'An earflare is an ornament worn in a stretched, pierced earlobe. In Andean and Mesoamerican societies—e.g., the Moche Lord of Sipán’s gold-and-turquoise earflares—they signaled elite rank and wealth.'),
  sa('sa-handscroll', 'define-example', 'Define handscroll and describe the viewing experience it creates.', ['china-japan'], ['handscroll', 'onna-e'], ['genji-scroll'],
    defineRubric('sa-handscroll', g('horizontal|long', 'unroll|scroll'), g('genji'), g('section|sequence|intimate|private|time|right to left')),
    'A handscroll is a long horizontal scroll unrolled section by section, right to left. The Tale of Genji scrolls alternate text and painted scenes, so one viewer experiences the story intimately and sequentially, like turning through time.'),
  sa('sa-bi', 'define-example', 'Define bi and cong and explain how they relate to jade.', ['early-china-japan', 'china-japan'], ['bi', 'cong', 'jade'], ['liangzhu-bi-cong'],
    defineRubric('sa-bi', g('disk|disc|circular|round', 'hole'), g('liangzhu|lady dai|mawangdui'), g('jade|nephrite|square|tube|cong|material')),
    'A bi is a flat circular jade disk with a central hole; a cong is a square-sided jade tube with a round bore. Both were made by the Neolithic Liangzhu culture from jade (nephrite), a material so hard it was shaped by abrasion; jade is the material, while bi and cong are shapes.'),

  // ── Distinguish ──
  sa('sa-squinch-pendentive', 'distinguish', 'Explain the difference between a squinch and a pendentive.', ['byzantine'], ['squinch', 'pendentive'], ['hagia-sophia', 'san-vitale'],
    distinguishRubric('sa-sq', g('corner', 'arch|niche|lintel'), g('triang', 'curved|spherical'), g('octagon|eight|circle|round|transition')),
    'Both solve the problem of placing a round dome over a square space. A squinch is an arch or niche built diagonally across each corner, turning the square into an octagon. A pendentive is a curved triangular segment of a sphere in each corner; four together form a circular ring for the dome. Hagia Sophia uses pendentives.'),
  sa('sa-cella-opis', 'distinguish', 'Distinguish cella, pronaos and opisthodomos (and note how the adyton differs).', ['aegean-greek'], ['cella', 'pronaos', 'opisthodomos', 'adyton'], ['temple-of-hera-i'],
    distinguishRubric('sa-cella', g('main|inner|central', 'statue|room|chamber'), g('front|entrance', 'porch'), g('rear|back|behind', 'adyton|restricted|sanctum')),
    'The pronaos is the front porch; the cella (naos) is the main inner room that held the cult statue; the opisthodomos is the rear porch or room behind the cella. The adyton is different—a restricted inner sanctum, not the rear porch.'),
  sa('sa-register-frieze', 'distinguish', 'Distinguish register and frieze with an example of each.', ['prehistoric-near-east', 'aegean-greek'], ['register', 'frieze'], ['standard-of-ur', 'siphnian-treasury'],
    distinguishRubric('sa-rf', g('band|strip|horizontal', 'organiz|stack|level'), g('architect|building|entablature'), g('object|building|architecture')),
    'A register is a horizontal band organizing imagery on any surface, often stacked in tiers to read in sequence (Standard of Ur). A frieze is a decorated horizontal band on architecture, such as the continuous relief frieze of the Siphnian Treasury. Key difference: a frieze is part of a building.'),
  sa('sa-relief-types', 'distinguish', 'Distinguish low relief, high relief and sunken relief.', ['egypt', 'aegean-greek'], ['low-relief', 'high-relief', 'sunken-relief'], ['narmer-palette', 'siphnian-treasury', 'akhenaten-family-stele'],
    distinguishRubric('sa-relief', g('slight|shallow|little'), g('strong|deep|undercut|project'), g('below|into|sunk|recess')),
    'In low relief forms project slightly from the background (Narmer Palette); in high relief they project strongly with deep undercutting (Siphnian Treasury frieze); in sunken relief the forms are carved below the surface plane (Akhenaten family stele).'),
  sa('sa-tumulus-tholos', 'distinguish', 'Distinguish tumulus and tholos using the Treasury of Atreus.', ['aegean-greek'], ['tumulus', 'tholos'], ['treasury-of-atreus'],
    distinguishRubric('sa-tt', g('mound|earth'), g('circular|round|beehive', 'chamber|stone'), g('inside|cover|over|beneath')),
    'A tumulus is an earth mound over a tomb; a tholos is a circular beehive-shaped stone chamber. The Treasury of Atreus is a tholos built with corbeled courses, and the whole chamber was covered with a tumulus.'),
  sa('sa-colonnade-peristyle', 'distinguish', 'Distinguish colonnade and peristyle.', ['aegean-greek'], ['colonnade', 'peristyle'], ['temple-of-hera-i'],
    distinguishRubric('sa-cp', g('row', 'column'), g('surround|around|all sides'), g('surround|any row|every')),
    'A colonnade is any row of columns. A peristyle is a colonnade that surrounds a building or courtyard on all sides, like the ring of Doric columns at the Temple of Hera I.'),
  sa('sa-repousse-granulation', 'distinguish', 'Distinguish repoussé, granulation and cloisonné.', ['roman', 'medieval-europe'], ['repousse', 'granulation', 'cloisonne'], ['regolini-galassi-fibula', 'sutton-hoo-clasps'],
    distinguishRubric('sa-rg', g('hammer|push|press', 'back|behind|reverse'), g('bead|granule|sphere', 'fuse|solder'), g('cell|strip|cloison|compartment')),
    'Repoussé raises a design by hammering metal from behind; granulation fuses tiny metal beads onto the surface (both on the Regolini-Galassi fibula). Cloisonné uses thin metal strips to form cells filled with enamel or garnets (Sutton Hoo clasps).'),
  sa('sa-nave-aisle', 'distinguish', 'Distinguish nave, aisle and apse in a basilica.', ['jewish-christian-islamic'], ['nave', 'aisle', 'apse'], ['santa-pudenziana'],
    distinguishRubric('sa-na', g('main|central', 'hall|space'), g('side|beside|parallel'), g('end|recess|semicircular|curved|altar')),
    'The nave is the main central longitudinal space; aisles run beside it, separated by columns; the apse is the semicircular recess at the end, usually housing the altar and often decorated with mosaics like Santa Pudenziana’s.'),
  sa('sa-narthex-ambulatory', 'distinguish', 'Distinguish narthex and ambulatory.', ['byzantine'], ['narthex', 'ambulatory'], ['san-vitale'],
    distinguishRubric('sa-nam', g('entrance|vestibule|porch|lobby'), g('around|ring|circul|walkway'), g('front|entrance|around')),
    'A narthex is the entrance vestibule at the front of a church. An ambulatory is a walkway around a central space—at San Vitale it rings the octagonal core.'),
  sa('sa-dome-conch', 'distinguish', 'Distinguish dome, vault and conch.', ['byzantine', 'roman'], ['dome', 'vault', 'conch'], ['pantheon', 'hagia-sophia'],
    distinguishRubric('sa-dc', g('hemisph|round|curved roof|bowl'), g('arch', 'ceiling|barrel|groin|tunnel'), g('half')),
    'A dome is a hemispherical roof (Pantheon). A vault is an arched ceiling, such as a barrel or groin vault (Colosseum corridors). A conch is a half-dome, often over an apse (Hagia Sophia’s semidomes).'),
  sa('sa-mihrab-minbar', 'distinguish', 'Distinguish mihrab, minbar and minaret.', ['jewish-christian-islamic'], ['mihrab', 'minbar', 'minaret'], ['cordoba-mosque'],
    distinguishRubric('sa-mm', g('niche', 'qibla|mecca|direction'), g('pulpit|stair|step', 'sermon'), g('tower|call')),
    'A mihrab is a niche in the qibla wall marking the direction of Mecca; a minbar is the stepped pulpit for the Friday sermon; a minaret is the tower associated with the call to prayer.'),
  sa('sa-urna-ushnisha', 'distinguish', 'Distinguish urna and ushnisha.', ['buddhism'], ['urna', 'ushnisha'], ['gandharan-buddha'],
    distinguishRubric('sa-uu', g('brow|forehead|between'), g('head|crown|top|cranial|protuberance'), g('wisdom|mark|forehead|top')),
    'The urna is a dot or curl between the Buddha’s eyebrows; the ushnisha is the protuberance on top of the head, associated with wisdom. Both are marks of a Buddha, visible on Gandharan standing Buddhas.'),
  sa('sa-hand-hanging', 'distinguish', 'Distinguish handscroll and hanging scroll.', ['china-japan'], ['handscroll', 'hanging-scroll'], ['genji-scroll'],
    distinguishRubric('sa-hh', g('horizontal', 'unroll|section'), g('vertical', 'wall|hang|display'), g('horizontal|vertical|sequence|at once')),
    'A handscroll is horizontal and unrolled in sections by a viewer, creating a sequential private experience (Genji scrolls). A hanging scroll is vertical and displayed on a wall, viewed all at once.'),
  sa('sa-vellum-folio', 'distinguish', 'Distinguish vellum, parchment, folio and manuscript.', ['medieval-europe'], ['vellum', 'parchment', 'folio', 'manuscript'], ['lindisfarne-gospels'],
    distinguishRubric('sa-vf', g('skin|calf|hide|animal'), g('leaf|page|recto|verso'), g('handwritten|by hand|book|material|overlap')),
    'Parchment is prepared animal skin; vellum is fine (calf)skin—the terms overlap. A folio is one leaf with recto and verso; a manuscript is the whole handwritten book, like the Lindisfarne Gospels, written on vellum.'),
  sa('sa-otoko-onna', 'distinguish', 'Distinguish otoko-e and onna-e.', ['china-japan'], ['otoko-e', 'onna-e'], ['genji-scroll'],
    distinguishRubric('sa-oo', g('action|dynamic|movement|crowd', 'line|ink'), g('court|interior|emotion|mood', 'color|layer'), g('not.*gender|convention|style|genre')),
    'Otoko-e (“men’s pictures”) is associated with dynamic action, crowds and fluid ink lines; onna-e (“women’s pictures”) with courtly interiors, emotional mood and thick layered color, as in the Genji scrolls. The terms are stylistic conventions, not strict rules about the artist’s gender.'),
  sa('sa-atlantid-caryatid', 'distinguish', 'Distinguish atlantid and caryatid with examples.', ['americas', 'aegean-greek'], ['atlantid', 'caryatid'], ['tula-atlantids', 'siphnian-treasury'],
    distinguishRubric('sa-ac', g('male|man|warrior'), g('female|woman|maiden'), g('support|column|roof')),
    'Both are sculpted figures used as architectural supports. An atlantid is male (the warrior columns at Tula); a caryatid is female (the porch of the Siphnian Treasury).'),
  sa('sa-aniconism-iconoclasm', 'distinguish', 'Distinguish aniconism and iconoclasm.', ['jewish-christian-islamic', 'byzantine'], ['aniconism', 'iconoclasm'], [],
    distinguishRubric('sa-ai', g('avoid|restrict|absence'), g('destr|ban|prohibit|reject'), g('active|destroy|avoid')),
    'Aniconism is the avoidance or restriction of figural images in particular contexts; iconoclasm is the active destruction or prohibition of images, as during the Byzantine controversies.'),
  sa('sa-pictorial-continuous', 'distinguish', 'Distinguish pictorial narrative, continuous narrative and pictorial program.', ['medieval-europe', 'prehistoric-near-east'], ['pictorial-narrative', 'continuous-narrative', 'pictorial-program'], ['vienna-genesis', 'standard-of-ur', 'san-vitale'],
    distinguishRubric('sa-pc', g('story|narrat', 'image|picture'), g('same|repeat|twice|more than once'), g('plan|coordinat|program|whole|space')),
    'Pictorial narrative is any story told in images (Standard of Ur). Continuous narrative shows the same figure more than once in one composition (Rebecca twice in the Vienna Genesis). A pictorial program is the coordinated plan of imagery for a whole space (San Vitale).'),
  sa('sa-jade-nephrite', 'distinguish', 'Distinguish jade and nephrite.', ['early-china-japan'], ['jade', 'nephrite'], ['liangzhu-bi-cong'],
    distinguishRubric('sa-jn', g('umbrella|category|general|includes|jadeite'), g('specific|mineral|amphibole|one'), g('kind of|type of|one of|specific')),
    'Jade is an umbrella term for hard carving stones—nephrite and jadeite. Nephrite is one specific mineral called jade, the one used in ancient China (e.g., Liangzhu bi and cong).'),
  sa('sa-verism-ideal', 'distinguish', 'Distinguish verism and idealization in Roman portraiture.', ['roman'], ['verism', 'idealization'], ['republican-portrait', 'augustus-prima-porta'],
    distinguishRubric('sa-vi', g('wrinkle|aged|old|individual'), g('youth|perfect|ideal|smooth|greek'), g('republic|augustus|choice|message|value')),
    'Verism emphasizes aged, individualized features to signal experience and gravitas (Republican portraits). Idealization presents a perfected, youthful body and face modeled on Greek ideals (Augustus of Prima Porta) to suggest timeless, near-divine authority. Both are deliberate messages.'),

  // ── Culture identification ──
  sa('sa-cid-buddha', 'culture-id', 'A standing stone figure wears a heavy toga-like robe with deep folds, has wavy hair with a bump on top, a small dot between the brows, and a halo. Identify the likely tradition and region, citing evidence.', ['buddhism'], ['ushnisha', 'urna', 'religious-syncretism'], ['gandharan-buddha'],
    cultureRubric('sa-cid-buddha', g('ushnisha|bump', 'urna|dot', 'robe|drap|fold'), g('buddh', 'gandhar'), g('greco|roman|hellenistic|syncret|toga')),
    'Likely a Buddha from Gandhara. The ushnisha and urna are marks of a Buddha; the halo supports sacred status but is not unique. The heavy, toga-like drapery and wavy hair point to Greco-Roman influence, characteristic of Gandharan (Kushan) syncretism.'),
  sa('sa-cid-assyria', 'culture-id', 'A large carved wall slab shows a bearded king in a chariot shooting arrows at wounded lions, with cuneiform text nearby. Identify the culture and explain your reasoning.', ['prehistoric-near-east'], ['orthostat'], ['lion-hunt-ashurbanipal'],
    cultureRubric('sa-cid-assyria', g('beard', 'chariot|lion', 'slab|relief|wall'), g('assyria|neo-assyrian|mesopotam'), g('palace|king|power|control|chaos|orthostat')),
    'Neo-Assyrian. Carved gypsum wall slabs (orthostats), elaborately curled beards, the royal lion hunt and cuneiform inscriptions are all hallmarks of Assyrian palace reliefs that present the king as defender against chaos.'),
  sa('sa-cid-egypt', 'culture-id', 'A relief shows a much larger king striding with one foot forward, his torso frontal while head and legs are in profile, with rows of pictographic signs nearby. Identify the tradition.', ['egypt'], ['hierarchical-scale', 'hieroglyph', 'register'], ['narmer-palette'],
    cultureRubric('sa-cid-egypt', g('composite|frontal|profile', 'hierarch|larger|scale', 'glyph|sign|pictograph'), g('egypt'), g('convention|order|maat|king|register')),
    'Ancient Egyptian. The composite view of the body, hierarchical scale, registers and hieroglyphic signs are long-lasting Egyptian conventions for depicting the king as guarantor of order.'),
  sa('sa-cid-byzantine', 'culture-id', 'A wall image shows frontal, large-eyed figures with halos in rich robes against a shimmering gold background made of small pieces. Identify the likely tradition and medium.', ['byzantine'], ['mosaic', 'tessera', 'halo-nimbus'], ['san-vitale'],
    cultureRubric('sa-cid-byz', g('gold', 'halo', 'frontal'), g('byzant|ravenna|constantinople'), g('mosaic|tesser|heaven|timeless|sacred')),
    'Byzantine mosaic. The gold-glass tesserae creating a heavenly, non-earthly space, frontal figures addressing the viewer and halos for sacred or imperial figures are typical of Byzantine church decoration such as San Vitale.'),
  sa('sa-cid-islamic', 'culture-id', 'A prayer hall has rows of columns with striped double-tier arches, a richly decorated niche in one wall, and angular inscriptions in bands—but no human figures. Identify the tradition and explain.', ['jewish-christian-islamic'], ['mihrab', 'kufic', 'aniconism'], ['cordoba-mosque'],
    cultureRubric('sa-cid-isl', g('arch', 'niche|mihrab', 'inscription|calligraph|kufic'), g('islam|umayyad|mosque|andalus'), g('qibla|prayer|direction|no figur|aniconic|word')),
    'Islamic (a mosque, like the Great Mosque of Córdoba). The niche is likely a mihrab marking the qibla; angular Kufic calligraphy and non-figural ornament fit mosque decoration, where figural imagery is avoided in sacred space.'),
  sa('sa-cid-andes', 'culture-id', 'A textile has dense blocks of color with small slits between color areas, and the vertical threads are completely hidden. A tall flaring wooden cup is displayed with it. Suggest a cultural region and techniques.', ['americas'], ['tapestry-weave', 'kero', 'warp-and-weft'], ['andean-kero'],
    cultureRubric('sa-cid-andes', g('slit|block', 'hidden|conceal', 'cup|beaker|flar'), g('andes|andean|inka|inca|wari|peru'), g('tapestry|weft|kero|qero')),
    'Likely the Andes (e.g., Wari or Inka). Slits between color areas and a concealed warp indicate tapestry weave; the flaring wooden cup is a kero used for ceremonial drinking.'),
  sa('sa-cid-etruscan', 'culture-id', 'A terra-cotta couple reclines together on a couch with smiles and animated hands, made to hold remains. Identify the culture and explain.', ['roman'], ['sarcophagus', 'terra-cotta'], ['sarcophagus-spouses'],
    cultureRubric('sa-cid-etr', g('couple|husband|wife', 'reclin|banquet|couch', 'terra|clay'), g('etrusc'), g('women|banquet|social|funerary|afterlife')),
    'Etruscan. Terra-cotta funerary sculpture of a married couple reclining together at a banquet, with archaic smiles, reflects Etruscan funerary customs and the relatively prominent role of women.'),
  sa('sa-cid-chinese-jade', 'culture-id', 'A polished green stone tube is square outside with a round hole through it and stylized faces carved on the corners. Identify the object type and culture.', ['early-china-japan'], ['cong', 'jade'], ['liangzhu-bi-cong'],
    cultureRubric('sa-cid-cong', g('square', 'round|circular', 'face|mask'), g('liangzhu|neolithic china|chinese'), g('cong|jade|ritual|burial')),
    'A cong from Neolithic China (Liangzhu culture): a jade tube with square outer form and round bore, carved with mask-like faces, found in elite burials.'),
  sa('sa-cid-insular', 'culture-id', 'A manuscript page is covered entirely with interlaced animals, spirals with three arms, and a cross hidden in the pattern. Identify the tradition and page type.', ['medieval-europe'], ['carpet-page', 'triskele'], ['lindisfarne-gospels'],
    cultureRubric('sa-cid-ins', g('interlace', 'spiral|triskele', 'cross'), g('insular|hiberno|anglo|celtic|northumbr|lindisfarne'), g('carpet|page|gospel|manuscript')),
    'Insular (Hiberno-Saxon) art, like the Lindisfarne Gospels: a carpet page with zoomorphic interlace, triskeles and a cross embedded in ornament.'),
  sa('sa-cid-mycenae', 'culture-id', 'A massive stone gateway has two animals facing a central column carved in a triangular slab above a huge lintel. Identify the culture and explain the architecture.', ['aegean-greek'], ['lintel', 'corbeled-roof', 'post-and-lintel'], ['lion-gate'],
    cultureRubric('sa-cid-myc', g('lintel', 'triang', 'animal|lion'), g('mycen'), g('reliev|corbel|guard|power|citadel')),
    'Mycenaean (the Lion Gate). Post-and-lintel gateway with a corbeled relieving triangle filled by a relief of guardian lions flanking a column—a statement of power at the citadel entrance.'),

  // ── Symbol ──
  sa('sa-sym-aten', 'symbol', 'Explain the meaning of a sun disk whose rays end in small hands in Amarna-period art.', ['egypt'], ['iconography'], ['akhenaten-family-stele'],
    symbolRubric('sa-sym-aten', g('sun|disk|disc', 'ray|hand'), g('aten', 'life|ankh|bless|give'), g('akhenaten|royal family|amarna|exclusive')),
    'It is the Aten, the sun god favored by Akhenaten. Rays ending in hands—sometimes offering ankhs—show the god giving life directly to the royal family, who act as intermediaries between the Aten and the people.'),
  sa('sa-sym-goodshepherd', 'symbol', 'Explain the image of a young man carrying a sheep on his shoulders in early Christian art.', ['jewish-christian-islamic'], ['iconography', 'religious-syncretism'], [],
    symbolRubric('sa-sym-gs', g('shepherd|sheep|lamb'), g('christ|jesus', 'care|protect|flock|salvation'), g('roman|pagan|adapt|catacomb|sarcophag|context')),
    'It is the Good Shepherd, an image of Christ caring for and saving his followers (the flock). It adapts a Greco-Roman pastoral type, so context (catacombs, sarcophagi) is needed to read it as Christian.'),
  sa('sa-sym-menorah', 'symbol', 'Explain the significance of the menorah, Torah shrine and shofar on Jewish gold glass and synagogue art.', ['jewish-christian-islamic'], ['iconography'], ['gold-glass-jewish', 'dura-europos-synagogue'],
    symbolRubric('sa-sym-men', g('menorah|lampstand', 'torah|ark|shrine'), g('temple|jerusalem', 'identity|memory|worship|holiday'), g('without figur|context|synagogue|catacomb')),
    'The seven-branched menorah recalls the lost Temple in Jerusalem; the Torah shrine represents the scriptures at the center of synagogue worship; the shofar evokes holidays. Together they assert Jewish identity and memory, often without human figures.'),
  sa('sa-sym-mudras', 'symbol', 'Explain the meanings of abhaya, dhyana and bhumisparsha mudras.', ['buddhism'], ['mudra'], ['gandharan-buddha'],
    symbolRubric('sa-sym-mud', g('hand|gesture'), g('reassur|fear not|protect', 'meditat', 'earth|witness|enlighten'), g('context|posture|combine|seated|standing')),
    'Mudras are symbolic hand gestures. Abhaya (raised palm outward) means reassurance/protection; dhyana (hands in lap) means meditation; bhumisparsha (right hand touching the ground) calls the earth to witness the Buddha’s enlightenment. Read them with posture and context.'),
  sa('sa-sym-lamassu', 'symbol', 'What does a lamassu represent, and how is it different from a griffin?', ['prehistoric-near-east'], ['lamassu-attr', 'griffin'], ['lamassu'],
    symbolRubric('sa-sym-lam', g('human', 'wing', 'bull|lion'), g('guard|protect|gate'), g('griffin|bird|eagle|difference')),
    'A lamassu is an Assyrian protective guardian with a human head, wings and a bull or lion body, placed at gateways. A griffin, by contrast, has a bird’s head on a lion’s body.'),
  sa('sa-sym-halo', 'symbol', 'Explain what a halo signals and why it cannot identify a figure on its own.', ['byzantine', 'buddhism'], ['halo-nimbus'], ['san-vitale', 'gandharan-buddha'],
    symbolRubric('sa-sym-halo', g('halo|nimbus|circle|disk'), g('holy|sacred|divine|special|status|light'), g('not unique|many|across|emperor|buddh|christ|combine|other evidence')),
    'A halo signals sacred or exalted status, often as divine light. It appears in Buddhist, Christian and Roman imperial art—even emperors like Justinian receive halos—so it must be combined with other attributes to identify a figure.'),
  sa('sa-sym-bi-banner', 'symbol', 'Explain the bi disk motif on Lady Dai’s funerary banner.', ['china-japan'], ['bi', 'funerary-art'], ['lady-dai-banner'],
    symbolRubric('sa-sym-bi', g('bi|disk|disc|jade'), g('heaven|immortal|cosmos|soul|ascen'), g('dragon|banner|tomb|funer')),
    'Dragons pass through a bi disk on the banner. The bi, a jade disk long associated with heaven, links the deceased’s soul to celestial realms and immortality within the banner’s cosmic map.'),
  sa('sa-sym-chi-rho', 'symbol', 'Explain the Chi-Rho and the jeweled cross as Christian symbols.', ['jewish-christian-islamic', 'byzantine'], ['iconography'], ['santa-pudenziana'],
    symbolRubric('sa-sym-cr', g('chi|rho|letters|cross'), g('christ|triumph|victory|salvation'), g('constantine|jewel|gold|imperial|early')),
    'The Chi-Rho combines the first two Greek letters of “Christ.” A jeweled cross (as at Santa Pudenziana) transforms an instrument of execution into a sign of triumph and salvation, reflecting imperial-era Christianity.'),

  // ── Form supports meaning ──
  sa('sa-fm-naramsin', 'form-meaning', 'How does the composition of the Victory Stele of Naram-Sin support its message?', ['prehistoric-near-east'], ['hierarchical-scale', 'stele'], ['naram-sin-stele'],
    formMeaningRubric('sa-fm-ns', g('diagonal|upward|mountain|ascend', 'larger|scale', 'horn'), g('divine|god|power|victory'), g('eye|lead|top|closer to|heaven|celestial|trampl')),
    'The upward diagonal composition leads the eye to Naram-Sin at the top, much larger than others and wearing a horned helmet, near celestial symbols. Form makes the claim: the king rises above defeated enemies toward the divine, presenting him as god-like.'),
  sa('sa-fm-pantheon', 'form-meaning', 'How does the Pantheon’s dome and oculus shape the meaning of the interior?', ['roman'], ['dome', 'central-plan'], ['pantheon'],
    formMeaningRubric('sa-fm-pan', g('dome|hemisph', 'oculus|opening|light', 'coffer'), g('heaven|cosmos|gods|universe|empire'), g('sun|move|sphere|center|order')),
    'The huge hemispherical dome and central oculus create a perfect sphere of space lit by a moving disk of sunlight. The form evokes the heavens and cosmic order, unifying the gods and Roman imperial power under one dome.'),
  sa('sa-fm-sanvitale', 'form-meaning', 'How do the Justinian and Theodora mosaics combine political and religious authority through form?', ['byzantine'], ['mosaic', 'halo-nimbus'], ['san-vitale'],
    formMeaningRubric('sa-fm-sv', g('gold', 'frontal', 'halo', 'procession|offering|gift'), g('emperor|imperial|sacred|church|authority'), g('heaven|timeless|eucharist|clergy|soldier|church and state')),
    'Frontal figures float on gold backgrounds, with halos for the rulers who carry Eucharistic offerings toward the altar. The form removes them from earthly time and places them in sacred ritual, fusing imperial and religious authority.'),
  sa('sa-fm-augustus', 'form-meaning', 'How does the Augustus of Prima Porta use form to communicate imperial ideology?', ['roman'], ['idealization', 'contrapposto', 'imperial-propaganda'], ['augustus-prima-porta'],
    formMeaningRubric('sa-fm-aug', g('youth|ideal', 'contrapposto|doryphoros', 'breastplate|cupid|gesture'), g('divine|peace|authority|power|propaganda'), g('greek|ageless|venus|parthia|address|army')),
    'Youthful idealized features and Doryphoros-like contrapposto suggest timeless perfection; the raised arm addresses the troops; the breastplate commemorates recovering standards from Parthia; Cupid points to descent from Venus. Form fuses Greek ideal with Roman political messaging.'),
  sa('sa-fm-lindisfarne', 'form-meaning', 'How does the ornament of a Lindisfarne carpet page express devotion?', ['medieval-europe'], ['carpet-page', 'bilateral-symmetry'], ['lindisfarne-gospels'],
    formMeaningRubric('sa-fm-lin', g('interlace|knot|spiral', 'cross', 'symmetr|order'), g('sacred|devotion|honor|meditat|god'), g('labor|time|slow|reward|hidden|look')),
    'Dense interlace, spirals and animals fill the page while a cross structures it. The painstaking ornament is itself an offering, and the cross emerging from complexity rewards slow meditative looking—the form turns viewing into devotion.'),
  sa('sa-fm-hagia', 'form-meaning', 'How does the architecture of Hagia Sophia create a sense of the heavenly?', ['byzantine'], ['dome', 'pendentive', 'conch'], ['hagia-sophia'],
    formMeaningRubric('sa-fm-hs', g('dome', 'window|light', 'pendentive|semidome|half'), g('heaven|divine|float|sacred'), g('float|chain|suspend|dissolve|mass|mystery')),
    'A vast dome on pendentives with a ring of windows at its base appears to float on light; semidomes expand the space. Light dissolves the sense of heavy masonry, so the architecture suggests heaven suspended above the worshippers.'),
  sa('sa-fm-standard', 'form-meaning', 'How do registers on the Standard of Ur organize meaning?', ['prehistoric-near-east'], ['register', 'hierarchical-scale'], ['standard-of-ur'],
    formMeaningRubric('sa-fm-su', g('register|band|row', 'larger|scale'), g('order|hierarch|society|king'), g('read|sequence|top|bottom|war|peace')),
    'Stacked registers separate social levels and sequence the action—from laborers and captives below to the king at top. With hierarchical scale, the layout presents society as orderly and culminating in the ruler.'),
  sa('sa-fm-sanchi', 'form-meaning', 'How does the Great Stupa at Sanchi’s form create a cosmic and ritual meaning?', ['buddhism'], ['stupa', 'finial', 'pradakshina'], ['sanchi-stupa'],
    formMeaningRubric('sa-fm-san', g('dome|hemisph|anda', 'gate|torana', 'parasol|chattra|finial'), g('cosmos|world|axis|relic|enlighten'), g('walk|circle|clockwise|center|move|path')),
    'The hemispherical dome evokes the world-mountain; the parasols form an axis linking earth and heaven; four gateways align with cardinal directions. Walking clockwise on the path lets the devotee move around a model of the cosmos centered on the Buddha’s relics.'),
];

// ── Generated define-and-example prompts for remaining terms with library examples ──
const covered = new Set(hand.flatMap((p) => p.termIds));
const generated: ShortAnswerPrompt[] = Object.values(TERM_BY_ID)
  .filter((term) => !covered.has(term.id) && term.exampleArtworkIds.length > 0 && term.origins.some((o) => o !== 'extra'))
  .map((term) => {
    const words = term.definition.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/)
      .filter((w) => w.length > 5 && !['usually', 'typically', 'especially', 'traditionally', 'between', 'within', 'another', 'something'].includes(w));
    const defConcepts = [...new Set(words)].slice(0, 3).map((w) => [w.slice(0, Math.max(5, w.length - 2))]);
    return sa(`sa-gen-${term.id}`, 'define-example', `Define ${term.term.toLowerCase().startsWith('the ') ? term.term : `“${term.term}”`} and give a relevant example, explaining the connection.`,
      term.units, [term.id], term.exampleArtworkIds,
      defineRubric(`sa-gen-${term.id}`, defConcepts, [], []),
      `${term.term}: ${term.definition} Example: see ${term.exampleArtworkIds.join(', ')} — ${term.visualCue}`,
      { acceptableExamples: term.exampleArtworkIds });
  });

export const SHORT_ANSWERS: ShortAnswerPrompt[] = [...hand, ...generated];
