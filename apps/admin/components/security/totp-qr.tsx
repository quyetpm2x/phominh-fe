'use client';

import QRCode from 'qrcode';
import * as React from 'react';

// Mã QR của link otpauth:// — tự vẽ SVG từ ma trận điểm (QRCode.create), không xuất ảnh: nét sắc ở mọi cỡ, màu theo
// token (currentColor), và khoá bí mật không thành file ảnh nằm trong cache trình duyệt. Viền trắng 4 ô theo chuẩn QR
// để app xác thực quét chắc chắn.
const QUIET_ZONE = 4;

export function TotpQr({ uri, label }: { uri: string; label: string }) {
  const { size, path } = React.useMemo(() => {
    const { modules } = QRCode.create(uri, { errorCorrectionLevel: 'M' });
    const parts: string[] = [];
    for (let row = 0; row < modules.size; row++) {
      for (let col = 0; col < modules.size; col++) {
        if (modules.get(row, col)) parts.push(`M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`);
      }
    }
    return { size: modules.size + QUIET_ZONE * 2, path: parts.join('') };
  }, [uri]);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-44 rounded-lg bg-white text-stone-900 ring-1 ring-stone-200"
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
