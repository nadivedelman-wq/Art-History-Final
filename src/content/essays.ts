import type { EssayPrompt } from '../types';

/*
 * Essay prompts. Outlines, evidence banks and rubric details are hidden until
 * submission. Sample outlines are possibilities, not the one correct essay.
 * Rubric /25: thesis 5, specific artwork evidence 8, contextual accuracy 5,
 * comparative reasoning 5, organization 2.
 */

export const ESSAY_RUBRIC = [
  { id: 'thesis', label: 'Thesis', points: 5, description: 'A clear, arguable claim that answers the prompt and frames the comparison (not just “they are similar and different”).' },
  { id: 'evidence', label: 'Specific artwork evidence', points: 8, description: 'Names specific works and cites concrete visual details, materials and vocabulary as evidence.' },
  { id: 'context', label: 'Contextual accuracy', points: 5, description: 'Accurate cultural, religious, political or functional context. Exact dates are not required unless asked.' },
  { id: 'comparison', label: 'Comparative reasoning', points: 5, description: 'Explains WHY similarities/differences matter, rather than listing features side by side.' },
  { id: 'organization', label: 'Organization', points: 2, description: 'Logical paragraphs, topic sentences, and a conclusion that returns to the thesis.' },
] as const;

export const ESSAY_TOTAL = ESSAY_RUBRIC.reduce((s, c) => s + c.points, 0);

const g = (...groups: string[]): string[][] => groups.map((x) => x.split('|'));

export const ESSAYS: EssayPrompt[] = [
  {
    id: 'es-verism-ideal', title: 'Republican verism vs. Augustan idealization',
    prompt: 'Compare Roman Republican verism with Augustan idealization. How did each portrait strategy communicate political values?',
    units: ['roman'], artworkIds: ['republican-portrait', 'augustus-prima-porta', 'ara-pacis'], termIds: ['verism', 'idealization', 'contrapposto', 'imperial-propaganda'],
    outlines: [
      { label: 'Values-based structure', points: ['Thesis: both styles are deliberate political rhetoric—verism projects collective Republican virtue, idealization projects a single ageless ruler.', 'Verism: wrinkles/age = gravitas, experience, ancestral service.', 'Augustus: Greek ideal (Doryphoros), contrapposto, youth that never ages, Cupid → Venus.', 'Why the shift: from many elite families competing to one emperor claiming divine favor and peace.', 'Conclusion: style tracks political structure.'] },
      { label: 'Object-by-object then synthesis', points: ['Describe a Republican head closely.', 'Describe Prima Porta closely (breastplate, gesture).', 'Synthesis paragraph: audience and message.', 'Complication: verism revived later (e.g., Vespasian).'] },
    ],
    evidenceBank: [
      { artworkId: 'republican-portrait', point: 'Deep wrinkles and sunken cheeks advertise age as virtue.' },
      { artworkId: 'augustus-prima-porta', point: 'Breastplate shows recovery of standards from Parthia—diplomatic victory.' },
      { artworkId: 'augustus-prima-porta', point: 'Cupid on a dolphin alludes to descent from Venus.' },
      { artworkId: 'ara-pacis', point: 'Family procession and fertility imagery tie dynasty to peace and abundance.' },
    ],
    checks: [
      { label: 'Uses “verism” accurately', concepts: g('veris|verist', 'wrinkle|aged|age|old') },
      { label: 'Discusses idealization of Augustus', concepts: g('ideal|youth|perfect', 'augustus') },
      { label: 'Explains political values', concepts: g('gravitas|virtue|service|experience|divine|peace|propaganda|authority') },
      { label: 'Cites a specific detail of Prima Porta', concepts: g('breastplate|cupid|contrapposto|doryphoros|gesture|arm') },
    ],
    pitfalls: ['Calling verism “realistic photography.”', 'Ignoring audience or political context.', 'Listing features without explaining why they differ.'],
  },
  {
    id: 'es-authority-meso-rome', title: 'Imperial authority: Mesopotamia and Rome',
    prompt: 'Compare how imperial authority is represented in Mesopotamian and Roman art. Use at least one work from each.',
    units: ['prehistoric-near-east', 'roman'], artworkIds: ['naram-sin-stele', 'hammurabi-stele', 'lion-hunt-ashurbanipal', 'augustus-prima-porta', 'gemma-augustea'], termIds: ['hierarchical-scale', 'stele', 'imperial-propaganda', 'cameo', 'orthostat'],
    outlines: [
      { label: 'Strategies of divinity and victory', points: ['Thesis: both link rulers to the divine and to victory, but Mesopotamian works use scale and divine attributes on public monuments while Roman works blend Greek idealism and allegory.', 'Naram-Sin: horned helmet, ascent, hierarchical scale.', 'Hammurabi: law sanctioned by Shamash.', 'Gemma Augustea: Augustus as Jupiter with personifications.', 'Prima Porta: idealized body, peace via diplomacy.', 'Audience differences: public stele vs. elite cameo.'] },
    ],
    evidenceBank: [
      { artworkId: 'naram-sin-stele', point: 'King wears a horned helmet—a divine attribute—and towers over enemies.' },
      { artworkId: 'hammurabi-stele', point: 'King receives authority from the seated sun god Shamash.' },
      { artworkId: 'lion-hunt-ashurbanipal', point: 'Royal lion hunt shows king controlling chaos.' },
      { artworkId: 'gemma-augustea', point: 'Augustus enthroned like Jupiter; lower register shows captives and a trophy.' },
    ],
    checks: [
      { label: 'Mesopotamian example with details', concepts: g('naram|hammurabi|ashurbanipal|assyria', 'horn|scale|shamash|lion') },
      { label: 'Roman example with details', concepts: g('augustus|gemma|prima porta|ara pacis', 'ideal|jupiter|cupid|breastplate|personif') },
      { label: 'Divine association compared', concepts: g('divin|god|jupiter|shamash|horn') },
      { label: 'Audience/medium discussed', concepts: g('public|audience|elite|stele|cameo|viewer') },
    ],
    pitfalls: ['Describing works without comparing.', 'Treating all “authority” as identical across cultures.'],
  },
  {
    id: 'es-funerary-egypt-han', title: 'Funerary imagery: Egypt and Han China',
    prompt: 'Compare Egyptian and Han Chinese funerary imagery. What did each culture believe art could do for the dead?',
    units: ['egypt', 'china-japan', 'early-china-japan'], artworkIds: ['standing-hippopotamus', 'lady-dai-banner', 'terracotta-army'], termIds: ['funerary-art', 'faience', 'bi'],
    outlines: [
      { label: 'Function-based', points: ['Thesis: both use art to secure the afterlife—Egyptian objects magically provision/protect, while the Lady Dai banner maps a cosmic journey.', 'Hippo: faience, marsh plants = regeneration; broken legs neutralize danger.', 'Lady Dai banner: heaven/earth/underworld; bi disk; portrait of deceased.', '(Optional) Terracotta Army as Qin precedent: protection and continuity of power.', 'Conclusion: images as active agents, not just commemoration.'] },
    ],
    evidenceBank: [
      { artworkId: 'standing-hippopotamus', point: 'Lotus and water plants painted on the body link it to the Nile marsh and rebirth.' },
      { artworkId: 'lady-dai-banner', point: 'Three zones of the cosmos; dragons pass through a bi disk.' },
      { artworkId: 'terracotta-army', point: 'Life-size soldiers protect the emperor in the afterlife.' },
    ],
    checks: [
      { label: 'Egyptian example', concepts: g('hippo|egypt|tomb|faience|nefertiti|akhenaten') },
      { label: 'Han example', concepts: g('lady dai|mawangdui|banner|han') },
      { label: 'Afterlife belief explained', concepts: g('afterlife|soul|rebirth|immortal|heaven|underworld|journey') },
    ],
    pitfalls: ['Assuming identical beliefs.', 'Forgetting that the banner is painted silk, not a relief.'],
  },
  {
    id: 'es-sacred-architecture', title: 'Sacred architecture and ritual: stupa and church',
    prompt: 'Explain how sacred architecture shapes ritual in Buddhist stupas and Christian churches.',
    units: ['buddhism', 'jewish-christian-islamic', 'byzantine'], artworkIds: ['sanchi-stupa', 'borobudur', 'hagia-sophia', 'san-vitale'], termIds: ['stupa', 'pradakshina', 'basilica', 'nave', 'apse', 'central-plan', 'ambulatory'],
    outlines: [
      { label: 'Movement vs. assembly', points: ['Thesis: stupas choreograph circular movement around a solid relic center; churches gather a congregation inside and direct attention to an altar.', 'Sanchi: solid dome, railing, gateways, clockwise path.', 'Borobudur: ascending galleries with narratives—mandala.', 'Basilica: axis narthex→nave→apse; altar focus.', 'Central plan (San Vitale) and domes: vertical axis to heaven.', 'Conclusion: architecture as ritual script.'] },
    ],
    evidenceBank: [
      { artworkId: 'sanchi-stupa', point: 'Pradakshina path between dome and railing.' },
      { artworkId: 'borobudur', point: 'Pilgrims ascend past narrative reliefs toward the summit.' },
      { artworkId: 'hagia-sophia', point: 'Dome floating on light pulls attention upward.' },
      { artworkId: 'san-vitale', point: 'Ambulatory around an octagonal core.' },
    ],
    checks: [
      { label: 'Circumambulation explained', concepts: g('pradakshina|circumambul|clockwise|walk around') },
      { label: 'Church plan vocabulary', concepts: g('nave|apse|narthex|basilica|ambulatory|central') },
      { label: 'Ritual linked to form', concepts: g('ritual|worship|liturg|procession|congregat|devotion') },
    ],
    pitfalls: ['Saying people go inside a stupa to worship.', 'Not connecting plan to movement.'],
  },
  {
    id: 'es-jci-strategies', title: 'Jewish, Christian and Islamic visual strategies',
    prompt: 'Compare Jewish, Christian and Islamic visual strategies in sacred contexts without treating aniconism as absolute.',
    units: ['jewish-christian-islamic'], artworkIds: ['dura-europos-synagogue', 'gold-glass-jewish', 'santa-pudenziana', 'cordoba-mosque'], termIds: ['aniconism', 'iconography', 'mural', 'mosaic', 'mihrab', 'kufic'],
    outlines: [
      { label: 'Spectrum of image use', points: ['Thesis: all three adapted Roman visual languages, but chose different focal points—narrative (Dura), symbolic objects (gold glass), imperial Christ (Pudenziana), word and pattern (Córdoba).', 'Dura-Europos: figural biblical narrative—challenges “aniconic Judaism.”', 'Gold glass: menorah, Torah shrine—symbols instead of figures.', 'Santa Pudenziana: Christ as emperor-teacher.', 'Córdoba: Kufic calligraphy, geometry, mihrab—aniconic in mosque but not all Islamic art.', 'Conclusion: context determines image use.'] },
    ],
    evidenceBank: [
      { artworkId: 'dura-europos-synagogue', point: 'Moses and Exodus scenes painted around the Torah niche.' },
      { artworkId: 'gold-glass-jewish', point: 'Torah ark, menorahs, shofar, lulav/etrog.' },
      { artworkId: 'santa-pudenziana', point: 'Christ enthroned in gold toga among apostles; jeweled cross.' },
      { artworkId: 'cordoba-mosque', point: 'Mihrab with mosaics and Kufic inscriptions; no figures.' },
    ],
    checks: [
      { label: 'Aniconism qualified (not absolute)', concepts: g('not absolute|not universal|context|despite|figural|dura') },
      { label: 'Jewish example', concepts: g('dura|synagogue|menorah|gold glass|torah') },
      { label: 'Christian example', concepts: g('pudenziana|christ|apse|good shepherd|sarcophag') },
      { label: 'Islamic example', concepts: g('cordoba|córdoba|mihrab|kufic|calligraph|mosque') },
    ],
    pitfalls: ['Claiming Jewish or Islamic art never shows figures.', 'Treating three traditions as isolated (ignore shared Roman roots).'],
  },
  {
    id: 'es-vienna-lindisfarne', title: 'Materials and authority: Vienna Genesis and Lindisfarne',
    prompt: 'Compare how materials and ornament convey authority in the Vienna Genesis and the Lindisfarne Gospels.',
    units: ['medieval-europe', 'byzantine'], artworkIds: ['vienna-genesis', 'lindisfarne-gospels'], termIds: ['vellum', 'illumination', 'carpet-page', 'continuous-narrative', 'manuscript'],
    outlines: [
      { label: 'Narrative vs. ornament', points: ['Thesis: both make the sacred text precious, but Vienna Genesis uses imperial purple and narrative illustration, while Lindisfarne uses labor-intensive abstract ornament.', 'Purple vellum + silver ink → imperial associations.', 'Continuous narrative (Rebecca twice).', 'Lindisfarne carpet pages, interlace, triskeles.', 'Who made/used them; monastic vs. elite.', 'Conclusion.'] },
    ],
    evidenceBank: [
      { artworkId: 'vienna-genesis', point: 'Purple-dyed vellum with silver text.' },
      { artworkId: 'vienna-genesis', point: 'Rebecca shown twice—continuous narrative.' },
      { artworkId: 'lindisfarne-gospels', point: 'Carpet page with cross embedded in interlace.' },
    ],
    checks: [
      { label: 'Material discussed', concepts: g('purple|vellum|silver|gold|pigment|parchment') },
      { label: 'Narrative technique', concepts: g('continuous|narrat|rebecca') },
      { label: 'Ornament discussed', concepts: g('carpet|interlace|spiral|triskele|ornament') },
    ],
    pitfalls: ['Forgetting to say why materials signal authority.'],
  },
  {
    id: 'es-basilica-central', title: 'Basilica vs. central-plan worship spaces',
    prompt: 'Compare basilica and central-plan worship spaces. How does each plan shape the worshipper’s experience?',
    units: ['byzantine', 'jewish-christian-islamic', 'roman'], artworkIds: ['san-vitale', 'hagia-sophia', 'pantheon', 'santa-pudenziana'], termIds: ['basilica', 'central-plan', 'nave', 'aisle', 'apse', 'ambulatory', 'dome', 'pendentive'],
    outlines: [
      { label: 'Horizontal vs. vertical axis', points: ['Thesis: basilicas create a processional horizontal axis toward the altar; central plans create a vertical axis toward a dome/heaven; Hagia Sophia fuses both.', 'Basilica parts and Roman origin.', 'San Vitale octagon + ambulatory.', 'Pantheon precedent.', 'Hagia Sophia: dome on pendentives over a longitudinal space.'] },
    ],
    evidenceBank: [
      { point: 'Basilica: narthex → nave → apse; aisles separated by colonnades; clerestory light.' },
      { artworkId: 'san-vitale', point: 'Octagonal plan with ambulatory and apse.' },
      { artworkId: 'hagia-sophia', point: 'Central dome on pendentives with semidomes extending longitudinal axis.' },
    ],
    checks: [
      { label: 'Basilica vocabulary', concepts: g('nave|aisle|apse|clerestory|narthex') },
      { label: 'Central plan example', concepts: g('san vitale|pantheon|octagon|central') },
      { label: 'Experience explained', concepts: g('axis|procession|upward|heaven|light|altar|movement') },
    ],
    pitfalls: ['Calling Hagia Sophia purely central-plan without qualification.'],
  },
  {
    id: 'es-byz-iconoclasm', title: 'Byzantine imagery and iconoclasm',
    prompt: 'Analyze Byzantine religious imagery and the iconoclasm controversies. Why were images so powerful—and so contested?',
    units: ['byzantine'], artworkIds: ['san-vitale', 'hagia-sophia'], termIds: ['iconoclasm', 'aniconism', 'mosaic', 'halo-nimbus'],
    outlines: [
      { label: 'Power of presence', points: ['Thesis: Byzantine images were understood as channels to the holy—precisely why opponents feared idolatry.', 'Formal features: frontality, gold grounds, large eyes—presence.', 'San Vitale: imperial and sacred authority.', 'Iconoclasm: arguments, destruction, restoration (843).', 'Post-iconoclast images (e.g., in Hagia Sophia).'] },
    ],
    evidenceBank: [
      { artworkId: 'san-vitale', point: 'Haloed emperor and empress in eternal gold space.' },
      { artworkId: 'hagia-sophia', point: 'Figural mosaics largely date after the restoration of images.' },
      { point: 'Iconophiles argued veneration passes to the prototype; iconoclasts feared idolatry.' },
    ],
    checks: [
      { label: 'Defines iconoclasm accurately', concepts: g('iconoclas', 'destr|ban|prohibit|reject') },
      { label: 'Explains theological stakes', concepts: g('idol|veneration|prototype|worship|presence|holy') },
      { label: 'Formal analysis of an image', concepts: g('gold|frontal|halo|eyes|mosaic') },
    ],
    pitfalls: ['Confusing iconoclasm with aniconism.'],
  },
  {
    id: 'es-narrative-ur', title: 'Narrative strategies: Standard of Ur and a later religious work',
    prompt: 'Compare narrative strategies in the Standard of Ur and a later religious artwork of your choice (e.g., Vienna Genesis, Borobudur reliefs, Dura-Europos).',
    units: ['prehistoric-near-east', 'medieval-europe', 'buddhism', 'jewish-christian-islamic'], artworkIds: ['standard-of-ur', 'vienna-genesis', 'borobudur', 'dura-europos-synagogue'], termIds: ['register', 'pictorial-narrative', 'continuous-narrative', 'hierarchical-scale'],
    outlines: [
      { label: 'Structure of time', points: ['Thesis: registers order a social hierarchy and sequence; continuous narrative compresses time around one protagonist.', 'Standard of Ur registers and scale.', 'Vienna Genesis: Rebecca twice.', 'Or Borobudur: narratives read while walking.', 'What each strategy asks of the viewer.'] },
    ],
    evidenceBank: [
      { artworkId: 'standard-of-ur', point: 'Three registers per side; king larger.' },
      { artworkId: 'vienna-genesis', point: 'Same figure shown twice in one scene.' },
      { artworkId: 'borobudur', point: 'Reliefs viewed during clockwise ascent.' },
    ],
    checks: [
      { label: 'Register discussed', concepts: g('register|band') },
      { label: 'Later work with narrative strategy', concepts: g('continuous|genesis|rebecca|borobudur|dura|sequence') },
      { label: 'Viewer experience', concepts: g('read|viewer|walk|sequence|time') },
    ],
    pitfalls: ['Merely retelling the story.'],
  },
  {
    id: 'es-orders', title: 'Greek and Roman architectural orders',
    prompt: 'Compare Greek and Roman uses of the classical orders. How did the Romans adapt Greek forms?',
    units: ['aegean-greek', 'roman'], artworkIds: ['temple-of-hera-i', 'siphnian-treasury', 'pantheon', 'colosseum'], termIds: ['classical-orders', 'doric', 'ionic', 'corinthian', 'tuscan', 'engaged-column', 'entasis', 'capital'],
    outlines: [
      { label: 'Structure vs. decoration', points: ['Thesis: Greeks used orders as structural post-and-lintel systems; Romans often applied them decoratively over concrete and arches.', 'Temple of Hera I: Doric peristyle, entasis.', 'Siphnian Treasury: Ionic, caryatids.', 'Colosseum: engaged Tuscan/Ionic/Corinthian.', 'Pantheon: Greek-style porch + Roman dome.'] },
    ],
    evidenceBank: [
      { artworkId: 'temple-of-hera-i', point: 'Doric columns with strong entasis bear real loads.' },
      { artworkId: 'colosseum', point: 'Engaged columns stack orders decoratively on arcades.' },
      { artworkId: 'pantheon', point: 'Corinthian portico grafted to concrete rotunda.' },
    ],
    checks: [
      { label: 'Identifies orders by capital', concepts: g('doric|ionic|corinthian|tuscan', 'capital|volute|acanthus') },
      { label: 'Roman adaptation', concepts: g('engaged|concrete|arch|decorat|stack') },
    ],
    pitfalls: ['Mixing up volutes and acanthus.'],
  },
  {
    id: 'es-precious-materials', title: 'Precious materials and status: Etruscan and medieval',
    prompt: 'Explain how precious materials communicate status in Etruscan and early medieval objects.',
    units: ['roman', 'medieval-europe'], artworkIds: ['regolini-galassi-fibula', 'sutton-hoo-clasps'], termIds: ['granulation', 'repousse', 'cloisonne', 'fibula', 'inlay', 'funerary-art'],
    outlines: [
      { label: 'Technique + trade', points: ['Thesis: both burials display power via rare materials and virtuoso techniques that advertise wealth and far-reaching connections.', 'Fibula: gold, granulation, repoussé, Orientalizing animals.', 'Sutton Hoo: garnet cloisonné, millefiori, symmetry, boars.', 'Burial context and audience.'] },
    ],
    evidenceBank: [
      { artworkId: 'regolini-galassi-fibula', point: 'Granulated ducks and repoussé lions in gold.' },
      { artworkId: 'sutton-hoo-clasps', point: 'Imported garnets set in cloisonné cells.' },
    ],
    checks: [
      { label: 'Technique vocabulary', concepts: g('granulation|repouss|cloison|inlay') },
      { label: 'Trade/connection', concepts: g('trade|import|network|near east|foreign|exchange') },
      { label: 'Burial context', concepts: g('burial|tomb|grave|funer') },
    ],
    pitfalls: ['Describing techniques inaccurately (e.g., granulation as hammering).'],
  },
  {
    id: 'es-textile-ceramic', title: 'Textile and ceramic imagery: Americas and East Asia',
    prompt: 'Compare textile and/or ceramic imagery in the Americas and East Asia.',
    units: ['americas', 'early-china-japan', 'china-japan'], artworkIds: ['paracas-textile', 'andean-kero', 'majiayao-guan', 'dogu'], termIds: ['tapestry-weave', 'warp-and-weft', 'kero', 'low-fire', 'zoomorphic'],
    outlines: [
      { label: 'Medium shapes imagery', points: ['Thesis: weaving’s grid encourages repetition and geometry, while painted ceramic surfaces allow flowing line; both carry ritual meaning.', 'Paracas: repeated figures, embroidery.', 'Kero: paired drinking, bands.', 'Majiayao: spirals.', 'Dogū: ritual breakage.'] },
    ],
    evidenceBank: [
      { artworkId: 'paracas-textile', point: 'Repeating embroidered supernatural figures.' },
      { artworkId: 'majiayao-guan', point: 'Swirling spirals on upper body of jar.' },
      { artworkId: 'andean-kero', point: 'Paired cups for ritual reciprocity.' },
    ],
    checks: [
      { label: 'Textile vocabulary', concepts: g('warp|weft|tapestry|embroider') },
      { label: 'Ceramic vocabulary', concepts: g('low-fire|low fire|earthenware|clay|terra') },
      { label: 'Ritual function', concepts: g('ritual|burial|ceremon|chicha') },
    ],
    pitfalls: ['Calling Paracas mantles tapestry.'],
  },
  {
    id: 'es-scroll-manuscript', title: 'Handscroll vs. manuscript viewing',
    prompt: 'Compare the viewing experience of an East Asian handscroll and a medieval manuscript.',
    units: ['china-japan', 'medieval-europe'], artworkIds: ['genji-scroll', 'lindisfarne-gospels', 'vienna-genesis'], termIds: ['handscroll', 'folio', 'manuscript', 'illumination', 'onna-e'],
    outlines: [
      { label: 'Time and intimacy', points: ['Thesis: both are intimate, handheld, sequential formats, but the handscroll unfolds continuously while the codex divides content into discrete pages.', 'Genji: right-to-left unrolling, alternating text/image.', 'Lindisfarne: page turning; carpet page pauses.', 'Audience: court vs. monastic/liturgical.'] },
    ],
    evidenceBank: [
      { artworkId: 'genji-scroll', point: 'Text and image alternate; roofless interiors.' },
      { artworkId: 'lindisfarne-gospels', point: 'Folios with carpet pages before Gospels.' },
    ],
    checks: [
      { label: 'Format vocabulary', concepts: g('handscroll|scroll|unroll', 'folio|page|codex|manuscript') },
      { label: 'Viewing experience', concepts: g('sequen|intimate|private|time|unfold|turn') },
    ],
    pitfalls: ['Ignoring physical format.'],
  },
  {
    id: 'es-buddha-bodhisattva', title: 'Buddha vs. bodhisattva imagery',
    prompt: 'Compare how Buddhas and bodhisattvas are visually distinguished and what those differences mean.',
    units: ['buddhism'], artworkIds: ['gandharan-buddha', 'borobudur'], termIds: ['bodhisattva', 'ushnisha', 'urna', 'mudra', 'halo-nimbus'],
    outlines: [
      { label: 'Renunciation vs. engagement', points: ['Thesis: Buddhas show renunciation through monastic dress and marks; bodhisattvas’ princely ornaments signal compassionate engagement with the world.', 'Buddha marks: ushnisha, urna, robe, elongated lobes.', 'Bodhisattva: jewelry, crown, turban.', 'Mudras and halos shared—not decisive alone.'] },
    ],
    evidenceBank: [
      { artworkId: 'gandharan-buddha', point: 'Plain robe, ushnisha, urna, empty stretched lobes.' },
      { point: 'Gandharan bodhisattvas wear turbans, necklaces and amulets.' },
    ],
    checks: [
      { label: 'Buddha marks', concepts: g('ushnisha|urna|robe|earlobe') },
      { label: 'Bodhisattva ornament', concepts: g('jewel|crown|princ|ornament|turban') },
      { label: 'Meaning explained', concepts: g('renunci|compassion|help|delay|enlighten') },
    ],
    pitfalls: ['Treating the halo as decisive.'],
  },
  {
    id: 'es-remembrance', title: 'Art and remembrance across three cultures',
    prompt: 'Discuss how art serves remembrance of the dead in three different cultures.',
    units: ['aegean-greek', 'roman', 'egypt', 'china-japan'], artworkIds: ['anavysos-kouros', 'geometric-krater', 'sarcophagus-spouses', 'lady-dai-banner', 'treasury-of-atreus'], termIds: ['funerary-art', 'sarcophagus', 'tumulus', 'tholos'],
    outlines: [
      { label: 'Three modes', points: ['Thesis: remembrance can idealize (kouros), perpetuate social bonds (Etruscan couple), or map an afterlife journey (Lady Dai).', 'Kouros inscription asks viewers to mourn.', 'Spouses banquet forever.', 'Banner as cosmic map.', 'Optional: Mycenaean tholos and tumulus.'] },
    ],
    evidenceBank: [
      { artworkId: 'anavysos-kouros', point: 'Inscription: stop and mourn Kroisos, killed in battle.' },
      { artworkId: 'sarcophagus-spouses', point: 'Couple reclines at an eternal banquet.' },
      { artworkId: 'lady-dai-banner', point: 'Portrait of Lady Dai within cosmic zones.' },
    ],
    checks: [
      { label: 'Three cultures', concepts: g('greek|kouros|geometric', 'etrusc|spouses', 'han|lady dai|egypt') },
      { label: 'Remembrance explained', concepts: g('memory|remember|commemor|mourn|afterlife') },
    ],
    pitfalls: ['Only two cultures.'],
  },
  {
    id: 'es-formal-vs-icon', title: 'Formal vs. iconographic analysis',
    prompt: 'Compare formal and iconographic analysis using two works. What does each method reveal or miss?',
    units: ['prehistoric-near-east', 'buddhism', 'byzantine'], artworkIds: ['gandharan-buddha', 'san-vitale', 'naram-sin-stele'], termIds: ['formal-analysis', 'iconography', 'line', 'color', 'space'],
    outlines: [
      { label: 'Method comparison', points: ['Thesis: formal analysis explains how a work affects viewers; iconography explains what its symbols signify—strong interpretation needs both.', 'Formal reading of San Vitale (gold, frontality, space).', 'Iconographic reading of a Gandharan Buddha (urna, ushnisha, mudra).', 'Swap: what each misses.'] },
    ],
    evidenceBank: [
      { artworkId: 'san-vitale', point: 'Flat gold space and frontal figures (formal) vs. halos and Eucharistic vessels (iconographic).' },
      { artworkId: 'gandharan-buddha', point: 'Drapery folds/line (formal) vs. ushnisha, urna (iconographic).' },
    ],
    checks: [
      { label: 'Formal vocabulary', concepts: g('line|color|value|space|texture|form|composition') },
      { label: 'Iconographic vocabulary', concepts: g('symbol|attribute|iconograph|meaning') },
      { label: 'Evaluates methods', concepts: g('reveal|miss|limit|both|combine') },
    ],
    pitfalls: ['Defining methods without applying them.'],
  },
];
