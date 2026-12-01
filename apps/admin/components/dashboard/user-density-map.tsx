'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import maplibregl, { type MapLayerMouseEvent } from 'maplibre-gl';
import * as React from 'react';

import { createAdminMap } from '@/components/map/create-admin-map';
import {
  areaRings,
  densityBounds,
  densityFeatures,
  type DensityCell,
  type MapArea,
} from '@/lib/user-density';

const WINE = '#881144';
const ROSE = '#C24366';
const fmt = (n: number) => n.toLocaleString('vi-VN');

/** Nội dung bong bóng của 1 ô — dựng bằng DOM (tên khu do admin nhập, không chèn HTML). */
function popupContent(props: { users: number; active7d: number; area: string | null }) {
  const root = document.createElement('div');
  root.className = 'text-xs leading-relaxed text-stone-800';
  const lines = [
    `${fmt(props.users)} người dùng`,
    `${fmt(props.active7d)} hoạt động 7 ngày qua`,
    props.area ? `Trong khu ${props.area}` : 'Ngoài khu thí điểm',
  ];
  lines.forEach((text, index) => {
    const line = document.createElement('div');
    if (index === 0) line.className = 'font-semibold text-stone-900';
    line.textContent = text;
    root.appendChild(line);
  });
  return root;
}

function addLayers(map: maplibregl.Map, cells: DensityCell[], areas: MapArea[]) {
  map.addSource('areas', { type: 'geojson', data: areaRings(areas) });
  map.addLayer({
    id: 'area-fill',
    type: 'fill',
    source: 'areas',
    paint: { 'fill-color': ROSE, 'fill-opacity': 0.05 },
  });
  map.addLayer({
    id: 'area-line',
    type: 'line',
    source: 'areas',
    paint: { 'line-color': ROSE, 'line-width': 1.5, 'line-dasharray': [3, 3] },
  });
  map.addSource('density', { type: 'geojson', data: densityFeatures(cells, areas) });
  map.addLayer({
    id: 'density-dots',
    type: 'circle',
    source: 'density',
    paint: {
      'circle-color': WINE,
      'circle-radius': ['get', 'radius'],
      'circle-opacity': ['get', 'opacity'],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 1.5,
    },
  });
}

// Bản đồ mật độ (Goong qua MapLibre — chỉ chạy trên trình duyệt, nạp qua next/dynamic ssr:false). Mỗi chấm là TÂM 1 ô
// lưới, to và đậm theo số người; viền nét đứt là khu thí điểm. Nút +/- và lăn chuột để phóng to / thu nhỏ; rê hoặc
// chạm vào chấm để xem số liệu ô.
export default function UserDensityMap({
  cells,
  areas,
}: {
  cells: DensityCell[];
  areas: MapArea[];
}) {
  const container = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!container.current) return;
    const bounds = densityBounds(cells);
    const map = createAdminMap(container.current);
    const popup = new maplibregl.Popup({ closeButton: false, offset: 12 });
    const showPopup = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature || feature.geometry.type !== 'Point') return;
      const [lng, lat] = feature.geometry.coordinates as [number, number];
      popup
        .setLngLat([lng, lat])
        .setDOMContent(popupContent(feature.properties as Parameters<typeof popupContent>[0]))
        .addTo(map);
    };
    map.on('load', () => {
      addLayers(map, cells, areas);
      if (bounds) map.fitBounds(bounds, { padding: 80, maxZoom: 15, duration: 0 });
    });
    map.on('mousemove', 'density-dots', (event) => {
      map.getCanvas().style.cursor = 'pointer';
      showPopup(event);
    });
    map.on('click', 'density-dots', showPopup);
    map.on('mouseleave', 'density-dots', () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    });
    return () => map.remove();
  }, [cells, areas]);

  return <div ref={container} className="h-full w-full" />;
}
