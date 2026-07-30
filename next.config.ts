import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    // Avoid hard crashes when a local asset path is missing during development
    unoptimized: process.env.NODE_ENV === "development",
  },
  async redirects() {
    return [
      // "constructor" is a reserved Object key and breaks Vercel deploy packaging
      {
        source: "/constructor",
        destination: "/konstruktor",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
