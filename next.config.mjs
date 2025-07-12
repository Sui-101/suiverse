import withMDX from "@next/mdx";

export default await withMDX({ extension: /\.mdx?$/ })({
  reactStrictMode: true,
  pageExtensions: ["ts", "tsx", "mdx"],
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
      "s3.suiverse.org"
    ],
  },
});
