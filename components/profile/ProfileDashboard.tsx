'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/providers/AuthProvider';
import { api } from '@/lib/api/client';
import { ArticleResponse } from '@/types/article';
import { ProjectResponse } from '@/types/project';
import ProfileHeader from './ProfileHeader';
import ProfileStats from './ProfileStats';
import ProfileContent from './ProfileContent';
import EditProfileModal from './EditProfileModal';

export default function ProfileDashboard() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'articles' | 'projects' | 'points' | 'settings'>('articles');
  const [userArticles, setUserArticles] = useState<ArticleResponse[]>([]);
  const [userProjects, setUserProjects] = useState<ProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserContent();
    }
  }, [user]);

  const loadUserContent = async () => {
    try {
      setLoading(true);
      
      // Load user's articles
      const articles = await api.article.list({
        idx: 1,
        size: 50,
        author_id: user?.user_id,
      });
      setUserArticles(articles.items);
      
      // Load user's projects (would need submitter_id filter in API)
      const projects = await api.project.list({
        idx: 1,
        size: 50,
      });
      const userProjects = projects.items.filter(p => p.submitter.user_id === user?.user_id);
      setUserProjects(userProjects);
    } catch (error) {
      console.error('Failed to load user content:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <ProfileHeader 
        user={user} 
        onEdit={() => setShowEditModal(true)}
      />
      
      <ProfileStats 
        user={user}
        articlesCount={userArticles.length}
        projectsCount={userProjects.length}
      />
      
      <div className="mt-8">
        {/* Tab Navigation */}
        <div className="flex gap-2 p-2 bg-gray-800/50 backdrop-blur-sm rounded-lg mb-6">
          <TabButton
            active={activeTab === 'articles'}
            onClick={() => setActiveTab('articles')}
          >
            Articles
          </TabButton>
          <TabButton
            active={activeTab === 'projects'}
            onClick={() => setActiveTab('projects')}
          >
            Projects
          </TabButton>
          <TabButton
            active={activeTab === 'points'}
            onClick={() => setActiveTab('points')}
          >
            Points History
          </TabButton>
          <TabButton
            active={activeTab === 'settings'}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </TabButton>
        </div>
        
        {/* Tab Content */}
        <ProfileContent
          activeTab={activeTab}
          articles={userArticles}
          projects={userProjects}
          loading={loading}
        />
      </div>
      
      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          user={user}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updatedUser) => {
            updateUser(updatedUser);
            setShowEditModal(false);
          }}
        />
      )}
    </div>
  );
}

function TabButton({ 
  active, 
  onClick, 
  children 
}: { 
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md font-medium transition-all ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
      }`}
    >
      {children}
    </button>
  );
}
