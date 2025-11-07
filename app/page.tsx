'use client'

import { useState } from 'react'
import InputForm from './components/InputForm'
import ProjectGrid from './components/ProjectGrid'
import LoadingState from './components/LoadingState'
import type { Project } from './components/ProjectCard'

export default function Home() {
  const [view, setView] = useState<'input' | 'loading' | 'results'>('input')
  const [projects, setProjects] = useState<Project[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [loadingCount, setLoadingCount] = useState(0)
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)

  const handleGenerate = async (teamCount: number, teamNames: (string | null)[]) => {
    setView('loading')
    setIsGenerating(true)
    setLoadingCount(teamCount)
    setProjects([])
    setShowConfetti(false)

    try {
      // Step 1: Generate project ideas
      const ideasResponse = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamCount, teamNames }),
      })

      if (!ideasResponse.ok) {
        throw new Error('Failed to generate ideas')
      }

      const { projects: generatedProjects } = await ideasResponse.json()

      // Step 2: Assign random winners (10-30% of teams)
      const winnerCount = Math.max(1, Math.floor(generatedProjects.length * (0.1 + Math.random() * 0.2)))
      const winnerIndices = new Set<number>()
      while (winnerIndices.size < winnerCount) {
        winnerIndices.add(Math.floor(Math.random() * generatedProjects.length))
      }

      const projectsWithWinners = generatedProjects.map((project: Project, index: number) => ({
        ...project,
        isWinner: winnerIndices.has(index),
      }))

      // Set projects immediately so cards appear (without images)
      setProjects(projectsWithWinners)
      setIsGenerating(false)
      setView('results')

      // Step 3: Generate images in parallel (in background)
      const imagePromises = projectsWithWinners.map(async (project: Project, index: number) => {
        try {
          const imageResponse = await fetch('/api/generate-images', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project }),
          })

          if (!imageResponse.ok) {
            console.error('Failed to generate image for', project.projectName)
            return { index, imageUrl: null }
          }

          const { imageUrl } = await imageResponse.json()
          return { index, imageUrl }
        } catch (error) {
          console.error('Error generating image:', error)
          return { index, imageUrl: null }
        }
      })

      // Update projects as images come in
      const imageResults = await Promise.all(imagePromises)
      setProjects((prevProjects) => {
        const updatedProjects = [...prevProjects]
        imageResults.forEach(({ index, imageUrl }) => {
          if (imageUrl) {
            updatedProjects[index] = { ...updatedProjects[index], imageUrl }
          }
        })
        return updatedProjects
      })

      // Show confetti when all images are loaded
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)

    } catch (error) {
      console.error('Error generating hackathon:', error)
      alert('Failed to generate projects. Please check your API configuration.')
      setIsGenerating(false)
      setProjects([])
      setView('input')
    }
  }

  const handleStartOver = () => {
    setView('input')
    setProjects([])
    setShowConfetti(false)
  }

  const handleRegenerate = async (project: Project) => {
    const projectIndex = projects.findIndex(
      (p) => p.teamName === project.teamName && p.projectName === project.projectName
    )
    if (projectIndex === -1) return

    const regenerateId = `${project.teamName}-${projectIndex}`
    setRegeneratingId(regenerateId)

    try {
      // Generate new project idea
      const ideasResponse = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamCount: 1,
          teamNames: [project.teamName]
        }),
      })

      if (!ideasResponse.ok) {
        throw new Error('Failed to regenerate idea')
      }

      const { projects: [newProject] } = await ideasResponse.json()

      // Update project (keep winner status)
      const updatedProject = {
        ...newProject,
        isWinner: project.isWinner,
      }

      setProjects((prevProjects) => {
        const updated = [...prevProjects]
        updated[projectIndex] = updatedProject
        return updated
      })

      // Generate new image
      const imageResponse = await fetch('/api/generate-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: updatedProject }),
      })

      if (imageResponse.ok) {
        const { imageUrl } = await imageResponse.json()
        setProjects((prevProjects) => {
          const updated = [...prevProjects]
          updated[projectIndex] = { ...updated[projectIndex], imageUrl }
          return updated
        })
      }
    } catch (error) {
      console.error('Error regenerating project:', error)
      alert('Failed to regenerate project')
    } finally {
      setRegeneratingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Confetti Effect */}
      {showConfetti && <ConfettiEffect />}

      {view === 'input' && (
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <header className="text-center mb-16 sm:mb-20">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Hackathon PRFAQ Generator
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 mb-4">
              Powered by DigitalOcean, Fal, and Anthropic
            </p>
            <p className="text-base sm:text-lg text-gray-500 max-w-3xl mx-auto leading-relaxed">
              Generate creative hackathon project ideas with AI.
              Hosted on DO&apos;s Nvidia-powered infrastructure.
            </p>
          </header>

          <div className="max-w-5xl mx-auto">
            <InputForm onGenerate={handleGenerate} isGenerating={isGenerating} />
          </div>
        </div>
      )}

      {view === 'loading' && (
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="max-w-[1600px] mx-auto">
            <LoadingState count={loadingCount} />
          </div>
        </div>
      )}

      {view === 'results' && (
        <div className="min-h-screen bg-white">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 text-white py-6 px-6 sm:px-8 lg:px-12 shadow-lg">
            <div className="container mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold mb-1">
                  Hackathon Projects Showcase
                </h1>
                <p className="text-primary-100 text-sm sm:text-base">
                  Powered by DigitalOcean, Fal, and Anthropic
                </p>
              </div>
              <button
                onClick={handleStartOver}
                className="px-6 py-3 bg-white text-primary-600 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                ← Start Over
              </button>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="container mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-[1600px] mx-auto">
              <ProjectGrid
                projects={projects}
                onRegenerate={handleRegenerate}
                regeneratingId={regeneratingId || undefined}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function ConfettiEffect() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          className="absolute animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-10px',
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${3 + Math.random() * 2}s`,
          }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: [
                '#0ea5e9', '#d946ef', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'
              ][Math.floor(Math.random() * 6)],
            }}
          />
        </div>
      ))}
    </div>
  )
}
