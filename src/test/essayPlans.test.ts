import { ESSAY_KIT, ESSAY_PLANS, mentionedArtworks } from '../content/essayPlans';
import { KEY_ARTWORKS, THEMES } from '../content/keyArtworks';

describe('essay plans', () => {
  it('covers every theme with three kit artworks that fit it', () => {
    expect(ESSAY_PLANS.map((p) => p.theme).sort()).toEqual([...THEMES].sort());
    for (const p of ESSAY_PLANS) {
      expect(p.body).toHaveLength(3);
      for (const b of p.body) {
        expect(ESSAY_KIT).toContain(b.artworkId);
        expect(KEY_ARTWORKS.find((k) => k.artworkId === b.artworkId)?.themes[p.theme]).toBeTruthy();
      }
      expect(p.keywords.test(p.thesis)).toBe(true);
    }
  });
  it('spots artworks named in an essay, ignoring accents', () => {
    expect(mentionedArtworks('Justinian at San Vitale and the mosque of Córdoba').sort()).toEqual(['cordoba-mosque', 'san-vitale']);
  });
});
