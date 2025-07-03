import { getArticle } from "@/lib/mdx";
import { MDXRemote } from "next-mdx-remote/rsc";
import QuizModal from "@/components/QuizModal";
export default async function ArticlePage({ params }: any) {
  const { content, frontMatter } = await getArticle(params.slug);
  return (
    <section className="w-full max-w-2xl py-10 mx-auto">
      <div className="p-8 border shadow-lg rounded-2xl bg-white/80 border-sky-200">
        <h1 className="mb-4 text-3xl font-bold">{frontMatter.title}</h1>
        <MDXRemote source={content} />
        {frontMatter.quiz && <QuizModal quiz={frontMatter.quiz} />}
      </div>
    </section>
  );
}
