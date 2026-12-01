/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@pho-minh/ui'],
  reactStrictMode: true,
  // Link cũ của từng trang thống kê, giữ nguyên query như ?days=.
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
