import type { Theme } from './keyArtworks';

/*
 * Model plans for the final's long essay (one big theme, at least three artworks,
 * intro + thesis + body + conclusion). All seven themes are covered by the same
 * six "any-theme kit" artworks, so you only need to learn six works well.
 * General study material: adjust to what your lecture emphasized.
 */

export const ESSAY_KIT = ['san-vitale', 'terracotta-army', 'sutton-hoo-clasps', 'gandharan-buddha', 'lady-dai-banner', 'cordoba-mosque'];

export interface BodyPlan {
  artworkId: string;
  /** Topic sentence: the artwork + the claim it supports. */
  topic: string;
  /** Specific things you can SEE or know about the object (your evidence). */
  details: string[];
  /** Why the details matter for the theme (the "so what"). */
  soWhat: string;
}

export interface EssayPlan {
  theme: Theme;
  /** Opening sentence for the introduction. */
  hook: string;
  /** What the theme is really asking. */
  meaning: string;
  thesis: string;
  body: BodyPlan[];
  conclusion: string;
  /** Words that show you're on topic; used to check your thesis. */
  keywords: RegExp;
}

export const ESSAY_PLANS: EssayPlan[] = [
  {
    theme: 'Funerary art',
    hook: 'Many of the most spectacular artworks of the ancient world were never meant to be seen by the living: they were made for the dead.',
    meaning: 'Art made for death and burial: what people believed about the afterlife, and how the dead person’s status was carried into it.',
    thesis: 'Across cultures, funerary art was made not only to honor the dead but to carry their status and identity into the afterlife: the Terracotta Army, Lady Dai’s funeral banner and the Sutton Hoo ship burial each use costly materials and images of power to secure the dead person’s place in the next world.',
    body: [
      { artworkId: 'terracotta-army', topic: 'The Terracotta Army shows a ruler planning to keep his power after death.',
        details: ['Thousands of life-size soldiers, horses and chariots buried in pits by the tomb of Qin Shi Huangdi (c. 221–210 BCE)', 'Originally painted, armed with real bronze weapons; faces individually finished'],
        soWhat: 'An entire army was buried to guard and serve the emperor in the afterlife: death does not end his rule.' },
      { artworkId: 'lady-dai-banner', topic: 'Lady Dai’s banner was made to guide an elite woman’s soul.',
        details: ['T-shaped painted silk laid over her innermost coffin at Mawangdui (Han dynasty, c. 168 BCE)', 'Three zones: heaven at the top (sun with crow, moon with toad, dragons), Lady Dai with attendants in the middle, the underworld below'],
        soWhat: 'The banner maps the journey of the soul through the Han cosmos, and the luxury silk shows her family’s rank.' },
      { artworkId: 'sutton-hoo-clasps', topic: 'The Sutton Hoo clasps were buried with a leader to display his status forever.',
        details: ['Gold shoulder clasps with garnet cloisonné and millefiori glass, interlocking boars at the ends', 'Found in a 7th-century ship burial full of treasure and weapons, often linked to King Rædwald'],
        soWhat: 'Burying a whole ship of treasure tells the community, and the afterlife, that this was a king.' },
    ],
    conclusion: 'From Qin China to Han China to Anglo-Saxon England, funerary art looks forward as much as back: each burial equips the dead with power, protection and a map of the next world, and in doing so shows what each society valued most.',
    keywords: /funer|death|dead|afterlife|tomb|burial|buried|grave/i,
  },
  {
    theme: 'Power & leadership',
    hook: 'Rulers have always needed more than armies to stay in power; they also needed images that made their authority look natural.',
    meaning: 'How rulers used art to show, justify and spread their authority (propaganda, divine right, wealth).',
    thesis: 'Rulers used art to make their power look permanent and sacred: Justinian’s mosaic at San Vitale, the First Emperor’s Terracotta Army and the Sutton Hoo clasps each turn expensive materials and carefully staged images into proof that their owners deserved to rule.',
    body: [
      { artworkId: 'san-vitale', topic: 'At San Vitale, Justinian’s mosaic presents imperial power as holy.',
        details: ['Justinian in purple with a halo, carrying the paten (bread dish) for the Eucharist (Ravenna, 547)', 'Flanked by clergy (Bishop Maximianus) and soldiers with a Chi-Rho shield; Theodora opposite with a chalice'],
        soWhat: 'Church, state and army stand together around the emperor, and the halo makes his rule look approved by God, even though he never visited Ravenna.' },
      { artworkId: 'terracotta-army', topic: 'The Terracotta Army shows power as the ability to command people and resources.',
        details: ['Thousands of life-size, painted soldiers with real bronze weapons', 'Made right after Qin unified China, from standardized mold-made parts'],
        soWhat: 'Only a ruler who controlled a unified state’s enormous labor force could make this; the army itself is a display of power.' },
      { artworkId: 'sutton-hoo-clasps', topic: 'The Sutton Hoo clasps are royal regalia.',
        details: ['Gold with garnet cloisonné and millefiori glass', 'Worn on the shoulders of a ceremonial garment; buried in a lavish ship burial'],
        soWhat: 'Rare, glittering materials worn on the body announced the wearer’s rank to everyone who saw him.' },
    ],
    conclusion: 'Whether in Byzantium, Qin China or Anglo-Saxon England, leaders relied on art to make authority visible: images and materials did the work of persuading people that power was natural, rich and sacred.',
    keywords: /power|ruler|rule|leader|emperor|king|authority|propaganda/i,
  },
  {
    theme: 'Emerging empires',
    hook: 'When new empires took shape, they faced the problem of holding many lands and peoples together, and art was one of their answers.',
    meaning: 'Art made as new empires formed or expanded: how art helped unify territory, people and identity.',
    thesis: 'As new empires formed, art became a tool for holding vast territories together: the Terracotta Army, the Gandharan Buddha and the mosaics of San Vitale each show a growing state using a shared visual language (armies, religion and imperial portraits) to project unity and control.',
    body: [
      { artworkId: 'terracotta-army', topic: 'The Terracotta Army was made as Qin became China’s first unified empire.',
        details: ['Standardized mold-made body parts assembled and then individually finished', 'Organized in military formations by the tomb of the first emperor'],
        soWhat: 'Standardization in the sculptures mirrors the standardized new state (weights, script, coins): one empire, one system.' },
      { artworkId: 'gandharan-buddha', topic: 'The Gandharan Buddha reflects the Kushan empire that linked many cultures.',
        details: ['Gray schist; wavy hair and heavy toga-like drapery in Greco-Roman style', 'Buddhist marks: ushnisha, urna, long earlobes'],
        soWhat: 'The Kushan empire controlled routes between Rome, India and China, and its art merges their visual languages.' },
      { artworkId: 'san-vitale', topic: 'San Vitale celebrates Justinian’s reconquest of Italy.',
        details: ['Mosaics of Justinian and Theodora in the apse of a church in Ravenna (547)', 'Emperor with halo among clergy and soldiers'],
        soWhat: 'The images make a far-away emperor present in newly reconquered territory, claiming it for the Byzantine Empire.' },
    ],
    conclusion: 'New empires needed more than armies: through standardized sculpture, blended styles and portraits of absent rulers, art helped turn conquered lands into a single imagined empire.',
    keywords: /empire|imperial|unif|conquer|expan|state|territor/i,
  },
  {
    theme: 'Trade routes',
    hook: 'The Silk Road and the Mediterranean carried more than silk, spices and gems; they carried images, techniques and beliefs.',
    meaning: 'How exchange of goods, people and ideas (Silk Road, Mediterranean) shaped art: imported materials, mixed styles, spread of religions.',
    thesis: 'Trade routes moved not only goods but styles and beliefs, and art records that exchange: the Gandharan Buddha blends Buddhism with Greco-Roman sculpture, the Sutton Hoo clasps set imported garnets in Anglo-Saxon gold, and the Great Mosque of Córdoba combines Roman columns and Byzantine mosaics in an Islamic sacred space.',
    body: [
      { artworkId: 'gandharan-buddha', topic: 'The Gandharan Buddha shows the Silk Road in a single sculpture.',
        details: ['Wavy hair, idealized face and toga-like drapery from Greco-Roman art', 'Buddhist signs: ushnisha, urna, stretched earlobes'],
        soWhat: 'Gandhara sat where trade routes met, so a Buddhist subject took on a Greco-Roman look: style traveled with merchants.' },
      { artworkId: 'sutton-hoo-clasps', topic: 'The Sutton Hoo clasps were made from materials that traveled thousands of miles.',
        details: ['Garnets, probably imported from far away (likely South Asia), cut to fit gold cloisonné cells', 'Buried with Mediterranean objects in the ship burial'],
        soWhat: 'Even early medieval England was linked to long-distance trade, and owning imported treasures proved a leader’s reach.' },
      { artworkId: 'cordoba-mosque', topic: 'The Great Mosque of Córdoba is built from Mediterranean exchange.',
        details: ['Reused Roman and Visigothic columns under double-tiered horseshoe arches of red brick and white stone', 'Mihrab with gold mosaics made with help from Byzantine craftsmen'],
        soWhat: 'An Umayyad mosque in Spain draws on Roman, Visigothic and Byzantine sources, showing how connected the Mediterranean was.' },
    ],
    conclusion: 'Along the Silk Road and across the Mediterranean, art became a record of contact: materials, techniques and styles crossed borders, and new hybrid forms were the result.',
    keywords: /trade|route|silk road|exchange|import|travel|merchant|contact/i,
  },
  {
    theme: 'Religion',
    hook: 'Religions ask believers to imagine things they cannot see, and art gives those beliefs a visible form.',
    meaning: 'How art serves belief: making the sacred visible, shaping worship and ritual, teaching stories.',
    thesis: 'Religious art makes the invisible visible and shapes how believers worship: San Vitale’s shimmering mosaics, the Gandharan Buddha’s calm human body and the endless arches of the Great Mosque of Córdoba each use form and material to guide worshippers toward the sacred.',
    body: [
      { artworkId: 'san-vitale', topic: 'San Vitale’s mosaics turn the church into a vision of heaven.',
        details: ['Gold and glass tesserae set at angles to catch light; flat, frontal figures on gold ground', 'Justinian and Theodora bring the bread and wine of the Eucharist'],
        soWhat: 'The glittering, otherworldly space and the rulers’ part in the liturgy make the Christian ritual feel divine.' },
      { artworkId: 'gandharan-buddha', topic: 'The Gandharan Buddha gives the Buddha a human form for devotion.',
        details: ['Among the first images of the Buddha as a person rather than a symbol', 'Ushnisha (wisdom), urna, long earlobes (renounced princely jewelry), calm face'],
        soWhat: 'Each mark teaches who the Buddha is, and a human figure invites personal devotion.' },
      { artworkId: 'cordoba-mosque', topic: 'The Great Mosque of Córdoba shapes communal prayer.',
        details: ['Hypostyle hall: a forest of columns with red-and-white horseshoe arches', 'Mihrab niche on the qibla wall, facing Mecca, with gold mosaics'],
        soWhat: 'The repeating arches create a vast, unified space for the community, and everything orients prayer toward Mecca, without figural images.' },
    ],
    conclusion: 'Christian, Buddhist and Islamic art took very different forms (figures in mosaic, a human Buddha, an aniconic forest of arches), but each was designed to bring worshippers closer to the sacred.',
    keywords: /relig|sacred|divine|god|worship|belief|faith|holy|spiritual/i,
  },
  {
    theme: 'Materials',
    hook: 'What an artwork is made of can say as much as what it shows.',
    meaning: 'Why the materials matter: cost, rarity, durability, symbolic meaning, and what they say about the patron.',
    thesis: 'The materials of a work carry meaning, not just its images: the glass and gold tesserae of San Vitale, the gold and garnet of the Sutton Hoo clasps and the silk of Lady Dai’s banner were chosen because their cost and qualities announced power and sacredness.',
    body: [
      { artworkId: 'san-vitale', topic: 'At San Vitale, glass and gold make the walls glow.',
        details: ['Tesserae of colored glass and gold leaf backed by glass', 'Set at slight angles so they shimmer as light and viewers move'],
        soWhat: 'The material creates a heavenly, immaterial light that matches the church’s sacred purpose and the rulers’ splendor.' },
      { artworkId: 'sutton-hoo-clasps', topic: 'The Sutton Hoo clasps get their meaning from precious, imported materials.',
        details: ['Gold, garnet cloisonné and millefiori glass', 'Garnets likely imported from far away'],
        soWhat: 'Rarity and long-distance origin made these materials signs of wealth and royal status.' },
      { artworkId: 'lady-dai-banner', topic: 'Lady Dai’s banner is painted on luxurious silk.',
        details: ['Painted silk, T-shaped, laid over the coffin', 'Found with lacquerware and fine textiles in her tomb'],
        soWhat: 'Silk was a costly, prestigious material, fitting for an object meant to guide an elite soul.' },
    ],
    conclusion: 'From glass and gold to garnet and silk, materials were never neutral: they made art sparkle, last and impress, and they told viewers how important the patron or the sacred subject was.',
    keywords: /material|gold|silk|glass|stone|marble|garnet|precious|luxury|rare/i,
  },
  {
    theme: 'Processes of making',
    hook: 'Behind every great artwork is a process: workshops, techniques and the labor of many hands.',
    meaning: 'How works were made (techniques, labor, workshops) and what that reveals about the society.',
    thesis: 'How a work was made reveals the society that made it: the mold-made parts of the Terracotta Army, the thousands of hand-set tesserae at San Vitale and the cloisonné cells of the Sutton Hoo clasps show organized labor and specialized skill serving rulers and faith.',
    body: [
      { artworkId: 'terracotta-army', topic: 'The Terracotta Army was made by a kind of assembly line.',
        details: ['Body parts made in molds, assembled, then individually finished so faces vary', 'Fired clay, painted, armed with bronze weapons'],
        soWhat: 'Modular production let workshops make thousands of figures, showing a highly organized state.' },
      { artworkId: 'san-vitale', topic: 'San Vitale’s mosaics required huge, skilled labor.',
        details: ['Thousands of small glass and gold tesserae set by hand into plaster', 'Tesserae angled to catch light'],
        soWhat: 'The slow, expert process shows the wealth and devotion poured into the church.' },
      { artworkId: 'sutton-hoo-clasps', topic: 'The Sutton Hoo clasps show the goldsmith’s precision.',
        details: ['Cloisonné: thin gold walls (cells) filled with garnets cut to fit exactly', 'Millefiori glass and interlocking boar designs'],
        soWhat: 'Only a highly skilled specialist could make this, so the technique itself signals royal patronage.' },
    ],
    conclusion: 'Mass production in Qin China and painstaking handwork in Byzantium and Anglo-Saxon England both show that processes of making reflect who had power to organize labor and skill.',
    keywords: /made|making|process|technique|craft|labor|workshop|mold|mosaic|cloisonn|carv|cast/i,
  },
];

export const PLAN_BY_THEME = Object.fromEntries(ESSAY_PLANS.map((p) => [p.theme, p])) as Record<Theme, EssayPlan>;

/** Rough names you might write for each key artwork, to spot which works an essay uses. */
export const ARTWORK_MENTIONS: Record<string, RegExp> = {
  'augustus-prima-porta': /prima porta|augustus of/,
  'ara-pacis': /ara pacis/,
  'gemma-augustea': /gemma/,
  pantheon: /pantheon/,
  colosseum: /colosseum|flavian/,
  'sarcophagus-spouses': /spouses/,
  banditaccia: /banditaccia|cerveteri/,
  'terracotta-army': /terracotta|qin shi|first emperor/,
  'lady-dai-banner': /lady dai|mawangdui|xin zhui/,
  'sanchi-stupa': /sanchi/,
  'gandharan-buddha': /gandhara/,
  horyuji: /horyuji/,
  borobudur: /borobudur/,
  'santa-pudenziana': /pudenziana/,
  'san-vitale': /san vitale|justinian|theodora/,
  'hagia-sophia': /hagia sophia/,
  'cordoba-mosque': /cordoba/,
  'dura-europos-synagogue': /dura/,
  'lindisfarne-gospels': /lindisfarne/,
  'sutton-hoo-clasps': /sutton hoo/,
  'paracas-textile': /paracas/,
  'tula-atlantids': /tula|atlantid/,
};

export function plainText(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function mentionedArtworks(text: string): string[] {
  const t = plainText(text);
  return Object.entries(ARTWORK_MENTIONS).filter(([, re]) => re.test(t)).map(([id]) => id);
}

/** Flashcards for the six kit artworks: what it is + two details you can see. */
export const KIT_CARDS: Record<string, { what: string; details: [string, string] }> = {
  'san-vitale': { what: 'Byzantine church in Ravenna, Italy, 547, under Emperor Justinian; glass and gold mosaics.',
    details: ['Justinian (halo, purple robe) holds the bread dish and Theodora the wine cup: gifts for the Eucharist.', 'Clergy and soldiers with a Chi-Rho shield surround Justinian; gold tesserae shimmer in the light.'] },
  'terracotta-army': { what: 'Tomb of Qin Shi Huangdi, first emperor of unified China, c. 221–210 BCE; fired, painted clay.',
    details: ['Thousands of life-size soldiers, horses and chariots, once painted, with real bronze weapons.', 'Mold-made body parts assembled, then faces finished by hand, so they vary.'] },
  'sutton-hoo-clasps': { what: 'Anglo-Saxon ship burial, East Anglia, England, early 7th century (often linked to King Rædwald); gold and garnet.',
    details: ['Gold shoulder clasps with garnet cloisonné, millefiori glass and interlocking boars.', 'Garnets probably imported from far away (likely South Asia); buried with treasure and weapons.'] },
  'gandharan-buddha': { what: 'Gandhara (today’s Pakistan/Afghanistan), Kushan empire, c. 2nd–3rd century CE; gray schist.',
    details: ['Greco-Roman style: wavy hair, toga-like drapery, idealized face.', 'Buddhist marks: ushnisha (head bump), urna (forehead dot), long earlobes.'] },
  'lady-dai-banner': { what: 'Han dynasty China, tomb of Lady Dai at Mawangdui, c. 168 BCE; painted silk.',
    details: ['T-shaped silk banner laid over her innermost coffin.', 'Three zones: heaven at the top (sun with crow, moon with toad, dragons), Lady Dai on earth, the underworld below.'] },
  'cordoba-mosque': { what: 'Umayyad mosque in Córdoba, Spain, begun 785–786; stone, brick, reused columns.',
    details: ['A forest of columns with double-tiered horseshoe arches in red brick and white stone.', 'Reused Roman and Visigothic columns; the mihrab faces Mecca and has gold mosaics made with Byzantine help.'] },
};
