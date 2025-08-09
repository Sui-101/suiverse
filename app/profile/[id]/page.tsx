'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Link as LinkIcon, 
  Twitter,
  Github,
  Linkedin,
  Mail,
  UserPlus,
  UserCheck,
  Settings,
  Verified,
  Award,
  Heart,
  MessageCircle,
  Eye,
  Share,
  Bookmark,
  Code,
  Briefcase,
  GraduationCap,
  Sparkles,
  Zap,
  TrendingUp,
  Users,
  FileText,
  FolderOpen,
  Star,
  Edit3,
  Camera,
  MoreVertical
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { usersApi, articlesApi, projectsApi } from '@/src/infrastructure/api';
import { 
  DtoUserResponse, 
  DtoArticleResponse, 
  DtoProjectResponse,
  DtoArticleListPagedResponse,
  DtoProjectListPagedResponse
} from '@/src/infrastructure/api/generated';
import EditProfileModal from '@/components/profile/EditProfileModal';
import UserArticles from '@/components/profile/UserArticles';
import UserProjects from '@/components/profile/UserProjects';
import { toast } from '@/src/presentation/utils/toast';
import { showErrorToast } from '@/src/presentation/utils/errorHandler';
import { AxiosResponse } from 'axios';

type TabType = 'overview' | 'articles' | 'projects' | 'achievements';

// Type guard for checking if response has paginated data structure
function isPaginatedResponse<T>(response: unknown): response is { data?: T[]; meta?: unknown } {
  return typeof response === 'object' && 
    response !== null && 
    'data' in response &&
    Array.isArray((response as { data?: unknown }).data);
}

// Type guard for checking if response has items structure
function hasItemsStructure<T>(response: unknown): response is { items: T[] } {
  return typeof response === 'object' && 
    response !== null && 
    'items' in response &&
    Array.isArray((response as { items?: unknown }).items);
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;
  const { auth, setAuth } = useCleanAuth();
  const currentUser = auth?.user;
  
  const [profile, setProfile] = useState<DtoUserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [userArticles, setUserArticles] = useState<DtoArticleResponse[]>([]);
  const [userProjects, setUserProjects] = useState<DtoProjectResponse[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [backgroundHover, setBackgroundHover] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Check if this is the current user's profile
  const isOwnProfile = currentUser?.id?.toString() === userId;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async (isRefresh = false) => {
    if (!userId) return;
    
    try {
      // Only show loading spinner on initial load, not on refresh
      if (!isRefresh) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      
      // Load user profile
      const profileResponse = await usersApi.v1UsersIdGet({
        id: parseInt(userId)
      });
      
      if (profileResponse.data?.data) {
        setProfile(profileResponse.data.data);
        
        // Load user's content
        await loadUserContent(parseInt(userId));
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      const axiosError = error as { response?: { status: number } };
      if (axiosError?.response?.status === 404) {
        toast.error('User not found');
        router.push('/');
      } else {
        showErrorToast(error, 'Failed to load profile');
      }
    } finally {
      if (!isRefresh) {
        setLoading(false);
      } else {
        setIsRefreshing(false);
      }
    }
  };

  const loadUserContent = async (userId: number) => {
    try {
      // Load articles with proper type
      const articlesResponse: AxiosResponse<DtoArticleListPagedResponse> = await articlesApi.v1ArticlesGet({
        page: 1,
        perPage: 20,
        registrarId: userId,
        includeDraft: isOwnProfile
      });
      
      // Extract articles from the typed response
      let articles: DtoArticleResponse[] = [];
      if (articlesResponse?.data?.data && Array.isArray(articlesResponse.data.data)) {
        articles = articlesResponse.data.data;
      }
      setUserArticles(articles);
      
      // Load projects with proper type
      const projectsResponse: AxiosResponse<DtoProjectListPagedResponse> = await projectsApi.v1ProjectsGet({
        page: 1,
        perPage: 20,
        userId: userId
      });
      
      // Extract projects from the typed response
      let projects: DtoProjectResponse[] = [];
      if (projectsResponse?.data?.data && Array.isArray(projectsResponse.data.data)) {
        // Filter projects by user_id since the API returns all projects
        projects = projectsResponse.data.data.filter(p => p.user_id === userId);
      }
      setUserProjects(projects);
    } catch (error) {
      console.error('Failed to load user content:', error);
      showErrorToast(error, 'Failed to load user content');
    }
  };

  const handleFollow = async () => {
    setIsFollowing(!isFollowing);
    toast.success(isFollowing ? 'Unfollowed' : 'Following');
  };

  const handleProfileUpdate = (updatedUser: DtoUserResponse) => {
    if (isOwnProfile && auth) {
      setAuth({ ...auth, user: updatedUser });
    }
    // Refresh profile without showing loading spinner
    loadProfile(true);
  };

  const formatDate = (date: string | undefined) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full"
        />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-white mb-4">User not found</h1>
          <p className="text-gray-400 mb-8">The profile you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all"
          >
            Go back home
          </button>
        </motion.div>
      </div>
    );
  }

  const stats = [
    { 
      label: 'Articles', 
      value: profile.articles_count || userArticles.length, 
      icon: FileText, 
      color: 'from-blue-500 to-cyan-500' 
    },
    { 
      label: 'Projects', 
      value: profile.projects_count || userProjects.length, 
      icon: FolderOpen, 
      color: 'from-purple-500 to-pink-500' 
    },
    { 
      label: 'Points', 
      value: profile.reputation_score || 0, 
      icon: Zap, 
      color: 'from-yellow-500 to-orange-500' 
    },
    { 
      label: 'Views', 
      value: profile.view_count || userArticles.reduce((sum, a) => sum + (a.view_count || 0), 0), 
      icon: Eye, 
      color: 'from-green-500 to-emerald-500' 
    }
  ];

  return (
    <div className="min-h-screen relative">
      {/* Hero Section with Background */}
      <div className="relative h-[500px] overflow-hidden">
        {/* Background Image or Gradient */}
        <div 
          className="absolute inset-0"
          onMouseEnter={() => setBackgroundHover(true)}
          onMouseLeave={() => setBackgroundHover(false)}
        >
          {profile?.background_picture?.url ? (
            <>
              <Image
                src={profile.background_picture.url}
                alt="Background"
                fill
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-black/30" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-600 via-blue-700 to-purple-800" />
              <div className="absolute inset-0 bg-black/20" />
            </>
          )}
          {/* Animated particles effect */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white/20 rounded-full"
                initial={{ 
                  x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
                  y: Math.random() * 500
                }}
                animate={{ 
                  y: [null, -20, 20, -20],
                  opacity: [0.2, 0.5, 0.2]
                }}
                transition={{ 
                  duration: 10 + Math.random() * 10,
                  repeat: Infinity,
                  delay: Math.random() * 5
                }}
              />
            ))}
          </div>
        </div>

        {/* Background Edit Button */}
        {isOwnProfile && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: backgroundHover ? 1 : 0 }}
            className="absolute top-4 right-4 px-4 py-2 bg-black/50 backdrop-blur-md rounded-lg text-white flex items-center gap-2 hover:bg-black/70 transition-all z-10"
            onClick={() => setShowEditModal(true)}
          >
            <Camera className="w-4 h-4" />
            {profile?.background_picture ? 'Change' : 'Add'} background
          </motion.button>
        )}

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 p-2 bg-white/10 backdrop-blur-md rounded-lg text-white hover:bg-white/20 transition-all z-10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Profile Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 pb-16">
          <div className="max-w-[1600px] mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
              {/* Profile Image & Basic Info */}
              <div className="flex items-end gap-6">
                {/* Profile Image */}
                <motion.div 
                  className="relative"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="w-40 h-40 rounded-2xl border-4 border-white/20 backdrop-blur-sm bg-white/10 overflow-hidden shadow-2xl">
                    {profile.image?.url ? (
                      <Image
                        src={profile.image.url}
                        alt={profile.username || 'Profile'}
                        width={160}
                        height={160}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-600">
                        <span className="text-6xl font-bold text-white">
                          {(profile.display_name || profile.username || 'U')[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  {isOwnProfile && (
                    <button
                      onClick={() => setShowEditModal(true)}
                      className="absolute -bottom-2 -right-2 p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
                    >
                      <Edit3 className="w-4 h-4 text-gray-700" />
                    </button>
                  )}
                </motion.div>

                {/* Name & Username */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-4xl font-bold text-white">
                      {profile.display_name || profile.username}
                    </h1>
                    {profile.twitter_verified && (
                      <Verified className="w-7 h-7 text-white" />
                    )}
                  </div>
                  <p className="text-white/80 text-xl">@{profile.username}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mb-4">
                {isOwnProfile ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowEditModal(true)}
                    className="px-6 py-2.5 bg-white/90 backdrop-blur-sm text-gray-900 font-medium rounded-xl hover:bg-white transition-all shadow-lg"
                  >
                    Edit Profile
                  </motion.button>
                ) : (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all"
                    >
                      <Mail className="w-5 h-5 text-white" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleFollow}
                      className={`px-6 py-2.5 font-medium rounded-xl transition-all shadow-lg ${
                        isFollowing
                          ? 'bg-white/10 backdrop-blur-sm text-white border border-white/20'
                          : 'bg-white text-gray-900'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-16 relative">
        {/* Subtle refresh indicator */}
        {isRefreshing && (
          <div className="absolute top-4 right-4 z-50">
            <div className="flex items-center gap-2 px-3 py-2 bg-white/10 backdrop-blur-sm rounded-lg">
              <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
              <span className="text-sm text-gray-400">Updating...</span>
            </div>
          </div>
        )}
        {/* Bio & Info Section */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,_1fr)_420px] gap-12 mb-16">
          {/* Left Column - Bio & Info */}
          <div className="space-y-8 min-w-0">
            {/* Bio Card - Always render to maintain layout consistency */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-10 border border-white/10 min-h-[140px]"
            >
              <h3 className="text-sm font-medium text-gray-400 mb-4">About</h3>
              {profile.bio ? (
                <p className="text-white text-lg leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
              ) : (
                <p className="text-gray-500 italic">No bio added yet</p>
              )}
            </motion.div>

            {/* Info Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-10 border border-white/10"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {profile.location && (
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <MapPin className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Location</p>
                      <p className="text-white text-base">{profile.location}</p>
                    </div>
                  </div>
                )}
                {profile.created_at && (
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <Calendar className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Joined</p>
                      <p className="text-white text-base">{formatDate(profile.created_at)}</p>
                    </div>
                  </div>
                )}
                {profile.website && (
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <LinkIcon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Website</p>
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 transition-colors text-base"
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                )}
                {profile.twitter_username && (
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <Twitter className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Twitter</p>
                      <a
                        href={`https://twitter.com/${profile.twitter_username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 transition-colors text-base"
                      >
                        @{profile.twitter_username}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Stats */}
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-6 h-fit">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/10 hover:bg-white/10 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 mb-2">{stat.label}</p>
                    <p className="text-3xl font-bold text-white">{stat.value.toLocaleString()}</p>
                  </div>
                  <div className={`p-4 rounded-xl bg-gradient-to-br ${stat.color}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-16">
          <div className="flex gap-3 p-2 bg-white/5 backdrop-blur-md rounded-xl border border-white/10">
            {(['overview', 'articles', 'projects', 'achievements'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3.5 px-6 rounded-lg font-medium transition-all capitalize min-w-[140px] ${
                  activeTab === tab
                    ? 'bg-white text-gray-900 shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 xl:grid-cols-2 gap-12"
            >
              {/* Recent Articles */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-10 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-8 flex items-center gap-3">
                  <FileText className="w-6 h-6 text-cyan-400" />
                  Recent Articles
                </h3>
                <div className="space-y-6">
                  {userArticles.slice(0, 3).map((article) => (
                    <Link key={article.id} href={`/articles/${article.slug}`}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        className="group cursor-pointer"
                      >
                        <h4 className="text-white group-hover:text-cyan-400 transition-colors font-medium mb-2 text-lg">
                          {article.title}
                        </h4>
                        <p className="text-gray-400 text-sm line-clamp-2">{article.description}</p>
                      </motion.div>
                    </Link>
                  ))}
                  {userArticles.length === 0 && (
                    <p className="text-gray-500">No articles yet</p>
                  )}
                </div>
              </div>

              {/* Recent Projects */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-10 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-8 flex items-center gap-3">
                  <FolderOpen className="w-6 h-6 text-purple-400" />
                  Recent Projects
                </h3>
                <div className="space-y-6">
                  {userProjects.slice(0, 3).map((project) => (
                    <Link key={project.id} href={`/projects/${project.id}`}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        className="group cursor-pointer"
                      >
                        <h4 className="text-white group-hover:text-purple-400 transition-colors font-medium mb-2 text-lg">
                          {project.name}
                        </h4>
                        <p className="text-gray-400 text-sm line-clamp-2">{project.description}</p>
                      </motion.div>
                    </Link>
                  ))}
                  {userProjects.length === 0 && (
                    <p className="text-gray-500">No projects yet</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'articles' && (
            <motion.div
              key="articles"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UserArticles articles={userArticles} />
            </motion.div>
          )}

          {activeTab === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UserProjects projects={userProjects} />
            </motion.div>
          )}

          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10"
            >
              {/* Sample Achievements */}
              {[
                { title: 'Early Adopter', desc: 'Joined in the first month', icon: Sparkles, color: 'from-purple-500 to-pink-500' },
                { title: 'Content Creator', desc: 'Published 5+ articles', icon: FileText, color: 'from-blue-500 to-cyan-500' },
                { title: 'Community Builder', desc: 'Received 100+ hearts', icon: Heart, color: 'from-red-500 to-pink-500' },
                { title: 'Project Pioneer', desc: 'Submitted 3+ projects', icon: FolderOpen, color: 'from-green-500 to-emerald-500' },
                { title: 'Knowledge Seeker', desc: 'Completed 10+ courses', icon: GraduationCap, color: 'from-orange-500 to-yellow-500' },
                { title: 'Rising Star', desc: 'Earned 1000+ points', icon: Star, color: 'from-indigo-500 to-purple-500' },
              ].map((achievement, index) => (
                <motion.div
                  key={achievement.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur-md rounded-2xl p-10 border border-white/10 text-center hover:bg-white/10 transition-all cursor-pointer"
                >
                  <div className={`w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br ${achievement.color} flex items-center justify-center shadow-xl`}>
                    <achievement.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-semibold text-white text-lg mb-2">{achievement.title}</h3>
                  <p className="text-gray-400 text-sm">{achievement.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && currentUser && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleProfileUpdate}
        />
      )}
    </div>
  );
}