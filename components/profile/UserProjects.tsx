'use client';

import { useState } from 'react';
import { ProjectResponse, ProjectStatus } from '@/types/project';
import { ExternalLink, Github, Twitter, Globe, Trash2, Clock, CheckCircle, XCircle, Folder } from 'lucide-react';
import { api } from '@/lib/api/client';
import { useToast } from '@/components/toast';
import Link from 'next/link';

interface UserProjectsProps {
  projects: ProjectResponse[];
}

export default function UserProjects({ projects }: UserProjectsProps) {
  const { showToast } = useToast();
  const [localProjects, setLocalProjects] = useState(projects);
  const [loading, setLoading] = useState<number | null>(null);

  const handleDelete = async (projectId: number) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    setLoading(projectId);
    try {
      await api.project.delete(projectId);
      setLocalProjects(prev => prev.filter(p => p.project_id !== projectId));
      showToast('Project deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete project', 'error');
    } finally {
      setLoading(null);
    }
  };

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.APPROVED:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-900/30 text-green-400 rounded-full text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case ProjectStatus.PENDING:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs font-medium">
            <Clock className="w-3 h-3" />
            Pending Review
          </span>
        );
      case ProjectStatus.REJECTED:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-900/30 text-red-400 rounded-full text-xs font-medium">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
    }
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
          key={project.project_id}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-start gap-4">
            {/* Logo */}
            {project.logo ? (
              <img
                src={project.logo.url}
                alt={project.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-500">
                  {project.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="text-lg font-medium text-white">
                  {project.name}
                </h4>
                {getStatusBadge(project.status)}
              </div>
              
              <p className="text-gray-400 mb-3 line-clamp-2">
                {project.description}
              </p>
              
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-500">
                  {project.hearts} hearts
                </span>
                
                {project.categories.length > 0 && (
                  <>
                    <span className="text-gray-500">·</span>
                    <div className="flex items-center gap-2">
                      {project.categories.map((cat) => (
                        <span
                          key={cat.category_id}
                          className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs"
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <div className="ml-auto flex items-center gap-3">
                  {project.website && (
                    <a
                      href={project.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white transition-colors"
                      title="Website"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white transition-colors"
                      title="GitHub"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  
                  {project.twitter && (
                    <a
                      href={project.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white transition-colors"
                      title="Twitter"
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}

                  {/* Only show delete for pending/rejected projects */}
                  {project.status !== ProjectStatus.APPROVED && (
                    <button
                      onClick={() => handleDelete(project.project_id)}
                      disabled={loading === project.project_id}
                      className="ml-2 p-1 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}