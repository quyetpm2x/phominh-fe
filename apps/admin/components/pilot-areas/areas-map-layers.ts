import type maplibregl from 'maplibre-gl';

import { WINE_HEX } from '@/lib/chart-palette';
import { areaFeatures, draftFeatures } from '@/lib/pilot-area-map';

const WINE = WINE_HEX.wine;
const ROSE = WINE_HEX.rose;
const STONE = '#8A7B80';

export function addAreaLayers(map: maplibregl.Map) {
  map.addSource('areas', { type: 'geojson', data: areaFeatures([], null) });
  map.addSource('draft', { type: 'geojson', data: draftFeatures(null) });
  map.addLayer({
    id: 'areas-fill',
    type: 'fill',
    source: 'areas',
    paint: {
      'fill-color': ['case', ['get', 'active'], WINE, STONE],
      'fill-opacity': ['case', ['get', 'focused'], 0.16, ['get', 'active'], 0.08, 0.05],
    },
  });
  map.addLayer({
    id: 'areas-line-active',
    type: 'line',
    source: 'areas',
    filter: ['==', ['get', 'active'], true],
    paint: { 'line-color': WINE, 'line-width': ['case', ['get', 'focused'], 3, 1.5] },
  });
  map.addLayer({
    id: 'areas-line-inactive',
    type: 'line',
    source: 'areas',
    filter: ['==', ['get', 'active'], false],
    paint: {
      'line-color': STONE,
      'line-width': ['case', ['get', 'focused'], 3, 1.5],
      'line-dasharray': [2, 2],
    },
  });
  map.addLayer({
    id: 'draft-fill',
    type: 'fill',
    source: 'draft',
    filter: ['==', ['get', 'kind'], 'ring'],
    paint: { 'fill-color': ROSE, 'fill-opacity': 0.14 },
  });
  map.addLayer({
    id: 'draft-line',
    type: 'line',
    source: 'draft',
    filter: ['==', ['get', 'kind'], 'ring'],
    paint: { 'line-color': ROSE, 'line-width': 2.5, 'line-dasharray': [3, 2] },
  });
  map.addLayer({
    id: 'draft-center',
    type: 'circle',
    source: 'draft',
    filter: ['==', ['get', 'kind'], 'center'],
    paint: {
      'circle-color': WINE,
      'circle-radius': 6,
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 2,
    },
  });
}
