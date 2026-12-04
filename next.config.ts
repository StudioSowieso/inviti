import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // /homepage was een kopie van de homepage; permanent (308) doorsturen voorkomt dubbele inhoud.
  async redirects() {
    return [{ source: "/homepage", destination: "/", permanent: true }];
  },
  // De previewomgeving is openbaar bereikbaar op preview.proostmee.nl, maar mag nooit in zoekmachines komen.
  async headers() {
    if (process.env.VERCEL_ENV === "production") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] }];
  },
};

export default nextConfig;
