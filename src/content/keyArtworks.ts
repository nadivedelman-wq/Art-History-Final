/**
 * Key artworks for the long essay: works that fit several of the course themes
 * named in the professor's exam guide. Each theme entry is one sentence you can
 * use as evidence. Facts are general study material; check against lecture.
 */
export const THEMES = ['Funerary art', 'Power & leadership', 'Emerging empires', 'Trade routes', 'Religion', 'Materials', 'Processes of making'] as const;
export type Theme = (typeof THEMES)[number];
export const TYPES = ['Architecture', 'Sculpture', 'Relief', 'Mosaic', 'Painting', 'Manuscript', 'Textile', 'Metalwork & luxury object'] as const;
export type ArtType = (typeof TYPES)[number];

export interface KeyArtwork {
  artworkId: string;
  type: ArtType;
  /** 1st-half works are fair game for the essay (the exam is cumulative) but not for MC/short answer. */
  half: 1 | 2;
  who: string;
  keyFacts: string[];
  themes: Partial<Record<Theme, string>>;
  essayLine: string;
}

export const KEY_ARTWORKS: KeyArtwork[] = [
  {
    artworkId: 'augustus-prima-porta', type: 'Sculpture', half: 2,
    who: 'Augustus, first Roman emperor; found at the villa of his wife Livia at Prima Porta.',
    keyFacts: [
      'Marble, probably a copy of a lost bronze original.',
      'Pose borrows the contrapposto and proportions of Polykleitos’s Doryphoros: Greek ideal body = timeless leader.',
      'Raised arm: adlocutio, the gesture of a general addressing troops.',
      'Breastplate shows a Parthian returning lost Roman military standards (a diplomatic win, 20 BCE).',
      'Cupid on a dolphin at his leg: claims descent from Venus through Aeneas.',
      'Bare feet suggest divine or heroic status.',
    ],
    themes: {
      'Power & leadership': 'Every detail sells Augustus as general, peacemaker and near-divine ruler: propaganda in marble.',
      'Emerging empires': 'Made as Rome turned from republic to empire; the image of the emperor itself becomes a tool of rule.',
      Religion: 'Cupid and the bare feet link him to the gods (Venus), preparing for the emperor cult.',
      Materials: 'Marble copy of a bronze; traces of original paint survive.',
    },
    essayLine: 'Augustus of Prima Porta shows power through borrowed Greek ideals, military gesture and divine ancestry.',
  },
  {
    artworkId: 'ara-pacis', type: 'Relief', half: 2,
    who: 'Commissioned by the Roman Senate for Augustus, 13–9 BCE.',
    keyFacts: [
      'Marble altar inside a walled enclosure, celebrating the Pax Augusta (Augustan Peace) after campaigns in Spain and Gaul.',
      'Side friezes: a procession of Augustus, his family, priests and officials, including children (dynasty and future heirs).',
      'Panel of a seated female figure (Tellus/Pax/Italia) with babies, animals and plants: peace brings fertility and plenty.',
      'Aeneas sacrificing: links Augustus to Rome’s legendary founder.',
      'Lower panels of lush acanthus scrolls: abundance under Augustus.',
    ],
    themes: {
      'Power & leadership': 'Shows Augustus’s family as a dynasty and credits him with peace and prosperity.',
      Religion: 'An actual altar for sacrifices; the procession is a religious ceremony that ties state and gods together.',
      'Emerging empires': 'Peace (pax) as imperial propaganda: the empire presented as a golden age.',
      'Processes of making': 'Carved relief with overlapping figures in different depths of relief to suggest space.',
    },
    essayLine: 'The Ara Pacis turns a religious altar into a statement that Augustus’s rule brought peace and plenty.',
  },
  {
    artworkId: 'gemma-augustea', type: 'Metalwork & luxury object', half: 2,
    who: 'Roman imperial court, c. 10–20 CE.',
    keyFacts: [
      'A cameo carved from layered sardonyx: white figures stand out against a dark layer.',
      'Upper register: Augustus enthroned like Jupiter beside the goddess Roma, crowned by a personification of the inhabited world.',
      'Tiberius, his heir, steps down from a chariot after victory.',
      'Lower register: Roman soldiers raise a trophy over defeated captives.',
      'A small, precious object for an elite court audience, not the public.',
    ],
    themes: {
      'Power & leadership': 'Augustus shown as a god among gods, with the succession to Tiberius made visible.',
      'Emerging empires': 'Conquest below, divine rule above: empire as the natural order.',
      Religion: 'Augustus takes the place and pose of Jupiter: emperor as divine.',
      Materials: 'Sardonyx’s colored layers make the cameo technique possible.',
      'Processes of making': 'Cameo carving: cutting away the top layer to leave raised figures.',
    },
    essayLine: 'The Gemma Augustea compresses divine kingship and military conquest into one luxury cameo.',
  },
  {
    artworkId: 'pantheon', type: 'Architecture', half: 2,
    who: 'Built under Emperor Hadrian, c. 118–125 CE; the inscription credits Agrippa, who built an earlier temple there.',
    keyFacts: [
      'Temple to all the gods; later a church, which is why it survived.',
      'Huge concrete dome: the interior height equals the dome’s diameter (about 43 m), so a sphere fits inside.',
      'Oculus (open hole) at the top: the only light source; a sun-disk of light moves across the interior.',
      'Coffers (sunken panels) and lighter aggregate higher up reduce the dome’s weight.',
      'Traditional Greek-style temple porch in front of a radically new round space.',
    ],
    themes: {
      Religion: 'A temple for all the gods; the dome evokes the heavens.',
      'Emerging empires': 'Imperial Rome’s engineering and wealth on display; the empire’s gods gathered in one building.',
      Materials: 'Roman concrete made the unsupported dome possible.',
      'Processes of making': 'Coffering and graded aggregate: engineering to lighten a dome that lasted nearly 1,900 years.',
      'Power & leadership': 'Hadrian credited Agrippa: building as a way of honoring Augustus’s legacy.',
    },
    essayLine: 'The Pantheon shows how Roman concrete let an empire build a cosmos for its gods.',
  },
  {
    artworkId: 'colosseum', type: 'Architecture', half: 2,
    who: 'Flavian emperors Vespasian and Titus, c. 72–80 CE.',
    keyFacts: [
      'Amphitheater for gladiator fights and spectacles; held about 50,000 people.',
      'Built on the site of Nero’s private palace grounds: returning land to the public.',
      'Concrete vaults inside, travertine stone outside.',
      'Façade stacks engaged columns: Tuscan/Doric, then Ionic, then Corinthian.',
      'Arches and barrel vaults made efficient entrances and crowd flow.',
    ],
    themes: {
      'Power & leadership': 'A gift of entertainment from the new Flavian dynasty: winning public loyalty.',
      'Emerging empires': 'A model of Roman amphitheaters copied across the empire.',
      Materials: 'Concrete, travertine and brick combined.',
      'Processes of making': 'Arch and vault systems allowed a huge, multi-story public building.',
    },
    essayLine: 'The Colosseum used Roman engineering to turn spectacle into political power.',
  },
  {
    artworkId: 'sarcophagus-spouses', type: 'Sculpture', half: 2,
    who: 'Etruscan, from Cerveteri, c. 520 BCE.',
    keyFacts: [
      'Painted terracotta, made in sections; probably held cremated remains.',
      'A married couple reclines together on a banquet couch.',
      'Woman shown as equal to her husband: Etruscan women joined banquets, unlike Greek wives.',
      'Archaic smiles, almond eyes, gestures that once held objects (perhaps a cup or perfume).',
    ],
    themes: {
      'Funerary art': 'A tomb object that shows the dead feasting forever.',
      Religion: 'Reflects Etruscan beliefs about an afterlife that continues the pleasures of life.',
      Materials: 'Large-scale terracotta, an Etruscan specialty.',
      'Processes of making': 'Modeled and fired in pieces, then assembled and painted.',
    },
    essayLine: 'The Sarcophagus of the Spouses imagines the afterlife as an eternal banquet shared by husband and wife.',
  },
  {
    artworkId: 'banditaccia', type: 'Architecture', half: 2,
    who: 'Etruscan necropolis at Cerveteri, c. 7th–3rd century BCE.',
    keyFacts: [
      'A “city of the dead” with streets of tombs.',
      'Tumuli: round earth mounds over tombs cut into the soft tufa rock.',
      'Interiors carved to look like houses, with beams, chairs and beds (e.g., Tomb of the Reliefs, with carved household objects).',
      'Family tombs used over generations.',
    ],
    themes: {
      'Funerary art': 'Tombs built like homes for the dead.',
      Religion: 'Belief that the dead needed a dwelling and possessions.',
      Materials: 'Soft volcanic tufa rock.',
      'Processes of making': 'Rock-cut architecture: carving rooms out of rock rather than building them.',
    },
    essayLine: 'At Banditaccia, Etruscans carved houses for the dead out of rock.',
  },
  {
    artworkId: 'terracotta-army', type: 'Sculpture', half: 1,
    who: 'Tomb of Qin Shi Huangdi, the first emperor to unify China, c. 221–210 BCE.',
    keyFacts: [
      'Thousands of life-size soldiers, horses and chariots buried in pits near the emperor’s tomb.',
      'Originally painted, with real bronze weapons.',
      'Made from mold-made body parts assembled and then individually finished: faces vary.',
      'An army to protect and serve the emperor in the afterlife.',
    ],
    themes: {
      'Funerary art': 'A whole army buried to guard the emperor after death.',
      'Power & leadership': 'Shows the emperor’s ability to command enormous labor and resources.',
      'Emerging empires': 'Made right after Qin unified China; standardization mirrors the unified state.',
      'Processes of making': 'Modular, assembly-line production with molds plus hand finishing.',
      Materials: 'Fired terracotta, painted, with bronze weapons.',
    },
    essayLine: 'The Terracotta Army (1st half, fine for the essay) turns imperial power into a mass-produced afterlife guard.',
  },
  {
    artworkId: 'lady-dai-banner', type: 'Painting', half: 2,
    who: 'Han dynasty China, tomb of Lady Dai (Xin Zhui) at Mawangdui, c. 168 BCE.',
    keyFacts: [
      'T-shaped painted silk banner laid over her innermost coffin.',
      'Three realms: heaven at the top (sun, moon, dragons), the earthly world in the middle (Lady Dai with attendants), the underworld at the bottom.',
      'Thought to help guide her soul in the afterlife.',
      'Found with lacquerware, textiles and food in an elite, well-preserved tomb.',
    ],
    themes: {
      'Funerary art': 'Made for burial, to guide the soul through the afterlife.',
      Religion: 'Maps the Han cosmos: heaven, earth and underworld.',
      Materials: 'Painted silk, a luxury material.',
      'Power & leadership': 'Shows the wealth and status of an elite family.',
    },
    essayLine: 'Lady Dai’s silk banner maps the Han cosmos to guide an elite woman’s soul.',
  },
  {
    artworkId: 'sanchi-stupa', type: 'Architecture', half: 2,
    who: 'India; begun under the Mauryan emperor Ashoka (3rd century BCE), enlarged through the 1st century CE.',
    keyFacts: [
      'A stupa: a solid dome-shaped mound holding relics of the Buddha.',
      'Pilgrims walk clockwise around it (circumambulation).',
      'Top: a harmika (railing) and chattra (umbrellas) represent the axis linking heaven and earth.',
      'Four carved stone gateways (toranas) show the Buddha’s past lives (Jataka tales) and life.',
      'The Buddha is shown by symbols (footprints, tree, wheel, empty throne), not in human form: aniconic.',
      'The stone gateways imitate wooden construction.',
    ],
    themes: {
      Religion: 'A Buddhist pilgrimage site built around relics; worship through walking and looking.',
      'Power & leadership': 'Ashoka spread Buddhism after converting; royal patronage built stupas.',
      'Trade routes': 'Donors included merchants and guilds, recorded in inscriptions; Buddhism spread along trade networks.',
      'Processes of making': 'Stone carved to imitate wooden joinery.',
    },
    essayLine: 'The Great Stupa at Sanchi turns relics into a path for pilgrims, with the Buddha shown only through symbols.',
  },
  {
    artworkId: 'gandharan-buddha', type: 'Sculpture', half: 2,
    who: 'Gandhara (today’s Pakistan/Afghanistan), Kushan period, c. 2nd–3rd century CE.',
    keyFacts: [
      'Gray schist.',
      'One of the earliest regions to show the Buddha in human form.',
      'Greco-Roman style: wavy hair, realistic heavy drapery like a toga, idealized face.',
      'Buddhist signs: ushnisha (cranial bump), urna (dot between brows), long earlobes (renounced princely jewelry).',
    ],
    themes: {
      'Trade routes': 'Gandhara sat on the Silk Road, where Greco-Roman art met Buddhism.',
      Religion: 'Gives the Buddha a human body with the marks of an enlightened being.',
      Materials: 'Local gray schist, carved in fine detail.',
      'Emerging empires': 'Made under the Kushan empire, which controlled trade between Rome, India and China.',
    },
    essayLine: 'The Gandharan Buddha shows trade routes in art: a Buddhist subject in Greco-Roman style.',
  },
  {
    artworkId: 'horyuji', type: 'Architecture', half: 2,
    who: 'Japan, Asuka period; associated with Prince Shōtoku; rebuilt after a fire in 670.',
    keyFacts: [
      'Among the oldest surviving wooden buildings in the world.',
      'Compound with a pagoda (holding relics) and a kondō (golden hall for images).',
      'Timber frame with bracket systems supporting heavy tiled roofs.',
      'Buddhism arrived in Japan from Korea and China in the 6th century.',
    ],
    themes: {
      Religion: 'A Buddhist temple: pagoda for relics, hall for worship.',
      'Trade routes': 'Buddhism, building styles and craftsmen came to Japan via Korea and China.',
      Materials: 'Wood, which makes its survival remarkable.',
      'Processes of making': 'Interlocking timber brackets carry the heavy roofs and wide eaves.',
      'Power & leadership': 'Imperial patronage (Prince Shōtoku) made Buddhism a state religion.',
    },
    essayLine: 'Hōryūji shows Buddhism arriving in Japan through Korea and China, built in wood.',
  },
  {
    artworkId: 'borobudur', type: 'Architecture', half: 2,
    who: 'Java (Indonesia), Shailendra dynasty, c. 800 CE.',
    keyFacts: [
      'A huge stepped stone monument shaped like a mountain and a mandala.',
      'Pilgrims climb while walking around each level, passing more than a thousand narrative relief panels.',
      'Lower levels: the world of desire and karma; higher: the Buddha’s life and teaching.',
      'Top: round terraces with perforated bell-shaped stupas holding seated Buddhas; symbolizes enlightenment.',
    ],
    themes: {
      Religion: 'A path to enlightenment you walk with your body.',
      'Trade routes': 'Buddhism reached Java through Indian Ocean trade.',
      'Processes of making': 'Built of volcanic stone blocks without mortar; reliefs carved in place.',
      'Power & leadership': 'A royal dynasty’s project, showing its wealth and devotion.',
    },
    essayLine: 'Borobudur turns the journey to enlightenment into a climb past a thousand reliefs.',
  },
  {
    artworkId: 'santa-pudenziana', type: 'Mosaic', half: 2,
    who: 'Rome, apse mosaic, c. 400–417 CE.',
    keyFacts: [
      'Christ enthroned in a gold toga, like an emperor or teacher, holding a book.',
      'Apostles in togas like Roman senators.',
      'Behind them, a city (the heavenly Jerusalem) and a jeweled cross on a hill (Golgotha).',
      'In the sky, the four winged creatures that symbolize the Gospel writers.',
    ],
    themes: {
      Religion: 'Early Christian art borrowing Roman imagery to show Christ’s authority.',
      'Power & leadership': 'Christ shown in the visual language of the emperor.',
      Materials: 'Glass and stone tesserae (mosaic).',
      'Processes of making': 'Mosaic: setting small tesserae into plaster.',
    },
    essayLine: 'In Santa Pudenziana, Christ rules like a Roman emperor, showing Christianity adopting imperial imagery.',
  },
  {
    artworkId: 'san-vitale', type: 'Mosaic', half: 2,
    who: 'Ravenna, Italy; consecrated 547 under Emperor Justinian.',
    keyFacts: [
      'Central-plan (octagonal) church.',
      'Apse mosaics: Justinian carries a paten (bread dish), Theodora a chalice (wine cup): bringing gifts to the Eucharist.',
      'Justinian is flanked by clergy (Bishop Maximianus) and soldiers with a Chi-Rho shield: church, state and army united.',
      'Both rulers have halos; flat, frontal figures on gold ground.',
      'The Magi on Theodora’s robe: rulers bringing gifts, like the three kings.',
    ],
    themes: {
      'Power & leadership': 'Justinian and Theodora are present in Ravenna through their images.',
      Religion: 'Rulers take part in the Eucharist; halos make their power holy.',
      'Emerging empires': 'Made as Justinian reconquered Italy for the Byzantine Empire.',
      Materials: 'Glass and gold tesserae shimmer in the light.',
      'Processes of making': 'Mosaic, with tesserae set at angles to catch light.',
    },
    essayLine: 'At San Vitale, Justinian and Theodora join church and state in glittering mosaic.',
  },
  {
    artworkId: 'hagia-sophia', type: 'Architecture', half: 2,
    who: 'Constantinople, Emperor Justinian, 532–537; architects Anthemius of Tralles and Isidore of Miletus.',
    keyFacts: [
      'Built in about five years after riots destroyed the earlier church.',
      'Huge dome on pendentives (curved triangles that let a round dome sit on a square).',
      'A ring of windows at the dome’s base makes it seem to float on light.',
      'Combines a long basilica with a centralized domed plan.',
      'Later converted to a mosque (minarets added) after 1453.',
    ],
    themes: {
      Religion: 'Light-filled interior meant to evoke heaven.',
      'Power & leadership': 'Justinian’s statement of imperial and Christian authority.',
      'Emerging empires': 'Capital church of the Byzantine Empire; later reused by the Ottoman Empire.',
      Materials: 'Brick, marble, and gold mosaics.',
      'Processes of making': 'Pendentives solved the problem of a round dome on a square base.',
    },
    essayLine: 'Hagia Sophia uses the pendentive dome to make imperial power feel heavenly.',
  },
  {
    artworkId: 'cordoba-mosque', type: 'Architecture', half: 2,
    who: 'Córdoba, Spain; begun 785–786 by Abd al-Rahman I, expanded in the 9th–10th centuries.',
    keyFacts: [
      'Hypostyle prayer hall: a forest of columns.',
      'Double-tiered horseshoe arches with alternating red brick and white stone voussoirs.',
      'Reused Roman and Visigothic columns.',
      'Mihrab (niche facing Mecca) decorated with gold mosaics made with help from Byzantine craftsmen.',
      'Founded by an Umayyad prince who fled Damascus.',
      'Later a cathedral was built inside it.',
    ],
    themes: {
      Religion: 'Space for communal Muslim prayer oriented toward Mecca.',
      'Power & leadership': 'Umayyad rulers proclaiming legitimacy in Spain.',
      'Trade routes': 'Byzantine mosaic craftsmanship and reused Roman materials show exchange across the Mediterranean.',
      Materials: 'Reused columns (spolia), brick and stone.',
      'Processes of making': 'Stacked arches raise the roof using short reused columns.',
    },
    essayLine: 'The Great Mosque of Córdoba builds Islamic sacred space out of Roman columns and Byzantine mosaics.',
  },
  {
    artworkId: 'dura-europos-synagogue', type: 'Painting', half: 2,
    who: 'Dura-Europos, a Roman frontier city on the Euphrates (Syria), c. 244–256 CE.',
    keyFacts: [
      'Wall paintings with many narrative scenes from the Hebrew Bible.',
      'Shows that Jewish worship spaces could have figural art.',
      'Preserved because the city filled the building with earth as a defense before it fell in 256.',
      'The same town had a Christian house-church and pagan temples: religions side by side.',
    ],
    themes: {
      Religion: 'Early Jewish art, teaching scripture through images.',
      'Trade routes': 'A caravan and garrison town where cultures and religions met.',
      Materials: 'Painted plaster walls.',
    },
    essayLine: 'Dura-Europos’s synagogue shows Jewish narrative art in a frontier town where religions lived side by side.',
  },
  {
    artworkId: 'lindisfarne-gospels', type: 'Manuscript', half: 2,
    who: 'Lindisfarne monastery, northern England, c. 715–720; attributed to the monk Eadfrith.',
    keyFacts: [
      'Illuminated manuscript of the four Gospels in Latin, on vellum.',
      'Carpet pages: full pages of interlace and knotwork around a cross.',
      'Insular style: mixes Celtic, Anglo-Saxon and Mediterranean art.',
      'An Old English translation was later added between the lines (by Aldred).',
    ],
    themes: {
      Religion: 'A sacred book; making it was an act of devotion.',
      Materials: 'Vellum (calfskin) and mineral and plant pigments.',
      'Processes of making': 'Monastic copying and painting, using ruled grids and compasses.',
      'Trade routes': 'Mediterranean Christian models blended with local designs.',
    },
    essayLine: 'The Lindisfarne Gospels turn the copying of scripture into devotion through intricate interlace.',
  },
  {
    artworkId: 'sutton-hoo-clasps', type: 'Metalwork & luxury object', half: 2,
    who: 'Ship burial at Sutton Hoo, East Anglia (England), early 7th century; often linked to King Rædwald.',
    keyFacts: [
      'Gold shoulder clasps with garnet cloisonné and millefiori glass.',
      'Interlocking boar designs at the ends.',
      'Found in a ship burial full of treasure and weapons.',
      'The garnets were probably imported from far away (likely South Asia).',
    ],
    themes: {
      'Funerary art': 'Part of a lavish ship burial for a leader.',
      'Power & leadership': 'Luxury regalia that displayed royal status.',
      'Trade routes': 'Imported garnets and Mediterranean objects in the grave show long-distance exchange.',
      Materials: 'Gold, garnet, millefiori glass.',
      'Processes of making': 'Cloisonné: cutting garnets to fit gold cells.',
    },
    essayLine: 'The Sutton Hoo clasps reveal a king’s power and long-distance trade through gold and imported garnets.',
  },
  {
    artworkId: 'paracas-textile', type: 'Textile', half: 2,
    who: 'Paracas culture, south coast of Peru, c. 600–175 BCE.',
    keyFacts: [
      'Embroidered mantle used to wrap the dead in large mummy bundles.',
      'Repeated figures, often flying or costumed (possibly shamans or ancestors).',
      'Camelid fiber (alpaca/llama) embroidered on a plain cloth.',
      'Preserved by the dry desert.',
    ],
    themes: {
      'Funerary art': 'Layers of mantles wrapped the dead.',
      Religion: 'Figures may show transformation or ritual specialists.',
      Materials: 'Camelid fiber and cotton; textiles were high-value goods.',
      'Processes of making': 'Labor-intensive embroidery with careful color repeats.',
    },
    essayLine: 'Paracas mantles show the value of textiles in Andean burial and belief.',
  },
  {
    artworkId: 'tula-atlantids', type: 'Sculpture', half: 2,
    who: 'Toltec capital Tula (Mexico), Pyramid B, c. 900–1200 CE.',
    keyFacts: [
      'Giant basalt warrior figures that once supported a temple roof.',
      'Carry atlatls (spear-throwers); butterfly-shaped breastplates.',
      'Carved in sections stacked together.',
    ],
    themes: {
      'Power & leadership': 'Warrior images celebrate military power.',
      Religion: 'Supported a temple at the top of the pyramid.',
      'Emerging empires': 'The Toltecs were a militaristic state later admired by the Aztecs.',
      'Processes of making': 'Stacked carved basalt drums that act as columns.',
    },
    essayLine: 'Tula’s Atlantids make warriors hold up the temple: military power as sacred support.',
  },
];
