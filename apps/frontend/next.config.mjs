/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@vedaai/shared'],
  experimental: {
    typedRoutes: false,
  },
  async rewrites() {
    // Proxy API + socket calls during local dev so the same origin is used.
    // In production set NEXT_PUBLIC_BACKEND_URL and call it directly.
    const backend = process.env.BACKEND_INTERNAL_URL || 'http://localhost:4000';
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/healthz', destination: `${backend}/healthz` },
    ];
  },
};
export default nextConfig;
