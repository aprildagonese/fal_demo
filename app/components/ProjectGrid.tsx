'use client'

import ProjectCard, { type Project } from './ProjectCard'
import ShareButtons from './ShareButtons'

interface ProjectGridProps {
  projects: Project[]
  onRegenerate?: (project: Project) => void
  regeneratingId?: string
}

export default function ProjectGrid({ projects, onRegenerate, regeneratingId }: ProjectGridProps) {
  if (projects.length === 0) {
    return null
  }

  return (
    <div className="w-full">
      {/* Header with Share Buttons */}
      <div className="mb-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3">
              Hackathon Projects
            </h2>
            <p className="text-lg text-gray-600">
              {projects.length} amazing {projects.length === 1 ? 'project' : 'projects'} from our talented teams
            </p>
          </div>
          <ShareButtons projectCount={projects.length} />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
        {projects.map((project, index) => (
          <div
            key={`${project.teamName}-${index}`}
            className="animate-fade-in"
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: 'backwards',
            }}
          >
            <ProjectCard
              project={project}
              onRegenerate={onRegenerate}
              isRegenerating={regeneratingId === `${project.teamName}-${index}`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
