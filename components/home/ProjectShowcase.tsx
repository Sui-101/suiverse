import { serverApi } from '@/lib/api/server';
import ProjectCard from '@/components/projects/ProjectCard';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default async function ProjectShowcase() {
  const { items: projects } = await serverApi.project.list({
    idx: 1,
    size: 6,
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">
          Ecosystem Projects
        </h2>
        <p className="text-xl text-gray-300">
          Explore innovative projects building on Sui
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects && projects.map((project) => (
          <ProjectCard key={project.project_id} project={project} />
        ))}
      </div>
      
      <div className="text-center mt-12">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-semibold text-lg transition-colors"
        >
          Discover All Projects
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}