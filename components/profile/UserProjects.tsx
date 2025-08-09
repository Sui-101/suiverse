'use client';

import { useState } from 'react';
import { DtoProjectResponse } from '@/src/infrastructure/api';
import { projectsApi } from '@/src/infrastructure/api';
import { 
  ExternalLink, Github, Globe, Trash2, Clock, CheckCircle, XCircle, 
  Folder, Edit2, Heart, Eye, Users, Calendar, Share2, Code, 
  Database, Layers, BookOpen, Rocket, Tag, MessageCircle, Bookmark,
  GitBranch, Shield, Activity
} from 'lucide-react';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';
import { toast } from '@/src/presentation/utils/toast';
import { showErrorToast } from '@/src/presentation/utils/errorHandler';
import Link from 'next/link';

interface UserProjectsProps {
  projects: DtoProjectResponse[];
}

export default function UserProjects({ projects }: UserProjectsProps) {
  const [localProjects, setLocalProjects] = useState(projects);
  const [loading, setLoading] = useState<number | null>(null);

  const handleDelete = async (projectId: number | undefined) => {
    if (!projectId) return;
    if (!confirm('Are you sure you want to delete this project?')) return;

    setLoading(projectId);
    try {
      await projectsApi.v1ProjectsIdDelete({ id: projectId });
      setLocalProjects(prev => prev.filter(p => p.id !== projectId));
      toast.success('Project deleted successfully');
    } catch (error) {
      showErrorToast(error, 'Failed to delete project');
    } finally {
      setLoading(null);
    }
  };

  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-900/30 text-green-400 rounded-full text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs font-medium">
            <Clock className="w-3 h-3" />
            Pending Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-900/30 text-red-400 rounded-full text-xs font-medium">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-900/30 text-gray-400 rounded-full text-xs font-medium">
            <Activity className="w-3 h-3" />
            {status || 'Unknown'}
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: any) => {
    if (!priority) return null;
    const priorityLevel = typeof priority === 'string' ? priority : priority.toString();
    const colors = {
      'high': 'bg-red-900/30 text-red-400',
      'medium': 'bg-yellow-900/30 text-yellow-400',
      'low': 'bg-green-900/30 text-green-400',
      'critical': 'bg-purple-900/30 text-purple-400'
    };
    const color = colors[priorityLevel.toLowerCase()] || 'bg-gray-900/30 text-gray-400';
    
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${color}`}>
        {priorityLevel}
      </span>
    );
  };

  if (localProjects.length === 0) {
    return (
      <div className="text-center py-12">
        <Folder className="w-16 h-16 mx-auto text-gray-600 mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
        <p className="text-gray-400 mb-6">Share your Sui projects with the community</p>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
        >
          Submit a Project
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">My Projects</h3>
        <div className="text-sm text-gray-400">
          {localProjects.length} {localProjects.length === 1 ? 'project' : 'projects'}
        </div>
      </div>

      {localProjects.map((project) => (
        <div
          key={project.id}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-start gap-4">
            {/* Logo - using placeholder since logo structure is different */}
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-gray-300">
                {decodeHtmlEntities(project.name || '').charAt(0).toUpperCase()}
              </span>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="text-lg font-medium text-white">
                  {decodeHtmlEntities(project.name || '')}
                </h4>
                {getStatusBadge(project.status)}
                {getPriorityBadge(project.priority)}
                {project.is_featured && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-900/30 text-purple-400 rounded-full text-xs font-medium">
                    <Rocket className="w-3 h-3" />
                    Featured
                  </span>
                )}
              </div>
              
              {/* Description and Summary */}
              {project.description && (
                <p className="text-gray-400 mb-2">
                  {decodeHtmlEntities(project.description)}
                </p>
              )}
              {project.summary && project.summary !== project.description && (
                <p className="text-gray-500 text-sm mb-3 italic">
                  {decodeHtmlEntities(project.summary)}
                </p>
              )}
              
              {/* Enhanced data visualization */}
              <div className="space-y-3">
                {/* Primary stats */}
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  {project.like_count !== undefined && (
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4 text-red-400" />
                      <span className="text-gray-300">{project.like_count} likes</span>
                    </div>
                  )}
                  {project.view_count !== undefined && (
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4 text-blue-400" />
                      <span className="text-gray-300">{project.view_count} views</span>
                    </div>
                  )}
                  {project.comment_count !== undefined && (
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4 text-green-400" />
                      <span className="text-gray-300">{project.comment_count} comments</span>
                    </div>
                  )}
                  {project.bookmark_count !== undefined && (
                    <div className="flex items-center gap-1">
                      <Bookmark className="w-4 h-4 text-yellow-400" />
                      <span className="text-gray-300">{project.bookmark_count} bookmarks</span>
                    </div>
                  )}
                </div>

                {/* Dates */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                  {project.created_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-gray-500">Created:</span> 
                      {new Date(project.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'short', day: 'numeric' 
                      })}
                    </span>
                  )}
                  {project.updated_at && project.updated_at !== project.created_at && (
                    <span>
                      <span className="text-gray-500">Updated:</span> 
                      {new Date(project.updated_at).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'short', day: 'numeric' 
                      })}
                    </span>
                  )}
                  {project.launched_at && (
                    <span className="flex items-center gap-1">
                      <Rocket className="w-4 h-4" />
                      <span className="text-gray-500">Launched:</span> 
                      {new Date(project.launched_at).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'short', day: 'numeric' 
                      })}
                    </span>
                  )}
                  {project.featured_at && (
                    <span>
                      <span className="text-gray-500">Featured:</span> 
                      {new Date(project.featured_at).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'short', day: 'numeric' 
                      })}
                    </span>
                  )}
                </div>

                {/* Technical Details */}
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {project.primary_language && (
                    <div className="flex items-center gap-1">
                      <Code className="w-4 h-4 text-purple-400" />
                      <span className="text-gray-300">{decodeHtmlEntities(project.primary_language)}</span>
                    </div>
                  )}
                  {project.license && (
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4 text-cyan-400" />
                      <span className="text-gray-300">{decodeHtmlEntities(project.license)}</span>
                    </div>
                  )}
                  {project.version && (
                    <div className="flex items-center gap-1">
                      <GitBranch className="w-4 h-4 text-orange-400" />
                      <span className="text-gray-300">v{project.version}</span>
                    </div>
                  )}
                  {project.development_status && (
                    <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs">
                      {decodeHtmlEntities(project.development_status)}
                    </span>
                  )}
                  {project.difficulty && (
                    <span className="px-2 py-0.5 bg-purple-600/20 text-purple-400 rounded text-xs">
                      {decodeHtmlEntities(project.difficulty)}
                    </span>
                  )}
                </div>

                {/* Tags */}
                {project.tags && (
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-500" />
                    <div className="flex flex-wrap gap-1">
                      {project.tags.split(',').map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 bg-gray-700/50 text-gray-300 rounded text-xs"
                        >
                          {decodeHtmlEntities(tag.trim())}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Flags */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {project.is_opensource !== undefined && (
                    <span className={`px-2 py-0.5 rounded ${
                      project.is_opensource 
                        ? 'bg-green-600/20 text-green-400' 
                        : 'bg-gray-600/20 text-gray-400'
                    }`}>
                      {project.is_opensource ? 'Open Source' : 'Closed Source'}
                    </span>
                  )}
                  {project.is_public !== undefined && (
                    <span className={`px-2 py-0.5 rounded ${
                      project.is_public 
                        ? 'bg-blue-600/20 text-blue-400' 
                        : 'bg-orange-600/20 text-orange-400'
                    }`}>
                      {project.is_public ? 'Public' : 'Private'}
                    </span>
                  )}
                </div>
              </div>

              {/* URLs and Action buttons */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-1 bg-gray-900/50 p-1.5 rounded-lg border border-gray-700">
                  {/* Share button */}
                  <button
                    onClick={async () => {
                      const projectUrl = project.website_url || project.live_url || 
                        `${window.location.origin}/projects/${project.slug || project.id}`;
                      if (navigator.share) {
                        try {
                          await navigator.share({
                            title: decodeHtmlEntities(project.name || ''),
                            text: decodeHtmlEntities(project.description || ''),
                            url: projectUrl
                          });
                        } catch (err) {
                          // User cancelled share
                        }
                      } else {
                        navigator.clipboard.writeText(projectUrl);
                        toast.success('Link copied to clipboard');
                      }
                    }}
                    className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                    title="Share project"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  {project.website_url && (
                    <a
                      href={project.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="Website"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}

                  {project.live_url && project.live_url !== project.website_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="Live Demo"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-purple-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="Demo"
                    >
                      <Rocket className="w-4 h-4" />
                    </a>
                  )}
                  
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="GitHub"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}

                  {project.repository_url && project.repository_url !== project.github_url && (
                    <a
                      href={project.repository_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-cyan-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="Repository"
                    >
                      <GitBranch className="w-4 h-4" />
                    </a>
                  )}

                  {project.documentation_url && (
                    <a
                      href={project.documentation_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                      title="Documentation"
                    >
                      <BookOpen className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1 bg-gray-900/50 p-1.5 rounded-lg border border-gray-700">
                  {/* Edit button */}
                  <Link
                    href={`/projects/edit/${project.id}`}
                    className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                    title="Edit project"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(project.id)}
                    disabled={loading === project.id}
                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}