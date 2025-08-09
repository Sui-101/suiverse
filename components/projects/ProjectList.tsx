"use client";

import { useEffect, useState } from "react";
import ProjectCard from "./ProjectCard";
import { Input } from "@/components/ui/input";
import type { Project } from "@/domain/entities/Project";
import { ProjectStatus } from "@/types/project";
import { api } from "@/src/infrastructure/api/client/ApiClient";
import { useAuth } from "@/presentation/hooks/auth/useAuth";

export default function ProjectList() {
  const { auth } = useAuth();
  const isAdmin = auth?.user?.role === 'admin';
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.project.list({
      status: isAdmin ? undefined : ProjectStatus.APPROVED
    })
      .then(response => {
        if (response.data && Array.isArray(response.data)) {
          setProjects(response.data);
        }
      })
      .catch(error => {
        console.error('Failed to load projects:', error);
      })
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const filtered = projects.filter(p => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.website && p.website.toLowerCase().includes(q))
    );
  });

  const handleHeart = async (projectId: number) => {
    try {
      await api.project.heart(projectId.toString());
      // Optionally refresh the project list or update the state
    } catch (error) {
      console.error('Failed to heart project:', error);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 max-w-sm">
        <Input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      {loading ? (
        <div className="py-12 text-center text-gray-400">Loading...</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(proj => (
            <ProjectCard 
              key={proj.project_id} 
              project={proj} 
              viewMode="grid"
              onHeart={() => handleHeart(proj.project_id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
