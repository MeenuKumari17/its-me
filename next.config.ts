import type { NextConfig } from "next";

const previewHost = process.env.CODEX_PREVIEW_HOST;

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: previewHost ? [previewHost] : [],
};

export default nextConfig;
