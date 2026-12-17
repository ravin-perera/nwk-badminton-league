/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build plain HTML files, so the site can be hosted anywhere (Firebase Hosting later).
  output: 'export',
  trailingSlash: true,
  images: {unoptimized: true},
};
export default nextConfig;
