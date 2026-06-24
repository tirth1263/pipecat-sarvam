/** @type {import('next').NextConfig} */
const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  output: isGithubPages ? "export" : "standalone",
  basePath: isGithubPages ? "/pipecat-sarvam" : "",
  assetPrefix: isGithubPages ? "/pipecat-sarvam/" : undefined,
  images: {
    unoptimized: true,
  },
  trailingSlash: isGithubPages,
};

export default nextConfig;
