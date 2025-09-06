import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['socket.io'],
  webpack: (config: any) => {
    config.externals.push({
      'socket.io-client': 'socket.io-client'
    });
    return config;
  }
};

export default nextConfig;
