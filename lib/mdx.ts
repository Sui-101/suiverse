import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

export async function getArticle(slug: string) {
  const dir = path.join(process.cwd(), "content/articles");
  const file = path.join(dir, `${slug}.mdx`);
  const raw = await fs.readFile(file, "utf8");
  const { data, content } = matter(raw);
  return {
    content,
    frontMatter: data as Record<string, any>,
  };
}


export async function listArticles() {
  const dir = path.join(process.cwd(), "content/articles");
  const files = await fs.readdir(dir);
  const articles = await Promise.all(
    files.filter(f => f.endsWith(".mdx")).map(async (fname) => {
      const slug = fname.replace(/\\.mdx$/, "");
      const raw = await fs.readFile(path.join(dir, fname), "utf8");
      const { data } = matter(raw);
      return { slug, ...data };
    })
  );
  return articles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function listDocs() {
  const dir = path.join(process.cwd(), "content/docs");
  const files = await fs.readdir(dir);
  const docs = await Promise.all(
    files.filter(f => f.endsWith(".mdx")).map(async (fname) => {
      const slug = fname.replace(/\\.mdx$/, "");
      const raw = await fs.readFile(path.join(dir, fname), "utf8");
      const { data } = matter(raw);
      return { slug, ...data };
    })
  );
  return docs;
}
