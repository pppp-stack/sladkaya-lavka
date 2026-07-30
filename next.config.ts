import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    // Avoid hard crashes when a local asset path is missing during development
    unoptimized: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
