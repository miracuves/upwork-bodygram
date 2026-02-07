/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow Bodygram widget script
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
