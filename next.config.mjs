/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build plain HTML files, so the site can be hosted anywhere (Firebase Hosting later).
  output: 'export',
  // Fixed build id so a redeploy only changes the files that really changed.
  generateBuildId: async () => 'nwk-league',
  trailingSlash: true,
  images: {unoptimized: true},
};
export default nextConfig;
