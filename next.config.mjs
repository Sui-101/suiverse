import withMDX from "@next/mdx";

export default await withMDX({ extension: /\.mdx?$/ })({
  reactStrictMode: true,
  pageExtensions: ["ts", "tsx", "mdx"],
  output: 'standalone',
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  images: {
    domains: [
      "img.bgstatic.com",
      "cdn.prod.website-files.com",
      "blog.sui.io",
      "encrypted-tbn0.gstatic.com",
      "pbs.twimg.com",
      "miro.medium.com",
      "abs.twimg.com",
      "4pillars.io",
      "muycfsrwjjlylklhfgho.supabase.co",
      "s3.suiverse.org",
      "example.com",
      "via.placeholder.com",
      "picsum.photos",
      "images.unsplash.com"
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
});
