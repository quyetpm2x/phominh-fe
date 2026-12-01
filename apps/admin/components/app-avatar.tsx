'use client';

import * as React from 'react';

// Avatar tròn như trên app: ảnh đại diện nếu có (và tải được), không thì chữ cái đầu của tên trên nền màu thương hiệu.
export function AppAvatar({
  name,
  url,
  size = 40,
}: {
  name: string;
  url?: string | null;
  size?: number;
}) {
  const [failed, setFailed] = React.useState(false);
  const box = { width: size, height: size };
  if (url && !failed)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ảnh đại diện từ storage, domain động theo dự án
      <img
        src={url}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        style={box}
        className="flex-none rounded-full object-cover"
      />
    );
  return (
    <span
      aria-hidden="true"
      style={{ ...box, fontSize: size * 0.42 }}
      className="bg-admin-wine flex flex-none items-center justify-center rounded-full font-semibold text-white"
    >
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
