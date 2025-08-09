'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ArticleManager from './ArticleManager';
import ProjectManager from './ProjectManager';
import UserManager from './UserManager';
import CategoryManager from './CategoryManager';
import QuizManager from './QuizManager';
import ExamManager from './ExamManager';
import CertificationManager from './CertificationManager';
import CollectionManager from './CollectionManager';
import OrganizationManager from './OrganizationManager';
import PointsManager from './PointsManager';
import { 
  LayoutDashboard, 
  FileText, 
  Folder, 
  Users, 
  Award,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Coins,
  TrendingUp,
  Activity,
  BarChart3,
  Clock,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  Search,
  Bell,
  ChevronRight,
  Database,
  Shield,
  Zap,
  Globe,
  Layers,
  RefreshCw,
  AlertCircle,
  Building2
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { 
  articlesApi, 
  projectsApi, 
  usersApi, 
  categoriesApi,
  certificationsApi,
  examsApi,
  quizzesApi,
  healthApi
} from '@/src/infrastructure/api/client';

type AdminTab = 'overview' | 'articles' | 'projects' | 'categories' | 'collections' | 'users' | 'organizations' | 'points' | 'exams' | 'quizzes' | 'certifications';

interface StatCard {
  label: string;
  value: string | number;
  change: number;
  icon: React.ElementType;
  color: string;
  trend: 'up' | 'down' | 'neutral';
  loading?: boolean;
}

interface ActivityItem {
  id: string;
  type: 'user' | 'article' | 'project' | 'exam';
  action: string;
  timestamp: string;
  icon: React.ElementType;
  color: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState<StatCard[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const { showInfo, showSuccess, showError } = useToast();

  // Tab groups for better organization
  const tabGroups = [
    {
      title: 'Dashboard',
      tabs: [
        { id: 'overview' as AdminTab, label: 'Overview', icon: LayoutDashboard, badge: null }
      ]
    },
    {
      title: 'Content Management',
      tabs: [
        { id: 'articles' as AdminTab, label: 'Articles', icon: FileText, badge: null },
        { id: 'projects' as AdminTab, label: 'Projects', icon: Folder, badge: null },
        { id: 'categories' as AdminTab, label: 'Categories', icon: Layers, badge: null },
        { id: 'collections' as AdminTab, label: 'Collections', icon: BookOpen, badge: null }
      ]
    },
    {
      title: 'User & Organization',
      tabs: [
        { id: 'users' as AdminTab, label: 'Users', icon: Users, badge: null },
        { id: 'organizations' as AdminTab, label: 'Organizations', icon: Building2, badge: null },
        { id: 'points' as AdminTab, label: 'Points', icon: Coins, badge: null }
      ]
    },
    {
      title: 'Learning & Assessment',
      tabs: [
        { id: 'exams' as AdminTab, label: 'Exams', icon: GraduationCap, badge: null },
        { id: 'quizzes' as AdminTab, label: 'Quizzes', icon: HelpCircle, badge: null },
        { id: 'certifications' as AdminTab, label: 'Certifications', icon: Award, badge: null }
      ]
    }
  ];

  // Check API health status
  const checkApiHealth = async () => {
    try {
      const response = await healthApi.healthLiveGet();
      if (response.data) {
        setApiStatus('online');
      }
    } catch (error) {
      setApiStatus('offline');
      console.error('API health check failed:', error);
    }
  };

  // Fetch dashboard statistics
  const fetchStats = async () => {
    setLoading(true);
    try {
      // Fetch real data from APIs with v1 prefix
      const [articlesRes, projectsRes, usersRes] = await Promise.allSettled([
        articlesApi.v1ArticlesGet({ page: 1, perPage: 1 }),
        projectsApi.v1ProjectsGet({ page: 1, perPage: 1 }),
        usersApi.v1UsersGet({ page: 1, perPage: 1 })
      ]);

      const articlesTotal = articlesRes.status === 'fulfilled' ? articlesRes.value.data?.meta?.total || 0 : 0;
      const projectsTotal = projectsRes.status === 'fulfilled' ? projectsRes.value.data?.meta?.total || 0 : 0;
      const usersTotal = usersRes.status === 'fulfilled' ? usersRes.value.data?.meta?.total || 0 : 0;

      setStats([
        { 
          label: 'Total Users', 
          value: usersTotal.toLocaleString(), 
          change: 12.5, 
          icon: Users, 
          color: 'blue', 
          trend: 'up',
          loading: false
        },
        { 
          label: 'Active Articles', 
          value: articlesTotal.toLocaleString(), 
          change: 8.3, 
          icon: FileText, 
          color: 'green', 
          trend: 'up',
          loading: false
        },
        { 
          label: 'Projects', 
          value: projectsTotal.toLocaleString(), 
          change: -2.1, 
          icon: Folder, 
          color: 'purple', 
          trend: 'down',
          loading: false
        },
        { 
          label: 'Points Distributed', 
          value: '0', 
          change: 0, 
          icon: Coins, 
          color: 'yellow', 
          trend: 'neutral',
          loading: false
        }
      ]);

      // Fetch recent activities
      const recentArticles = articlesRes.status === 'fulfilled' ? articlesRes.value.data?.data?.slice(0, 2) || [] : [];
      const recentProjects = projectsRes.status === 'fulfilled' ? projectsRes.value.data?.data?.slice(0, 2) || [] : [];

      const newActivities: ActivityItem[] = [];
      
      recentArticles.forEach((article: any) => {
        newActivities.push({
          id: article.id,
          type: 'article',
          action: `Article published: "${article.title}"`,
          timestamp: new Date(article.createdAt).toLocaleString(),
          icon: FileText,
          color: 'green'
        });
      });

      recentProjects.forEach((project: any) => {
        newActivities.push({
          id: project.id,
          type: 'project',
          action: `Project added: "${project.title}"`,
          timestamp: new Date(project.createdAt).toLocaleString(),
          icon: Folder,
          color: 'purple'
        });
      });

      setActivities(newActivities);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      showError('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkApiHealth();
    fetchStats();
  }, []);

  const handleRefresh = () => {
    showInfo('Refreshing dashboard...');
    checkApiHealth();
    fetchStats();
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview 
          stats={stats} 
          activities={activities} 
          loading={loading}
          onRefresh={handleRefresh}
        />;
      case 'articles':
        return <ArticleManager />;
      case 'projects':
        return <ProjectManager />;
      case 'categories':
        return <CategoryManager />;
      case 'collections':
        return <CollectionManager />;
      case 'users':
        return <UserManager />;
      case 'organizations':
        return <OrganizationManager />;
      case 'points':
        return <PointsManager />;
      case 'exams':
        return <ExamManager />;
      case 'quizzes':
        return <QuizManager />;
      case 'certifications':
        return <CertificationManager />;
      default:
        return <Overview stats={stats} activities={activities} loading={loading} onRefresh={handleRefresh} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Top Navigation Bar */}
      <div className="bg-gray-900/50 backdrop-blur-lg border-b border-gray-700/50 sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-800 transition-colors lg:hidden"
              >
                {sidebarOpen ? <X className="w-5 h-5 text-gray-400" /> : <Menu className="w-5 h-5 text-gray-400" />}
              </button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Admin Portal</h1>
                  <p className="text-xs text-gray-400">Manage your platform</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Search Bar */}
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-64 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* API Status Indicator */}
              <div className="flex items-center gap-2 px-3 py-1 bg-gray-800 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  apiStatus === 'online' ? 'bg-green-400' : 
                  apiStatus === 'offline' ? 'bg-red-400' : 'bg-yellow-400'
                } animate-pulse`} />
                <span className="text-xs text-gray-400">API</span>
              </div>

              {/* Profile */}
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-white">Admin User</p>
                  <p className="text-xs text-gray-400">Super Admin</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">A</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-72 bg-gray-900/50 backdrop-blur-lg border-r border-gray-700/50 min-h-[calc(100vh-64px)] sticky top-16 overflow-y-auto hidden lg:block"
            >
              <div className="p-4 space-y-6">
                {tabGroups.map((group, groupIndex) => (
                  <div key={groupIndex}>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
                      {group.title}
                    </h3>
                    <div className="space-y-1">
                      {group.tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        
                        return (
                          <motion.button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                              w-full flex items-center justify-between px-3 py-2.5 rounded-lg
                              transition-all duration-200 group
                              ${isActive 
                                ? 'bg-gradient-to-r from-cyan-600/20 to-blue-600/20 text-cyan-400 border border-cyan-500/30' 
                                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                              }
                            `}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <div className="flex items-center gap-3">
                              <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'}`} />
                              <span className="font-medium">{tab.label}</span>
                            </div>
                            {isActive && <ChevronRight className="w-4 h-4" />}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* System Status */}
                <div className="mt-8 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
                  <h4 className="text-sm font-semibold text-white mb-3">System Status</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">API Status</span>
                      <span className={`flex items-center gap-1 text-xs ${
                        apiStatus === 'online' ? 'text-green-400' : 
                        apiStatus === 'offline' ? 'text-red-400' : 'text-yellow-400'
                      }`}>
                        {apiStatus === 'online' ? <CheckCircle className="w-3 h-3" /> : 
                         apiStatus === 'offline' ? <AlertCircle className="w-3 h-3" /> :
                         <RefreshCw className="w-3 h-3 animate-spin" />}
                        {apiStatus === 'checking' ? 'Checking...' : apiStatus}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Database</span>
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <Database className="w-3 h-3" /> Connected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

// Overview Component
function Overview({ 
  stats, 
  activities,
  loading,
  onRefresh
}: { 
  stats: StatCard[];
  activities: ActivityItem[];
  loading: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 rounded-xl p-6 border border-cyan-500/30">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Welcome back, Admin!</h2>
            <p className="text-gray-300">Here's what's happening with your platform today.</p>
          </div>
          <button
            onClick={onRefresh}
            className="p-3 bg-cyan-600/20 hover:bg-cyan-600/30 rounded-lg transition-colors"
          >
            <RefreshCw className="w-5 h-5 text-cyan-400" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'from-blue-500 to-blue-600',
            green: 'from-green-500 to-green-600',
            purple: 'from-purple-500 to-purple-600',
            yellow: 'from-yellow-500 to-yellow-600'
          };
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-gray-600/50 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-gradient-to-br ${colorClasses[stat.color as keyof typeof colorClasses]} rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                {stat.trend !== 'neutral' && (
                  <div className={`flex items-center gap-1 text-sm ${stat.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                    {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {Math.abs(stat.change)}%
                  </div>
                )}
              </div>
              <h3 className="text-gray-400 text-sm mb-1">{stat.label}</h3>
              {loading ? (
                <div className="h-8 bg-gray-700 rounded animate-pulse" />
              ) : (
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          <Activity className="w-5 h-5 text-gray-400" />
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-700 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-3">
            {activities.map((activity) => {
              const Icon = activity.icon;
              const colorClasses = {
                user: 'text-blue-400 bg-blue-500/10',
                article: 'text-green-400 bg-green-500/10',
                project: 'text-purple-400 bg-purple-500/10',
                exam: 'text-yellow-400 bg-yellow-500/10'
              };
              
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-700/30 transition-colors"
                >
                  <div className={`p-2 rounded-lg ${colorClasses[activity.type]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-200">{activity.action}</p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activity.timestamp}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8">No recent activities</p>
        )}
      </div>
    </div>
  );
}

