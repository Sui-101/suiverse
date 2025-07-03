import ProjectList from '@/components/projects/ProjectList';

export const metadata = {
  title: 'Projects | SuiVerse',
};

export default function ProjectsPage() {
  return (
    <section className="w-full max-w-5xl mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold">Ecosystem Projects</h1>
      <ProjectList />
    </section>
  );
}
