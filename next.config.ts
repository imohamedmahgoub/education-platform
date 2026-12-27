import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// This computer's own network addresses, so a phone on the same Wi-Fi can use the dev server
const lanAddresses = Object.values(networkInterfaces())
  .flatMap((list) => list ?? [])
  .filter((item) => item.family === "IPv4" && !item.internal)
  .map((item) => item.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: lanAddresses,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
