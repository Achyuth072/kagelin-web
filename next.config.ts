import type { NextConfig } from "next";
import { APP_URL, APP_VERSION } from "@/lib/site";

async function fetchLatestAppVersion(): Promise<string> {
  try {
    const res = await fetch(
      "https://api.github.com/repos/Achyuth072/kagelin/releases/latest",
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!res.ok) return APP_VERSION;
    const data = (await res.json()) as { tag_name?: unknown };
    return typeof data.tag_name === "string" && data.tag_name.trim()
      ? data.tag_name.trim()
      : APP_VERSION;
  } catch {
    return APP_VERSION;
  }
}

export default async function nextConfig(): Promise<NextConfig> {
  const appVersion = await fetchLatestAppVersion();

  return {
    reactStrictMode: true,
    env: {
      NEXT_PUBLIC_APP_VERSION: appVersion,
    },
    async redirects() {
      return [
        {
          source: "/login",
          destination: `${APP_URL}/login`,
          permanent: true,
        },
      ];
    },
  };
}
