import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  REFERENCE_DATA_DOWNLOADS,
  REFERENCE_DATA_SOURCES,
  getActiveReferenceSources,
} from '../sources';

const aboutPage = readFileSync(
  new URL('../../app/about/page.tsx', import.meta.url),
  'utf8',
);

describe('reference data sources and About page attribution', () => {
  it('renders only active shipped sources on /about', () => {
    const active = getActiveReferenceSources();
    const activeIds = active.map((s) => s.id);
    assert.ok(activeIds.includes('copernicus-era5-land'));
    assert.ok(activeIds.includes('copernicus-era5-monthly'));
    assert.ok(activeIds.includes('official-wine-registers'));
    assert.ok(activeIds.includes('wikidata'));
    assert.ok(activeIds.includes('livex-lwin'));
    assert.ok(activeIds.includes('natural-earth'));

    for (const source of active) {
      assert.ok(source.links.length > 0, `${source.id} must expose links`);
      for (const link of source.links) {
        assert.match(link.url, /^https:\/\//, `${source.id} link must be https`);
      }
    }
  });

  it('does not claim INSEE SIRENE while no SIRENE records ship', () => {
    const active = getActiveReferenceSources();
    for (const source of active) {
      const combined = `${source.id} ${source.name} ${source.summary} ${source.modificationDisclosure ?? ''}`;
      assert.doesNotMatch(
        combined,
        /\b(INSEE|SIRENE)\b/i,
        `${source.id} must not claim INSEE SIRENE before records ship`,
      );
    }
  });

  it('credits the ERA5-Land time-series dataset that the shipped weather file names', () => {
    const era5Land = REFERENCE_DATA_SOURCES.find(
      (s) => s.id === 'copernicus-era5-land',
    );
    assert.ok(era5Land, 'copernicus-era5-land entry must exist');
    assert.equal(era5Land.license, 'CC BY 4.0');
    assert.equal(
      `${era5Land.summary} ${era5Land.modificationDisclosure}`,
      'Contains modified Copernicus Climate Change Service information 2025. ' +
        'Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains. ' +
        'Copernicus Climate Change Service (2025): ERA5 Land hourly time-series data from 1950 to present. ' +
        'Copernicus Climate Change Service (C3S) Climate Data Store (CDS). DOI: 10.24381/ee82e357 (Accessed on 14-Dec-2026) ' +
        '© European Centre for Medium-Range Weather Forecasts (ECMWF). ' +
        'Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0). ' +
        'vynr used hourly ERA5-Land time series to calculate mean air temperature at 2 m (°C) and total precipitation (mm) for estimated local Growing and Harvest windows. ' +
        'Where available, comparisons use matching seasons in 1991–2020. These windows do not identify observed picking dates.',
    );
    assert.deepEqual(
      era5Land.links.map((l) => l.url),
      [
        'https://doi.org/10.24381/ee82e357',
        'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-timeseries',
        'https://creativecommons.org/licenses/by/4.0/',
      ],
    );
  });

  it('credits the ERA5 monthly single-levels dataset for annual and partial-year 2026 world grids', () => {
    const era5Monthly = REFERENCE_DATA_SOURCES.find(
      (s) => s.id === 'copernicus-era5-monthly',
    );
    assert.ok(era5Monthly, 'copernicus-era5-monthly entry must exist');
    assert.equal(era5Monthly.active, true);
    assert.equal(era5Monthly.license, 'CC BY 4.0');
    assert.equal(
      `${era5Monthly.summary} ${era5Monthly.modificationDisclosure}`,
      'Contains modified Copernicus Climate Change Service information 2025–2026. ' +
        'Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains. ' +
        'Hersbach, H., Bell, B., Berrisford, P., Biavati, G., Horányi, A., Muñoz Sabater, J., Nicolas, J., Peubey, C., Radu, R., Rozum, I., Schepers, D., Simmons, A., Soci, C., Dee, D., Thépaut, J-N. (2023): ' +
        'ERA5 monthly averaged data on single levels from 1940 to present. ' +
        'Copernicus Climate Change Service (C3S) Climate Data Store (CDS). DOI: 10.24381/cds.f17050d7 ' +
        '© European Centre for Medium-Range Weather Forecasts (ECMWF). ' +
        'Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0). ' +
        'vynr weights ERA5 monthly grid cells by spherical area and monthly temperatures by days, and sums monthly precipitation depths for complete UTC years (1950–2025) and for the partial year January to November 2026.',
    );
    assert.deepEqual(
      era5Monthly.links.map((l) => l.url),
      [
        'https://doi.org/10.24381/cds.f17050d7',
        'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels-monthly-means',
        'https://creativecommons.org/licenses/by/4.0/',
      ],
    );
  });

  it('includes licence links for official wine registers and courtesy credit for Natural Earth', () => {
    const registers = REFERENCE_DATA_SOURCES.find(
      (s) => s.id === 'official-wine-registers',
    );
    assert.ok(registers, 'official-wine-registers entry must exist');
    assert.match(registers.summary, /INAO via data\.gouv\.fr/);
    assert.deepEqual(
      registers.links.map((l) => l.url),
      [
        'https://www.data.gouv.fr/',
        'https://spdx.org/licenses/etalab-2.0.html',
        'https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/',
        'https://creativecommons.org/licenses/by/4.0/',
        'https://www.ttb.gov/',
      ],
    );

    const naturalEarth = REFERENCE_DATA_SOURCES.find(
      (s) => s.id === 'natural-earth',
    );
    assert.ok(naturalEarth, 'natural-earth entry must exist');
    assert.equal(naturalEarth.active, true);
    assert.equal(naturalEarth.license, 'Public Domain');
    assert.match(naturalEarth.summary, /Made with Natural Earth/);
    assert.match(naturalEarth.summary, /courtesy/i);
    assert.deepEqual(
      naturalEarth.links.map((l) => l.url),
      [
        'https://www.naturalearthdata.com/',
        'https://www.naturalearthdata.com/about/terms-of-use/',
      ],
    );
  });

  it('exposes the public VRDB reference-data download manifest and signature URLs', () => {
    assert.equal(
      REFERENCE_DATA_DOWNLOADS.manifestUrl,
      'https://refdata.vynr.app/vrdb/r1/manifest_v2.json',
    );
    assert.equal(
      REFERENCE_DATA_DOWNLOADS.signatureUrl,
      'https://refdata.vynr.app/vrdb/r1/manifest_v2.json.sig',
    );
    assert.equal(
      REFERENCE_DATA_DOWNLOADS.blobUrlTemplate,
      'https://refdata.vynr.app/vrdb/r1/blobs/<sha256>.vrdb',
    );
  });

  it('keeps LWIN attribution active with CC BY 4.0 and non-pricing clarity', () => {
    const lwin = REFERENCE_DATA_SOURCES.find((s) => s.id === 'livex-lwin');
    assert.ok(lwin, 'livex-lwin entry must exist');
    assert.equal(lwin.active, true);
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
    const start = aboutPage.indexOf('id="sources"');
    const end = aboutPage.indexOf('id="silly-jam"');
    assert.ok(start !== -1 && end > start, 'sources section must precede Who makes it');

    const sourcesSection = aboutPage.slice(start, end);
    assert.match(sourcesSection, /<dl className="foundations">/);
    assert.match(sourcesSection, /getActiveReferenceSources\(\)\.map/);
    assert.match(sourcesSection, /<dt>\{source\.name\}\.<\/dt>/);
    assert.match(sourcesSection, /source\.links\.map/);
    assert.match(sourcesSection, /href=\{link\.url\}/);
    assert.match(sourcesSection, /REFERENCE_DATA_DOWNLOADS\.manifestUrl/);
    assert.match(sourcesSection, /REFERENCE_DATA_DOWNLOADS\.signatureUrl/);
    assert.match(sourcesSection, /REFERENCE_DATA_DOWNLOADS\.blobUrlTemplate/);
    assert.match(sourcesSection, /rel="noopener noreferrer"/);
  });
});
