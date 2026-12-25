/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  // Keeps `next dev` from writing an AGENTS.md file into the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    // Uploads are served from this site. Allowing every host would let anyone resize images through this server.
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
};

export default nextConfig;
