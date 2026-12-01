/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@pho-minh/ui',
    '@pho-minh/design-tokens',
    '@pho-minh/api-client',
    '@pho-minh/shared-types',
  ],
  reactStrictMode: true,
  // Bắt buộc chặn Google index toàn bộ Admin (mục 4 tài liệu FE).
  // G1–G8 đã gộp thành 1 trang /analytics?tab=…; link/bookmark cũ chuyển sang (query cũ như ?days= được giữ).
  async redirects() {
    return [
      {
        source: '/analytics/:tab(g1|g2|g3|g4|g5|g7|g8)',
        destination: '/analytics?tab=:tab',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

module.exports = nextConfig;
