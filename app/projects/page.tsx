import ProjectsDashboard from '@/components/projects/ProjectsDashboard';

export const metadata = {
  title: 'Projects | SuiVerse',
  description: 'Explore innovative projects building on the Sui blockchain',
};

export default function ProjectsPage() {
  return (
    <main className="min-h-screen pt-20">
      <ProjectsDashboard />
    </main>
  );
}