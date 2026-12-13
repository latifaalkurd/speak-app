import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the microphone on our own pages (needed for speech recognition).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Permissions-Policy", value: "microphone=(self)" }],
      },
    ];
  },
};

export default nextConfig;
