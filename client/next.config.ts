import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product images are served from Cloudinary, but the API accepts any
    // image URL, so allow any https host to avoid runtime crashes.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
