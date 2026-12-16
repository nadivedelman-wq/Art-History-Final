/*
 * Quick guide for a religion essay: one artwork per faith, each with a memory hook.
 * General study material; facts match the Key Artworks entries.
 */
export interface FaithWork {
  faith: string;
  artworkId: string;
  /** One word to remember how this faith's art reaches the sacred. */
  keyword: string;
  hook: string;
  what: string;
  details: string[];
  soWhat: string;
}

export const RELIGION_WORKS: FaithWork[] = [
  {
    faith: 'Jewish', artworkId: 'dura-europos-synagogue', keyword: 'STORIES',
    hook: 'DURA-ble: it endured because it was buried. The town filled the synagogue with earth to defend the walls, so the paintings survived.',
    what: 'Synagogue wall paintings in Dura-Europos, a Roman frontier town on the Euphrates (Syria), c. 244–256 CE; paint on plaster.',
    details: [
      'Walls covered in scenes from the Hebrew Bible (for example Moses and the Exodus, Samuel anointing David, Ezekiel’s vision).',
      'At the center, the Torah shrine niche with a menorah, a palm branch (lulav) and a citron (etrog).',
      'The same town had a Christian house-church and pagan temples: religions side by side.',
    ],
    soWhat: 'The paintings teach scripture through pictures around the Torah, and they prove that Jewish worship spaces could be full of figural art.',
  },
  {
    faith: 'Christian', artworkId: 'san-vitale', keyword: 'SHINE',
    hook: 'San VITALe = VITAL light: gold glass tesserae make the walls glow like heaven.',
    what: 'Byzantine church in Ravenna, Italy, consecrated 547 under Emperor Justinian; glass and gold mosaics.',
    details: [
      'Justinian carries the bread dish and Theodora the wine cup: they take part in the Eucharist.',
      'Halos, flat frontal figures and a gold background make the scene otherworldly.',
      'Clergy and soldiers with a Chi-Rho shield stand with the emperor: church and state united.',
    ],
    soWhat: 'Shimmering light and the rulers’ role in the liturgy make Christian worship feel like a glimpse of heaven.',
  },
  {
    faith: 'Buddhist', artworkId: 'gandharan-buddha', keyword: 'BODY',
    hook: 'Gandhara gave the Buddha a BODY: a Greco-Roman statue with Buddhist marks.',
    what: 'Standing Buddha from Gandhara (today’s Pakistan/Afghanistan), Kushan empire, c. 2nd–3rd century CE; gray schist.',
    details: [
      'Among the first images of the Buddha in human form (earlier art, like Sanchi, used symbols instead).',
      'Marks of enlightenment: ushnisha (head bump), urna (forehead dot), long earlobes from renounced jewelry.',
      'Greco-Roman style: wavy hair and toga-like drapery.',
    ],
    soWhat: 'A human Buddha invites personal devotion, and each mark teaches who he is.',
  },
  {
    faith: 'Islamic', artworkId: 'cordoba-mosque', keyword: 'SPACE',
    hook: 'Córdoba = a forest of arches: endless red-and-white stripes, no human figures.',
    what: 'Umayyad Great Mosque of Córdoba, Spain, begun 785–786; stone, brick and reused columns.',
    details: [
      'Hypostyle prayer hall: rows of columns with double-tiered horseshoe arches in red brick and white stone.',
      'The mihrab niche on the qibla wall faces Mecca, decorated with gold mosaics.',
      'No figural images: decoration is geometric, vegetal and calligraphic.',
    ],
    soWhat: 'The repeating arches create one vast space for the whole community, and everything turns prayer toward Mecca.',
  },
];

export const RELIGION_ESSAY = {
  thesis: 'Across faiths, religious art does more than decorate: it teaches believers and shapes how they worship. The paintings of the Dura-Europos synagogue tell Bible stories around the Torah shrine, the mosaics of San Vitale make the Christian liturgy glow with heavenly light, and the Great Mosque of Córdoba creates a vast, image-free space that turns prayer toward Mecca.',
  hook: 'Religions ask believers to imagine things they cannot see, and art gives those beliefs a visible form.',
  conclusion: 'Jewish, Christian and Islamic art took very different forms: painted stories, glowing mosaics and an endless forest of arches. Yet each was designed to bring worshippers closer to the sacred, whether by teaching scripture, creating heavenly light or organizing a community in prayer.',
  /** Body paragraph artworks, in order. */
  order: ['dura-europos-synagogue', 'san-vitale', 'cordoba-mosque'],
  swap: 'Swap in the Gandharan Buddha for any of the three if the topic is about images of holy figures, or if you remember it better.',
  compare: [
    'Figures or no figures? Dura (Jewish) and San Vitale (Christian) use figures; Córdoba (Islamic) avoids them; early Buddhist art (Sanchi) used symbols before Gandhara showed the Buddha’s body.',
    'Teaching vs. experience: Dura teaches stories; San Vitale and Córdoba create an experience of sacred space.',
  ],
};
