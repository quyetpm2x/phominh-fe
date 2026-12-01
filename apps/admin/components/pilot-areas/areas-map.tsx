'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import maplibregl, { type GeoJSONSource, type MapLayerMouseEvent } from 'maplibre-gl';
import * as React from 'react';

import { addAreaLayers } from './areas-map-layers';

import { createAdminMap } from '@/components/map/create-admin-map';
import { circlesBounds, type GeoCircle } from '@/lib/geo';
import { areaFeatures, draftFeatures, type MapAreaItem } from '@/lib/pilot-area-map';

const fmt = (n: number) => n.toLocaleString('vi-VN');

export interface AreasMapProps {
  areas: MapAreaItem[];
  /** Khu đang chọn ở bảng — viền dày, bản đồ bay tới. */
  focusId: string | null;
  /** Khu đang sửa — ẩn vòng cũ, vòng xem trước (`draft`) thay chỗ. */
  editingId: string | null;
  draft: GeoCircle | null;
  /** Có thì bấm lên bản đồ để đặt tâm (con trỏ hình chữ thập). */
  onPick?: (lat: number, lng: number) => void;
  /** Đổi giá trị này thì bản đồ khớp lại khung theo `fitTo`. */
  fitKey: string;
  fitTo: GeoCircle[];
}

/** Bong bóng 1 khu — dựng bằng DOM (tên khu do admin nhập, không chèn HTML). */
function popupContent(props: { name: string; active: boolean; users: number; posts: number }) {
  const root = document.createElement('div');
  root.className = 'text-xs leading-relaxed text-stone-800';
  const lines: [string, string][] = [
    [props.name, 'font-semibold text-stone-900'],
    [`${fmt(props.users)} người dùng · ${fmt(props.posts)} bài 30 ngày`, ''],
    [props.active ? 'Đang mở' : 'Đã tắt', props.active ? 'text-admin-green' : 'text-stone-600'],
  ];
  for (const [text, className] of lines) {
    const line = document.createElement('div');
    line.className = className;
    line.textContent = text;
    root.appendChild(line);
  }
  return root;
}

// Bản đồ khu vực thí điểm (Goong qua MapLibre, chỉ chạy trên trình duyệt — nạp qua next/dynamic ssr:false).
export default function AreasMap(props: AreasMapProps) {
  const container = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const [loaded, setLoaded] = React.useState(false);
  const onPick = React.useRef(props.onPick);
  onPick.current = props.onPick;

  React.useEffect(() => {
    if (!container.current) return;
    const map = createAdminMap(container.current);
    mapRef.current = map;
    const popup = new maplibregl.Popup({ closeButton: false, offset: 8 });
    map.on('load', () => {
      addAreaLayers(map);
      setLoaded(true);
    });
    map.on('mousemove', 'areas-fill', (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;
      popup
        .setLngLat(event.lngLat)
        .setDOMContent(popupContent(feature.properties as Parameters<typeof popupContent>[0]))
        .addTo(map);
    });
    map.on('mouseleave', 'areas-fill', () => popup.remove());
    map.on('click', (event) => onPick.current?.(event.lngLat.lat, event.lngLat.lng));
    // Khung đổi cỡ khi mở / đóng form → vẽ lại bản đồ cho khớp (MapLibre chỉ tự theo cỡ cửa sổ).
    const resize = new ResizeObserver(() => map.resize());
    resize.observe(container.current);
    return () => {
      resize.disconnect();
      mapRef.current = null;
      map.remove();
    };
  }, []);

  const picking = Boolean(props.onPick);
  React.useEffect(() => {
    const map = mapRef.current;
    if (map) map.getCanvas().style.cursor = picking ? 'crosshair' : '';
  }, [picking, loaded]);

  const { areas, focusId, editingId, draft } = props;
  React.useEffect(() => {
    const source = mapRef.current?.getSource<GeoJSONSource>('areas');
    source?.setData(areaFeatures(areas, focusId, editingId));
  }, [areas, focusId, editingId, loaded]);

  React.useEffect(() => {
    mapRef.current?.getSource<GeoJSONSource>('draft')?.setData(draftFeatures(draft));
  }, [draft, loaded]);

  // Khớp khung theo `fitKey` (mở trang, chọn khu, mở form) — không khớp lại theo từng phím gõ.
  const fitTo = React.useRef(props.fitTo);
  fitTo.current = props.fitTo;
  React.useEffect(() => {
    const bounds = circlesBounds(fitTo.current);
    if (loaded && bounds) mapRef.current?.fitBounds(bounds, { padding: 48, maxZoom: 15 });
  }, [props.fitKey, loaded]);

  return <div ref={container} className="h-full w-full" />;
}
