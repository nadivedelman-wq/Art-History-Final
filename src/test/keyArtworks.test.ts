import { ARTWORK_BY_ID } from '../content/artworks';
import { KEY_ARTWORKS, THEMES } from '../content/keyArtworks';

describe('key artworks', () => {
  it('every entry points to a library artwork and covers at least 3 themes', () => {
    for (const k of KEY_ARTWORKS) {
      expect(ARTWORK_BY_ID[k.artworkId]).toBeDefined();
      expect(Object.keys(k.themes).length).toBeGreaterThanOrEqual(3);
      expect(k.keyFacts.length).toBeGreaterThan(2);
    }
  });
  it('every exam theme has at least 3 artworks to choose from', () => {
    for (const t of THEMES) expect(KEY_ARTWORKS.filter((k) => k.themes[t]).length).toBeGreaterThanOrEqual(3);
  });
});
