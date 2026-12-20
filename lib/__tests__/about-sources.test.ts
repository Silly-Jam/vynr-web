import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  REFERENCE_DATA_SOURCES,
  getActiveReferenceSources,
} from '../sources.ts';

const aboutPage = readFileSync(
  new URL('../../app/about/page.tsx', import.meta.url),
  'utf8',
);

describe('reference data sources and About page attribution', () => {
  it('renders only active shipped sources on /about', () => {
    const active = getActiveReferenceSources();
    const activeIds = active.map((s) => s.id);
    assert.ok(activeIds.includes('copernicus-era5-land'));
    assert.ok(activeIds.includes('official-wine-registers'));
    assert.ok(activeIds.includes('wikidata'));
    assert.ok(!activeIds.includes('livex-lwin'));

    for (const source of active) {
      assert.ok(source.links.length > 0, `${source.id} must expose links`);
      for (const link of source.links) {
        assert.match(link.url, /^https:\/\//, `${source.id} link must be https`);
      }
    }
  });

  it('keeps LWIN attribution ready with CC BY 4.0 and non-pricing clarity while inactive', () => {
    const lwin = REFERENCE_DATA_SOURCES.find((s) => s.id === 'livex-lwin');
    assert.ok(lwin, 'livex-lwin entry must exist');
    assert.equal(lwin.active, false);
    assert.equal(lwin.license, 'CC BY 4.0');
    assert.ok(
      lwin.links.some(
        (l) => l.label === 'Liv-ex' && l.url === 'https://www.liv-ex.com/lwin/',
      ),
    );
    assert.ok(
      lwin.links.some(
        (l) =>
          l.label === 'Licence' &&
          l.url === 'https://creativecommons.org/licenses/by/4.0/',
      ),
    );
    assert.match(lwin.modificationDisclosure ?? '', /adapted and normalised/);
    assert.match(
      lwin.modificationDisclosure ?? '',
      /does not imply endorsement by or affiliation with Liv-ex/,
    );
    assert.match(
      lwin.modificationDisclosure ?? '',
      /does not supply pricing, valuations, or recommendations/,
    );
  });

  it('integrates Sources & acknowledgements into the existing /about page', () => {
    assert.match(aboutPage, /id="sources"/);
    assert.match(aboutPage, /getActiveReferenceSources/);
    assert.match(aboutPage, /rel="noopener noreferrer"/);
  });
});
