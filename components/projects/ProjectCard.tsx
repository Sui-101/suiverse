import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ImageCarousel from "./ImageCarousel";
import type { Project } from "@/types/project";

interface Props {
  project: Project;
}

export default function ProjectCard({ project }: Props) {
  const cover = project.images?.[0];
  return (
    <Modal
      title={project.title}
      trigger={
        <Card className="overflow-hidden bg-white/80 border-sky-200 text-gray-900 shadow hover:shadow-md transition cursor-pointer">
          <div className="relative h-40 sm:h-48">
            {cover && (
              <Image
                src={cover}
                alt={project.title}
                fill
                className="object-cover"
              />
            )}
          </div>
          <div className="p-4">
            <h3 className="mb-1 text-lg font-bold">{project.title}</h3>
            {project.description && (
              <p className="text-sm text-gray-700 line-clamp-3">
                {project.description}
              </p>
            )}
          </div>
        </Card>
      }
    >
      <div className="space-y-4">
        {project.images && project.images.length > 0 && (
          <ImageCarousel images={project.images} />
        )}
        {project.description && (
          <p className="text-sm">{project.description}</p>
        )}
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <Button variant="secondary" className="w-full">
            Visit Project
          </Button>
        </a>
      </div>
    </Modal>
  );
}
