import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const termsPage = readFileSync(
  new URL('../../app/terms/page.tsx', import.meta.url),
  'utf8',
);

describe('Terms of Service open-licensed reference data carve-out', () => {
  it('includes an explicit open-licensed reference data carve-out section', () => {
    const start = termsPage.indexOf('Open‑licensed reference data');
    const end = termsPage.indexOf('<h2>Optional AI commentary</h2>');
    assert.ok(
      start !== -1 && end > start,
      'Open-licensed reference data section must precede Optional AI commentary',
    );

    const section = termsPage.slice(start, end);
    assert.match(section, /https:\/\/vynr\.app\/about#sources/);
    assert.match(section, /CC BY 4\.0/);
    assert.match(section, /Etalab Licence Ouverte 2\.0/);
    assert.match(section, /CC0 1\.0/);
    assert.match(
      section,
      /copying,\s*adapting,\s*redistributing,\s*or\s*commercially\s*reusing/,
    );
    assert.match(
      section,
      /does not imply endorsement\s*by or affiliation with their publishers/,
    );
  });
});
