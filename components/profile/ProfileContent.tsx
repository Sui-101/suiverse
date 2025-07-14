'use client';

import { ArticleResponse } from '@/types/article';
import { ProjectResponse } from '@/types/project';
import UserArticles from './UserArticles';
import UserProjects from './UserProjects';
import PointHistory from './PointHistroy';
import UserSettings from './UserSettings';

interface ProfileContentProps {
  activeTab: 'articles' | 'projects' | 'points' | 'settings';
  articles: ArticleResponse[];
  projects: ProjectResponse[];
  loading: boolean;
}

export default function ProfileContent({ 
  activeTab, 
  articles, 
  projects, 
  loading 
}: ProfileContentProps) {
  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-800 rounded-lg" />
        ))}
      </div>
    );
  }

  switch (activeTab) {
    case 'articles':
      return <UserArticles articles={articles} />;
    case 'projects':
      return <UserProjects projects={projects} />;
    case 'points':
      return <PointHistory />;
    case 'settings':
      return <UserSettings />;
    default:
      return null;
  }
}