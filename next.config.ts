import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // /homepage was een kopie van de homepage; permanent (308) doorsturen voorkomt dubbele inhoud.
  async redirects() {
    return [{ source: "/homepage", destination: "/", permanent: true }];
  },
};

export default nextConfig;
