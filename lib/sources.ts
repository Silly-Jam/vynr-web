export interface ReferenceDataSourceLink {
  label: string;
  url: string;
}

export interface ReferenceDataSource {
  id: string;
  name: string;
  license: string;
  summary: string;
  modificationDisclosure?: string;
  links: ReferenceDataSourceLink[];
  active: boolean;
}

export const REFERENCE_DATA_DOWNLOADS = {
  manifestUrl: 'https://refdata.vynr.app/vrdb/r1/manifest_v2.json',
  signatureUrl: 'https://refdata.vynr.app/vrdb/r1/manifest_v2.json.sig',
  blobUrlTemplate: 'https://refdata.vynr.app/vrdb/r1/blobs/<sha256>.vrdb',
} as const;

// INSEE SIRENE (Etalab Licence Ouverte 2.0) is intentionally omitted until
// SIRENE-corroborated producer records actually ship in a release.
export const REFERENCE_DATA_SOURCES: readonly ReferenceDataSource[] = [
  {
    id: 'copernicus-era5-land',
    name: 'Copernicus Climate Change Service (ERA5-Land)',
    license: 'CC BY 4.0',
    summary:
      'Contains modified Copernicus Climate Change Service information 2025. Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains. Copernicus Climate Change Service (2025): ERA5 Land hourly time-series data from 1950 to present. Copernicus Climate Change Service (C3S) Climate Data Store (CDS). DOI: 10.24381/ee82e357 (Accessed on 14-Dec-2026) © European Centre for Medium-Range Weather Forecasts (ECMWF). Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0).',
    modificationDisclosure:
      'vynr used hourly ERA5-Land time series to calculate mean air temperature at 2 m (°C) and total precipitation (mm) for estimated local Growing and Harvest windows. Where available, comparisons use matching seasons in 1991–2020. These windows do not identify observed picking dates.',
    links: [
      {
        label: 'DOI',
        url: 'https://doi.org/10.24381/ee82e357',
      },
      {
        label: 'CDS dataset',
        url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-timeseries',
      },
      {
        label: 'Licence',
        url: 'https://creativecommons.org/licenses/by/4.0/',
      },
    ],
    active: true,
  },
  {
    id: 'copernicus-era5-monthly',
    name: 'Copernicus Climate Change Service (ERA5)',
    license: 'CC BY 4.0',
    summary:
      'Contains modified Copernicus Climate Change Service information 2025–2026. Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains. Hersbach, H., Bell, B., Berrisford, P., Biavati, G., Horányi, A., Muñoz Sabater, J., Nicolas, J., Peubey, C., Radu, R., Rozum, I., Schepers, D., Simmons, A., Soci, C., Dee, D., Thépaut, J-N. (2023): ERA5 monthly averaged data on single levels from 1940 to present. Copernicus Climate Change Service (C3S) Climate Data Store (CDS). DOI: 10.24381/cds.f17050d7 © European Centre for Medium-Range Weather Forecasts (ECMWF). Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0).',
    modificationDisclosure:
      'vynr weights ERA5 monthly grid cells by spherical area and monthly temperatures by days, and sums monthly precipitation depths for complete UTC years (1950–2025) and for the partial year January to November 2026.',
    links: [
      {
        label: 'DOI',
        url: 'https://doi.org/10.24381/cds.f17050d7',
      },
      {
        label: 'CDS dataset',
        url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels-monthly-means',
      },
      {
        label: 'Licence',
        url: 'https://creativecommons.org/licenses/by/4.0/',
      },
    ],
    active: true,
  },
  {
    id: 'official-wine-registers',
    name: 'Official wine and geographical registers',
    license: 'Etalab Licence Ouverte 2.0 / EU (CC BY 4.0) / U.S. Federal Public Domain',
    summary:
      'Appellation, geographical indication and producer recognition references include French government open data (INAO via data.gouv.fr), the European Union eAmbrosia register, and the U.S. TTB bonded winery register.',
    links: [
      {
        label: 'data.gouv.fr',
        url: 'https://www.data.gouv.fr/',
      },
      {
        label: 'Etalab Licence Ouverte 2.0',
        url: 'https://spdx.org/licenses/etalab-2.0.html',
      },
      {
        label: 'eAmbrosia',
        url: 'https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/',
      },
      {
        label: 'EU reuse (CC BY 4.0)',
        url: 'https://creativecommons.org/licenses/by/4.0/',
      },
      {
        label: 'TTB',
        url: 'https://www.ttb.gov/',
      },
    ],
    active: true,
  },
  {
    id: 'wikidata',
    name: 'Wikidata',
    license: 'CC0 1.0 Public Domain',
    summary:
      'Public-domain structured wine producer entities and multilingual labels used to support offline recognition.',
    links: [
      {
        label: 'Wikidata',
        url: 'https://www.wikidata.org/',
      },
      {
        label: 'Licence',
        url: 'https://creativecommons.org/publicdomain/zero/1.0/',
      },
    ],
    active: true,
  },
  {
    id: 'livex-lwin',
    name: 'Liv-ex Wine Identification Number (LWIN)',
    license: 'CC BY 4.0',
    summary:
      'Wine identification data provided by Liv-ex under the Creative Commons Attribution 4.0 International licence.',
    modificationDisclosure:
      'Selected data has been adapted and normalised for use in vynr. Use of LWIN does not imply endorsement by or affiliation with Liv-ex, and Liv-ex does not supply pricing, valuations, or recommendations to vynr.',
    links: [
      {
        label: 'Liv-ex',
        url: 'https://www.liv-ex.com/lwin/',
      },
      {
        label: 'Licence',
        url: 'https://creativecommons.org/licenses/by/4.0/',
      },
    ],
    // Active for 1.2.2 builds shipping LWIN recognition producers in bundled VRDB (SJAM-2322).
    active: true,
  },
  {
    id: 'natural-earth',
    name: 'Natural Earth',
    license: 'Public Domain',
    summary:
      'Made with Natural Earth (1:10m cultural vectors, v5.1.1). Free vector and raster map data in the public domain, used for Atlas coastlines, country outlines, and plates (credited as a courtesy; attribution is not required).',
    links: [
      {
        label: 'Natural Earth',
        url: 'https://www.naturalearthdata.com/',
      },
      {
        label: 'Terms of Use',
        url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
    ],
    active: true,
  },
];

export function getActiveReferenceSources(): ReferenceDataSource[] {
  return REFERENCE_DATA_SOURCES.filter((source) => source.active);
}
