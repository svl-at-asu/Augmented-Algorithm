import type { NextConfig } from "next";

type RemotePattern = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

// Comma-separated origins that next/image may load from,
// e.g. "http://localhost:9010,https://my-bucket.s3.amazonaws.com"
const imageRemoteOrigins = (
  process.env.IMAGE_REMOTE_ORIGINS ?? "http://localhost:9010"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const remotePatterns: RemotePattern[] = imageRemoteOrigins.map((origin) => {
  const url = new URL(origin);
  return {
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    ...(url.port && { port: url.port }),
  };
});

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
};

export default nextConfig;
