'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { DtoArticleResponse, DtoProjectResponse, V1ProjectsGetStatusEnum, articlesApi, projectsApi } from '@/src/infrastructure/api';
import ProfileHeader from './ProfileHeader';
import ProfileStats from './ProfileStats';
import ProfileContent from './ProfileContent';
import EditProfileModal from './EditProfileModal';

export default function ProfileDashboard() {
  const { auth, setAuth } = useCleanAuth();
  const user = auth?.user;
  const updateUser = (newUser: any) => setAuth({ ...auth!, user: newUser });
  const [activeTab, setActiveTab] = useState<'articles' | 'projects' | 'points' | 'settings'>('articles');
  const [userArticles, setUserArticles] = useState<DtoArticleResponse[]>([]);
  const [userProjects, setUserProjects] = useState<DtoProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const hasLoadedRef = useRef(false);

  const loadUserContent = useCallback(async () => {
    if (!user?.id || hasLoadedRef.current) return;
    
    try {
      setLoading(true);
      hasLoadedRef.current = true;
      
      // Load user's articles with error handling
      try {
        const articlesResponse = await articlesApi.v1ArticlesGet({
          page: 1,
          perPage: 10,
          registrarId: user.id,
          includeDraft: true
        });
        // Check if response has data array directly or nested in items
        const articles = Array.isArray(articlesResponse?.data?.data) 
          ? articlesResponse.data.data 
          : articlesResponse?.data?.data || [];
        setUserArticles(articles);
      } catch (articleError: any) {
        console.error('Failed to load articles:', articleError);
        // Don't fail entirely if articles fail to load
        setUserArticles([]);
      }
      
      // Load user's projects with error handling
      try {
        const projectsResponse = await projectsApi.v1ProjectsGet({
          page: 1,
          perPage: 50,
          userId: user.id,
        });
        // Check if response has data array directly or nested in items
        const allProjects = Array.isArray(projectsResponse?.data?.data)
          ? projectsResponse.data.data
          : projectsResponse?.data?.data || [];
        const userProjects = allProjects.filter(p => p?.user_id === user.id) || [];
        setUserProjects(userProjects);
      } catch (projectError: any) {
        console.error('Failed to load projects:', projectError);
        // Don't fail entirely if projects fail to load
        setUserProjects([]);
      }
    } catch (error: any) {
      console.error('Failed to load user content:', error);
      // Reset hasLoadedRef if there was a critical error
      if (error?.response?.status >= 500) {
        hasLoadedRef.current = false;
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]); // Only recreate when user.id changes

  useEffect(() => {
    if (user?.id && !hasLoadedRef.current) {
      loadUserContent();
    } else if (!user?.id) {
      setLoading(false);
      hasLoadedRef.current = false; // Reset when user logs out
    }
  }, [user?.id, loadUserContent]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <ProfileHeader 
        user={user} 
        onEdit={() => setShowEditModal(true)}
      />
      
      <ProfileStats 
        user={user}
        articlesCount={userArticles?.length || 0}
        projectsCount={userProjects?.length || 0}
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
            // Update the user in auth context with the refreshed data
            updateUser(updatedUser);
            
            // Reset the loaded flag to trigger a refresh of articles and projects
            hasLoadedRef.current = false;
            
            // Reload user content with updated data
            loadUserContent();
            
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
