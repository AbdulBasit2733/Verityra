import type { NextConfig } from "next"
import bundleAnalyzer from "@next/bundle-analyzer"

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})

const nextConfig: NextConfig = {
  // The development badge can intercept taps on the mobile navigation trigger.
  devIndicators: false,
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
}

export default withBundleAnalyzer(nextConfig)
