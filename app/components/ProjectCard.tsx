'use client'

import Image from 'next/image'
import { useState } from 'react'

export interface Project {
  teamName: string
  projectName: string
  tagline: string
  description: string
  techStack: string[]
  whyItWins: string
  imageUrl?: string
  isWinner?: boolean
}

interface ProjectCardProps {
  project: Project
  onRegenerate?: (project: Project) => void
  isRegenerating?: boolean
}

export default function ProjectCard({ project, onRegenerate, isRegenerating }: ProjectCardProps) {
  const [imageError, setImageError] = useState(false)

  return (
    <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 group border border-gray-100 flex flex-col h-full">
      {/* Winner Badge */}
      {project.isWinner && (
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg transform -rotate-12">
            WINNER
          </div>
        </div>
      )}

      {/* Project Image */}
      <div className="relative w-full h-56 bg-gradient-to-br from-primary-100 to-accent-100 overflow-hidden">
        {project.imageUrl && !imageError ? (
          <Image
            src={project.imageUrl}
            alt={project.projectName}
            fill
            className="object-cover object-center"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-200 via-accent-200 to-success-200">
            <div className="text-center p-4">
              <svg
                className="w-16 h-16 mx-auto text-gray-400 mb-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-sm text-gray-500">Generating image...</p>
            </div>
          </div>
        )}

        {/* Regenerate Button (appears on hover) */}
        {onRegenerate && (
          <button
            onClick={() => onRegenerate(project)}
            disabled={isRegenerating}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 hover:bg-white px-3 py-1.5 rounded-lg shadow-lg text-sm font-medium text-gray-700 hover:text-primary-600 disabled:opacity-50"
          >
            {isRegenerating ? 'Regenerating...' : '↻ Regenerate'}
          </button>
        )}
      </div>

      {/* Project Info */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col">
        {/* Team Name */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold text-sm">
            {project.teamName.charAt(0)}
          </div>
          <span className="text-sm font-medium text-gray-600">{project.teamName}</span>
        </div>

        {/* Project Name & Tagline */}
        <h3
          className="text-2xl font-bold text-gray-900 mb-2 line-clamp-2 leading-tight"
          title={project.projectName}
        >
          {project.projectName}
        </h3>
        <p
          className="text-base text-primary-600 font-semibold mb-5 line-clamp-1"
          title={project.tagline}
        >
          {project.tagline}
        </p>

        {/* Description */}
        <p
          className="text-gray-700 text-base mb-6 line-clamp-3 leading-relaxed"
          title={project.description}
        >
          {project.description}
        </p>

        {/* Tech Stack */}
        <div className="flex flex-wrap gap-2 mb-6">
          {project.techStack.slice(0, 4).map((tech, index) => (
            <span
              key={index}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-lg font-medium"
            >
              {tech}
            </span>
          ))}
          {project.techStack.length > 4 && (
            <span className="px-3 py-1.5 bg-gray-100 text-gray-500 text-sm rounded-lg">
              +{project.techStack.length - 4} more
            </span>
          )}
        </div>

        {/* Why It Wins / What Makes It Special */}
        <div className="border-t border-gray-100 pt-5 mt-auto">
          <p className="text-sm text-gray-600 mb-2 font-semibold">
            {project.isWinner ? 'Why it wins:' : 'What makes it special:'}
          </p>
          <p
            className="text-base text-gray-700 italic line-clamp-3 leading-relaxed"
            title={project.whyItWins}
          >
            &quot;{project.whyItWins}&quot;
          </p>
        </div>

        {/* Mock Stats */}
        <div className="flex items-center gap-6 mt-5 pt-5 border-t border-gray-100 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path
                fillRule="evenodd"
                d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                clipRule="evenodd"
              />
            </svg>
            <span>{Math.floor(Math.random() * 500) + 100}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span>{Math.floor(Math.random() * 50) + 10}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
                clipRule="evenodd"
              />
            </svg>
            <span>{Math.floor(Math.random() * 30) + 5}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
