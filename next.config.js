/** @type {import('next').NextConfig} */
const nextConfig = {
  // We run Next behind a custom server (server.js) so Socket.io can share
  // the same HTTP server/port. No special Next config is required for that.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
