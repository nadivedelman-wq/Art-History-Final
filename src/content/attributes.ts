import type { Attribute } from '../types';

/*
 * Attribute encyclopedia for the Iconography Lab. Symbols vary by context:
 * these are conventional associations, not universal translations. Never
 * identify a figure from one ambiguous attribute.
 */
export const ATTRIBUTES: Attribute[] = [
  // Buddhist
  { id: 'buddha-halo', name: 'Halo behind a Buddha', tradition: 'Buddhist', meaning: 'Sacred radiance / spiritual power.', caution: 'Halos appear in Christian, Roman imperial and other traditions too—not unique to Buddhas. Combine with ushnisha, urna, robe.', relatedTermIds: ['halo-nimbus'] },
  { id: 'urna', name: 'Urna (forehead mark)', tradition: 'Buddhist', meaning: 'Auspicious mark of a great being; sometimes said to emit light.', caution: 'A small forehead dot could also be damage or a jewel in other traditions—check other marks.', relatedTermIds: ['urna'] },
  { id: 'ushnisha', name: 'Ushnisha (cranial protuberance)', tradition: 'Buddhist', meaning: 'Extraordinary wisdom/enlightenment.', caution: 'Distinguish from a simple topknot or bodhisattva crown/high hair.', relatedTermIds: ['ushnisha'] },
  { id: 'earlobes', name: 'Elongated earlobes', tradition: 'Buddhist', meaning: 'Recall Siddhartha’s princely past: earrings once stretched the lobes; their absence shows renunciation.', caution: 'Bodhisattvas often still WEAR earrings; Buddhas usually show empty stretched lobes.', relatedTermIds: ['bodhisattva'] },
  { id: 'monastic-robe', name: 'Plain monastic robe', tradition: 'Buddhist', meaning: 'Renunciation of worldly status; marks the Buddha.', caution: 'In Gandhara the robe resembles a Roman toga or himation (syncretism).', relatedTermIds: ['religious-syncretism'] },
  { id: 'lotus', name: 'Lotus', tradition: 'Buddhist (also Hindu, Egyptian)', meaning: 'Purity rising from muddy water; enlightenment; seat of divine beings.', caution: 'In Egypt the lotus relates to rebirth/the sun—meaning depends on culture.', relatedTermIds: [] },
  { id: 'abhaya', name: 'Abhaya mudra', tradition: 'Buddhist', meaning: 'Reassurance, “fear not,” protection. Right hand raised, palm outward.', caution: 'Similar to a Roman address gesture—check the rest of the figure.', relatedTermIds: ['mudra'] },
  { id: 'dhyana', name: 'Dhyana mudra', tradition: 'Buddhist', meaning: 'Meditation. Hands resting in the lap, palms up, one on the other.', caution: 'Usually paired with seated cross-legged posture.', relatedTermIds: ['mudra'] },
  { id: 'bhumisparsha', name: 'Bhumisparsha mudra', tradition: 'Buddhist', meaning: 'Calling the earth to witness the moment of enlightenment. Right hand reaches down to touch the ground.', caution: 'Look for right fingertips pointing to the ground over the knee.', relatedTermIds: ['mudra'] },
  { id: 'dharmachakra', name: 'Dharmachakra mudra', tradition: 'Buddhist', meaning: 'Turning the wheel of the law—teaching (first sermon). Both hands at chest forming circles.', caution: 'Often paired with a wheel and deer on the base (Deer Park at Sarnath).', relatedTermIds: ['mudra'] },
  { id: 'bodhisattva-jewelry', name: 'Jewelry, crown, princely dress', tradition: 'Buddhist', meaning: 'A bodhisattva’s worldly engagement and compassion.', caution: 'Jewelry alone could indicate any royal figure; check halo, gesture and context.', relatedTermIds: ['bodhisattva'] },
  // Egyptian
  { id: 'horus-falcon', name: 'Falcon head / falcon', tradition: 'Egyptian', meaning: 'Horus—kingship and the sky; the living king is identified with Horus.', caution: 'Other falcon-headed gods exist (e.g., Ra-Horakhty with a sun disk on head).', relatedTermIds: [] },
  { id: 'anubis-jackal', name: 'Jackal head / black canine', tradition: 'Egyptian', meaning: 'Anubis—embalming, cemeteries, guiding the dead.', caution: 'Black color symbolizes fertile soil/regeneration, not evil.', relatedTermIds: ['funerary-art'] },
  { id: 'osiris-mummiform', name: 'Mummiform body, crook and flail, green/black skin', tradition: 'Egyptian', meaning: 'Osiris—ruler of the afterlife, resurrection.', caution: 'Crook and flail are also royal insignia carried by kings.', relatedTermIds: ['funerary-art'] },
  { id: 'aten-disk', name: 'Sun disk with rays ending in hands', tradition: 'Egyptian (Amarna)', meaning: 'The Aten under Akhenaten—life-giving sun accessible via the royal family.', caution: 'A plain sun disk on a head (Ra, Hathor) is different from the Aten’s rayed disk.', relatedTermIds: ['iconography'] },
  { id: 'hathor-horns', name: 'Cow horns with sun disk', tradition: 'Egyptian', meaning: 'Hathor (or Isis)—motherhood, love, protection.', caution: 'Isis later borrowed Hathor’s headdress—use inscriptions/context.', relatedTermIds: [] },
  // Greek
  { id: 'athena', name: 'Helmet, spear, aegis, owl', tradition: 'Greek', meaning: 'Athena—wisdom, warfare, patron of Athens.', caution: 'A helmet alone could be any warrior; the aegis (snake-fringed cape) or owl is stronger evidence.', relatedTermIds: [] },
  { id: 'poseidon-trident', name: 'Trident', tradition: 'Greek', meaning: 'Poseidon—sea, earthquakes, horses.', caution: 'Mortals spearing fish may carry multi-pronged spears—context matters.', relatedTermIds: [] },
  { id: 'zeus-thunderbolt', name: 'Thunderbolt, eagle, scepter', tradition: 'Greek', meaning: 'Zeus—king of the gods, sky.', caution: 'Roman Jupiter uses the same attributes; emperors adopted them (Gemma Augustea).', relatedTermIds: ['imperial-propaganda'] },
  // Near Eastern
  { id: 'lamassu', name: 'Human-headed winged bull/lion', tradition: 'Assyrian', meaning: 'Lamassu—protective guardian at gateways.', caution: 'Do not confuse with a griffin (bird-headed).', relatedTermIds: ['lamassu-attr', 'zoomorphic'] },
  { id: 'griffin', name: 'Bird-headed lion (often winged)', tradition: 'Near Eastern / Aegean / Greek', meaning: 'Guardian creature, royal or divine protection.', caution: 'Griffin = bird head; lamassu = human head.', relatedTermIds: ['griffin'] },
  { id: 'horned-crown', name: 'Horned crown/helmet', tradition: 'Mesopotamian', meaning: 'Divinity (Naram-Sin claims it).', caution: 'Horns on helmets in other cultures may not mean divinity.', relatedTermIds: ['hierarchical-scale'] },
  // Roman
  { id: 'laurel', name: 'Laurel wreath / corona civica (oak)', tradition: 'Roman', meaning: 'Victory, honor, imperial status.', caution: 'Poets and victors also wear wreaths—check the rest of the portrait.', relatedTermIds: ['imperial-propaganda'] },
  { id: 'roman-idealization', name: 'Youthful idealized face', tradition: 'Roman imperial', meaning: 'Timeless authority modeled on Greek ideals (Augustus).', caution: 'Contrast with Republican verism—both are deliberate choices.', relatedTermIds: ['idealization', 'verism'] },
  { id: 'roman-verism', name: 'Aged, wrinkled face', tradition: 'Roman Republican (revived by some emperors)', meaning: 'Gravitas, experience, service.', caution: 'Vespasian revived verism to look like a no-nonsense soldier—context matters.', relatedTermIds: ['verism'] },
  { id: 'personification', name: 'Personifications (Tellus, Roma, Victory)', tradition: 'Roman', meaning: 'Abstract ideas as figures—peace, earth, the city.', caution: 'Identity of some personifications (e.g., Ara Pacis panel) is debated.', relatedTermIds: ['pictorial-program'] },
  { id: 'fertility-imagery', name: 'Babies, fruit, animals, flowing water', tradition: 'Roman (and others)', meaning: 'Abundance and prosperity brought by the ruler’s peace.', caution: 'Also used in many non-political contexts.', relatedTermIds: ['imperial-propaganda'] },
  // Jewish
  { id: 'menorah', name: 'Menorah (seven-branched lampstand)', tradition: 'Jewish', meaning: 'The Temple in Jerusalem; Jewish identity and memory.', caution: 'Count the branches—seven is the Temple menorah.', relatedTermIds: ['iconography'] },
  { id: 'torah-shrine', name: 'Torah shrine (ark) with doors/scrolls', tradition: 'Jewish', meaning: 'The Torah; focus of synagogue worship.', caution: 'Similar to Roman temple facades—look for scrolls and accompanying menorahs.', relatedTermIds: [] },
  { id: 'shofar-lulav', name: 'Shofar, lulav and etrog', tradition: 'Jewish', meaning: 'Ram’s horn (High Holidays) and palm frond with citron (Sukkot).', caution: 'Often small—appear in clusters with menorahs.', relatedTermIds: [] },
  // Christian
  { id: 'good-shepherd', name: 'Young man carrying a sheep', tradition: 'Early Christian', meaning: 'Christ as the Good Shepherd caring for his flock.', caution: 'Adapted from Greco-Roman calf/ram-bearer imagery—context (catacomb, sarcophagus) matters.', relatedTermIds: ['religious-syncretism'] },
  { id: 'fish', name: 'Fish (ichthys)', tradition: 'Early Christian', meaning: 'Greek acronym for “Jesus Christ, Son of God, Savior”; also Eucharist and baptism.', caution: 'Fish are common decorative motifs in Roman art too.', relatedTermIds: [] },
  { id: 'chi-rho', name: 'Chi-Rho (☧)', tradition: 'Christian', meaning: 'First two Greek letters of “Christ.”', caution: 'Clear Christian marker once identified.', relatedTermIds: [] },
  { id: 'cross', name: 'Cross', tradition: 'Christian', meaning: 'Crucifixion and redemption; often jeweled (crux gemmata) as triumph.', caution: 'Early Christians often avoided showing the crucifixion itself.', relatedTermIds: [] },
  { id: 'jonah', name: 'Jonah and the sea creature', tradition: 'Early Christian', meaning: 'Resurrection (three days in the belly).', caution: 'Common in funerary contexts—sarcophagi, catacombs.', relatedTermIds: ['funerary-art'] },
  { id: 'orant', name: 'Orant gesture (arms raised in prayer)', tradition: 'Early Christian (also Roman pagan)', meaning: 'Prayer; the soul in paradise.', caution: 'Roman pietas imagery uses the same gesture.', relatedTermIds: [] },
  { id: 'christian-halo', name: 'Halo/nimbus (cross nimbus for Christ)', tradition: 'Christian / Byzantine', meaning: 'Holiness; a cross inside the halo marks Christ.', caution: 'Emperors (Justinian) also receive halos—sacred authority, not sainthood.', relatedTermIds: ['halo-nimbus'] },
  // Islamic
  { id: 'calligraphy', name: 'Arabic calligraphy', tradition: 'Islamic', meaning: 'The word of God (Qur’an) and sacred authority made visible.', caution: 'Script styles (Kufic vs cursive naskh) help with date and context.', relatedTermIds: ['kufic'] },
  { id: 'geometry', name: 'Geometric patterns', tradition: 'Islamic (also many others)', meaning: 'Infinite order, unity; non-figural ornament.', caution: 'Geometry exists in Roman mosaics and Celtic art too.', relatedTermIds: ['aniconism'] },
  { id: 'vegetal', name: 'Vegetal ornament (arabesque)', tradition: 'Islamic', meaning: 'Paradise imagery; infinite growth.', caution: 'Acanthus scrolls also appear in Roman art (Ara Pacis).', relatedTermIds: [] },
  { id: 'prayer-direction', name: 'Mihrab niche / qibla wall', tradition: 'Islamic', meaning: 'Direction of prayer toward Mecca.', caution: 'A decorated niche alone is not proof—look for inscriptions and mosque plan.', relatedTermIds: ['mihrab', 'qibla-wall'] },
  // Byzantine
  { id: 'gold-ground', name: 'Gold background', tradition: 'Byzantine', meaning: 'Heavenly, timeless space; divine light.', caution: 'Gold also signals wealth; combine with frontal sacred figures.', relatedTermIds: ['mosaic', 'tessera'] },
  { id: 'frontality', name: 'Frontal, still, large-eyed figures', tradition: 'Byzantine', meaning: 'Presence and direct address to the viewer for veneration.', caution: 'Frontality also appears in Egyptian and Mesopotamian art for different reasons.', relatedTermIds: [] },
  { id: 'christ-pantocrator', name: 'Christ holding a book, blessing hand, cross-nimbus', tradition: 'Byzantine', meaning: 'Christ as ruler of all (Pantokrator).', caution: 'Saints also hold books—cross nimbus is the stronger clue.', relatedTermIds: ['halo-nimbus'] },
];

export const ATTRIBUTE_BY_ID = Object.fromEntries(ATTRIBUTES.map((x) => [x.id, x]));
